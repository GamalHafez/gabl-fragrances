import { AppError } from "@/utils/response.js";
import { prisma } from "@/config/db.js";
import { Prisma } from "@/generated/prisma/client.js";
import { emailService } from "./email/email.service.js";
import type { CreateOrderBody } from "@/shared/validators/ordersSchemas.js";
import { OrderStatus } from "@/shared/types/enums.js";

type Decimal = Prisma.Decimal;
const Decimal = Prisma.Decimal;

export type ProductVariantData = Prisma.ProductVariantGetPayload<{
  select: {
    id: true;
    price: true;
    stock: true;
    sizeML: true;
    product: { select: { name: true } };
  };
}>;

export type OrderItem = {
  productVariantId: string;
  quantity: number;
  unitPrice: Decimal;
  productName: string;
  sizeML: number;
};

export const ordersService = {
  async getUserOrders(userId: string) {
    return await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        createdAt: true,
        _count: { select: { items: true } },
      },
    });
  },

  async getProductsData(
    items: CreateOrderBody["items"],
  ): Promise<ProductVariantData[]> {
    const variantIds = items.map((item) => item.productVariantId);

    const productVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds }, isActive: true },
      select: {
        id: true,
        price: true,
        stock: true,
        sizeML: true,
        product: { select: { name: true } },
      },
    });

    const foundIds = new Set(productVariants.map((variant) => variant.id));
    const unavailableIds = variantIds.filter((id) => !foundIds.has(id));

    if (unavailableIds.length > 0) {
      throw new AppError(
        400,
        "One or more products in your cart are no longer available.",
      );
    }

    return productVariants;
  },

  checkInsufficientStock(
    items: CreateOrderBody["items"],
    productVariants: ProductVariantData[],
  ): OrderItem[] {
    const variantsById = new Map(
      productVariants.map((variant) => [variant.id, variant]),
    );

    const insufficientStock: string[] = [];

    const orderItems =
      items &&
      items.map((item) => {
        const variant = variantsById.get(item.productVariantId)!;

        if (item.quantity > variant.stock) {
          insufficientStock.push(variant.product.name);
        }

        return {
          productVariantId: variant.id,
          quantity: item.quantity,
          unitPrice: variant.price,
          productName: variant.product.name,
          sizeML: variant.sizeML,
        };
      });

    if (insufficientStock.length > 0) {
      throw new AppError(
        400,
        `Not enough stock for: ${insufficientStock.join(", ")}.`,
      );
    }

    return orderItems;
  },

  async getShippingMethod(
    shippingMethodId: CreateOrderBody["shippingMethodId"],
  ) {
    const shippingMethod = await prisma.shippingMethod.findUnique({
      where: { isActive: true, id: shippingMethodId },
      select: { id: true, name: true, price: true },
    });

    if (!shippingMethod) {
      throw new AppError(
        400,
        "The selected shipping method is no longer available.",
      );
    }

    return shippingMethod;
  },

  async getDiscount(
    discountCode: CreateOrderBody["discountCode"],
    subTotal: Decimal,
  ) {
    if (!discountCode) {
      return { discount: null, discountAmount: new Decimal(0) };
    }

    const discount = await prisma.discount.findUnique({
      where: { code: discountCode },
      select: { id: true, type: true, code: true, value: true, isActive: true },
    });

    if (!discount || !discount.isActive) {
      throw new AppError(
        400,
        "The discount code you entered is invalid or has expired.",
      );
    }

    const discountAmount =
      discount.type === "PERCENTAGE"
        ? subTotal.mul(discount.value).div(100)
        : discount.value;

    // A discount can never exceed the subtotal
    const cappedAmount = Decimal.min(discountAmount, subTotal);

    return { discount, discountAmount: cappedAmount };
  },

  calculateSubtotal(orderItems: OrderItem[]) {
    return orderItems.reduce(
      (acc, item) => acc.plus(item.unitPrice.mul(item.quantity)),
      new Decimal(0),
    );
  },

  calculateOrderTotals(
    subTotal: Decimal,
    shippingPrice: Decimal,
    discountAmount: Decimal,
  ) {
    const total = subTotal.plus(shippingPrice).minus(discountAmount);

    return { subTotal, shippingPrice, discountAmount, total };
  },

  async createAddressSnapshot(
    tx: Prisma.TransactionClient,
    userId: string,
    fields: {
      address: string;
      city: string;
      governorate: string;
      country: string;
      postalCode?: string | null;
      locationUrl: string;
    },
  ) {
    const { address, city, governorate, country, postalCode, locationUrl } =
      fields;

    // Unset any existing default so there's only ever one per user.
    await tx.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });

    return tx.address.create({
      data: {
        userId,
        address,
        country,
        city,
        governorate,
        postalCode: postalCode || null,
        locationUrl,
        isDefault: true,
      },
      select: { id: true },
    });
  },

  async decrementStockAndLogTransactions(
    tx: Prisma.TransactionClient,
    orderId: string,
    orderItems: OrderItem[],
  ) {
    for (const item of orderItems) {
      const result = await tx.productVariant.updateMany({
        where: { id: item.productVariantId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });

      // Someone else bought the stock between our earlier check and now.
      if (result.count === 0) {
        throw new AppError(
          409,
          `Not enough stock for ${item.productName} — it just sold out. Please update your cart.`,
        );
      }

      await tx.inventoryTransaction.create({
        data: {
          productVariantId: item.productVariantId,
          orderId,
          quantity: item.quantity,
          type: "SALE",
          reason: `Order ${orderId}`,
        },
      });
    }
  },

  async createPayment(
    tx: Prisma.TransactionClient,
    orderId: string,
    amount: Decimal,
    paymentMethod: "CARD" | "CASH_ON_DELIVERY",
  ) {
    return tx.payment.create({
      data: {
        orderId,
        amount,
        currency: "EGP",
        status: "PENDING",
        method: paymentMethod,
      },
    });
  },

  async updateOrderStatus(orderId: string, status: OrderStatus) {
    const existing = await prisma.order.findUnique({
      where: { id: orderId },
      select: { status: true },
    });
    if (!existing) throw new AppError(404, "Order not found");
    if (existing.status === status) return existing; // no duplicate emails

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        customerName: true,
        customerContact: true,
      },
    });

    if (status === "DELIVERED") {
      const items = await prisma.orderItem.findMany({
        where: { orderId },
        select: {
          productName: true,
          sizeML: true,
          quantity: true,
          unitPrice: true,
        },
      });

      await emailService.sendOrderDelivered({
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerContact: order.customerContact,
        total: order.total.toString(),
        items: items.map((i) => ({ ...i, unitPrice: i.unitPrice.toString() })),
      });
    }

    return order;
  },

  async createOrder(data: CreateOrderBody, userId?: string) {
    const {
      saveInformation,
      items,
      shippingMethodId,
      discountCode,
      address,
      city,
      country,
      governorate,
      postalCode,
      firstName,
      lastName,
      contact,
      phone,
      billingSameAsShipping,
      billingAddress,
      billingCity,
      billingGovernorate,
      billingCountry,
      billingPostalCode,
      billingPhone,
      paymentMethod,
      locationUrl,
    } = data;

    // 1. Resolve product variants from the database.
    const productVariants = await this.getProductsData(items);

    // 2. Validate stock and prepare order item snapshots.
    const orderItems = this.checkInsufficientStock(items, productVariants);

    // 3. Resolve shipping method.
    const shippingMethod = await this.getShippingMethod(shippingMethodId);

    // 4. Calculate subtotal + resolve discount against it.
    const subTotal = this.calculateSubtotal(orderItems);
    const { discount, discountAmount } = await this.getDiscount(
      discountCode,
      subTotal,
    );

    // 5. Calculate totals.
    const orderTotals = this.calculateOrderTotals(
      subTotal,
      shippingMethod.price,
      discountAmount,
    );

    const isCard = paymentMethod === "CARD";
    const customerName = `${firstName} ${lastName}`;
    const useBilling = !billingSameAsShipping;

    // 6. Create order.
    const result = await prisma.$transaction(async (tx) => {
      let addressId: string | null = null;

      if (userId && saveInformation) {
        const savedAddress = await this.createAddressSnapshot(tx, userId, {
          address,
          city,
          governorate,
          country,
          postalCode,
          locationUrl,
        });
        addressId = savedAddress.id;
      }

      const createdOrder = await tx.order.create({
        data: {
          status: isCard ? "PROCESSING" : "PENDING",

          subTotal: orderTotals.subTotal,
          shipping: shippingMethod.price,
          discountAmount,
          total: orderTotals.total,

          customerName,
          customerContact: contact,
          customerPhone: phone,

          billingSameAsShipping: Boolean(billingSameAsShipping),
          billingAddress: useBilling ? billingAddress : null,
          billingCity: useBilling ? billingCity : null,
          billingGovernorate: useBilling ? billingGovernorate : null,
          billingCountry: useBilling ? billingCountry : null,
          billingPostalCode: useBilling ? billingPostalCode : null,
          billingPhone: useBilling ? billingPhone : null,

          userId: userId ?? null,
          addressId,
          discountId: discount?.id ?? null,
          discountCode: discount?.code ?? null,

          shippingAddress: address,
          shippingCity: city,
          shippingGovernorate: governorate,
          shippingCountry: country,
          shippingPostalCode: postalCode,
          shippingPhone: phone,

          shippingMethodId: shippingMethod.id,
          shippingMethodName: shippingMethod.name,
          shippingMethodPrice: shippingMethod.price,
          shippingLocationUrl: locationUrl,
        },
        select: { id: true, orderNumber: true, status: true },
      });

      await tx.orderItem.createMany({
        data: orderItems.map((item) => ({
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          orderId: createdOrder.id,
          productVariantId: item.productVariantId,
          productName: item.productName,
          sizeML: item.sizeML,
        })),
      });

      // Card orders reserve stock only after payment is confirmed
      if (!isCard) {
        await this.decrementStockAndLogTransactions(
          tx,
          createdOrder.id,
          orderItems,
        );
      }

      const payment = await this.createPayment(
        tx,
        createdOrder.id,
        orderTotals.total,
        paymentMethod,
      );

      return {
        id: createdOrder.id,
        orderNumber: createdOrder.orderNumber,
        status: createdOrder.status,
        subTotal: orderTotals.subTotal,
        shipping: shippingMethod.price,
        total: orderTotals.total,
        customerName,
        items: orderItems.map(
          ({ productName, sizeML, quantity, unitPrice }) => ({
            productName,
            sizeML,
            quantity,
            unitPrice,
          }),
        ),
        payments: [
          {
            method: payment.method,
            status: payment.status,
            amount: payment.amount,
          },
        ],
      };
    });

    if (!isCard) {
      // Fire-and-forget: a mail failure must not fail the order
      emailService
        .sendOrderConfirmation({
          orderNumber: result.orderNumber,
          customerName,
          customerContact: contact,
          total: orderTotals.total.toString(),
          items: orderItems.map(
            ({ productName, sizeML, quantity, unitPrice }) => ({
              productName,
              sizeML,
              quantity,
              unitPrice: unitPrice.toString(),
            }),
          ),
        })
        .catch((err) => {
          console.error("Failed to send order confirmation email:", err);
        });
    }

    return result;
  },

  async findUnlinkedGuestOrders(userEmail: string) {
    return prisma.order.findMany({
      where: {
        customerContact: { equals: userEmail, mode: "insensitive" },
        userId: null,
      },
      select: { id: true, orderNumber: true, createdAt: true, total: true },
    });
  },

  async linkGuestOrders(userEmail: string, userId: string) {
    return prisma.order.updateMany({
      where: {
        customerContact: { equals: userEmail, mode: "insensitive" },
        userId: null,
      },
      data: { userId },
    });
  },

  async getCheckoutDefaults(userId: string) {
    const [user, defaultAddress] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true },
      }),
      prisma.address.findFirst({
        where: { userId, isDefault: true },
        select: {
          address: true,
          city: true,
          governorate: true,
          country: true,
          postalCode: true,
          locationUrl: true,
        },
      }),
    ]);

    if (!user) {
      throw new AppError(404, "User not found");
    }

    return { email: user.email, name: user.name, address: defaultAddress };
  },
};
