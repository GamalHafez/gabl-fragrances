import type { Gender, Weather } from "./enums.js";

export type ProductCategory = {
  id: string;
  name: string;
  slug: string;
};

export type ProductImage = {
  id: string;
  url: string;
  publicId: string;
  description?: string | undefined | null;
  isMain: boolean;
  productId?: string;

  createdAt?: Date;
  updatedAt?: Date;
};

export type ProductVariant = {
  id: string;
  sizeML: number;
  price: string;
  compareAtPrice: string | null;
  stock: number;
  label?: string | null;
  isActive?: boolean;

  createdAt?: Date;
  updatedAt?: Date;
};

export type ProductReview = {
  id: string;
  name: string;
  rating: number;
  review: string;
  imageUrl?: string | null;

  product?: {
    slug: string;
    name: string;
  };

  createdAt?: string;
};

export type ProductSample = {
  id: string;
  slug: string;
  name: string;
  gender: Gender;
  bestSeasons: Weather[];
  inspiredBy?: string | null;
  isBestSeller: boolean;
  isNew: boolean;

  images: ProductImage[];

  variants: ProductVariant[];
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description?: string;

  gender: Gender;
  inspiredBy: string | null;

  topNotes?: string[];
  midNotes?: string[];
  baseNotes?: string[];
  vibes?: string;

  bestSeasons?: Weather[];

  isBestSeller: boolean;
  isNew: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews?: ProductReview[];

  createdAt?: Date;
  updatedAt?: Date;
};

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  gender: Gender;
  images: { url: string; description: string | null }[];
  variant: {
    id: string;
    price: string;
    compareAtPrice: string | null;
    sizeML: number;
    stock: number;
  } | null;
};

export type BestSellerProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  gender: Gender;
  inspiredBy: string | null;
  isNew: boolean;
  images: {
    id: string;
    url: string;
    description: string | null;
  }[];
  variant: {
    id: string;
    price: string;
    compareAtPrice: string | null;
    sizeML: number;
  } | null;
};

export type FeaturedProduct = {
  id: string;
  slug: string;
  name: string;
  gender: Gender;
  inspiredBy: string | null;
  isNew: boolean;
  images: { id: string; url: string; description: string | null }[];
  variant: {
    id: string;
    price: string;
    compareAtPrice: string | null;
    sizeML: number;
    stock: number;
  } | null;
};
export type SearchSort = "best-selling" | "price-asc" | "price-desc";

export type SearchProductsParams = {
  q?: string;
  gender?: Gender;
  sort?: SearchSort;
};

export type SearchProduct = {
  id: string;
  slug: string;
  name: string;
  gender: Gender;
  inspiredBy: string | null;
  isNew: boolean;
  images: { id: string; url: string; description: string | null }[];
  variant: {
    id: string;
    price: string;
    compareAtPrice: string | null;
    sizeML: number;
    stock: number;
  } | null;
};

export type SearchProductsResult = {
  products: SearchProduct[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
