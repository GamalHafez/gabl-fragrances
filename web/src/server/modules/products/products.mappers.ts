import { CardRow, VariantRow } from "./products.select";

export function toCardVariant(variants: VariantRow[]) {
  const main = variants.find((v) => v.stock > 0) ?? variants[0] ?? null;
  return (
    main && {
      id: main.id,
      price: main.price.toString(),
      compareAtPrice: main.compareAtPrice?.toString() ?? null,
      sizeML: main.sizeML,
      stock: main.stock,
    }
  );
}

export function toCard<T extends CardRow>({ variants, ...product }: T) {
  return { ...product, variant: toCardVariant(variants) };
}
