import {
  CreateProductBody,
  productsService,
} from '@/modules/products/products.service.js';
import { AppError, sendSuccess } from '@/utils/response.js';
import { genderQuerySchema, searchProductsQuerySchema } from '@/shared/validators/productsSchema.js';
import type { NextFunction, Request, Response } from 'express';

export const getProducts = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const products = await productsService.getProducts();

    return sendSuccess(res, {
      statusCode: 200,
      message: 'products retrieved successfully',
      data: { products },
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const product = await productsService.createProduct(req.body);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Created a product',
      data: { product },
    });
  } catch (error) {
    next(error);
  }
};

export const getProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { product } = req;

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Product retrieved successfully',
      data: { product },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { productSlug } = req.params;

    const updatedProduct = await productsService.updateProduct(
      String(productSlug),
      req.body,
    );

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Product updated successfully',
      data: { product: updatedProduct },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { productSlug } = req.params;

    const product = await productsService.deleteProduct(String(productSlug));

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Product archived successfully',
      data: { product },
    });
  } catch (error) {
    next(error);
  }
};

export const getRelatedProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { product } = req;
    const relatedProducts = await productsService.getRelatedProducts(product!);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Related Products retrieved successfully',
      data: { relatedProducts },
    });
  } catch (error) {
    next(error);
  }
};

export const getSamples = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const samples = await productsService.getSamples();

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Samples retrieved successfully',
      data: { samples },
    });
  } catch (error) {
    next(error);
  }
};

export const getBestSellers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { gender } = req.query;
    const parsed = genderQuerySchema.safeParse(gender);

    if (!parsed.success) {
      throw new AppError(400, 'Invalid gender filter');
    }

    const bestSellers = await productsService.getBestSellers(parsed.data);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Best sellers retrieved successfully',
      data: { bestSellers },
    });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { limit } = req.query;
    const parsedLimit = limit !== undefined ? Number(limit) : 8;

    if (isNaN(parsedLimit) || parsedLimit <= 0) {
      throw new AppError(400, 'Invalid limit parameter');
    }

    const featuredProducts =
      await productsService.getFeaturedProducts(parsedLimit);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Featured products retrieved successfully',
      data: { featuredProducts },
    });
  } catch (error) {
    next(error);
  }
};

export const searchProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = searchProductsQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      throw new AppError(400, 'Invalid search filters');
    }

    const result = await productsService.searchProducts(parsed.data);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Search results retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
