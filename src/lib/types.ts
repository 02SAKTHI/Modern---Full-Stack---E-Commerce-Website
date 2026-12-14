export interface ColorVariant {
  name: string;
  hex: string;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string;
  featured: boolean;
  sortOrder: number;
  _count?: { products: number };
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  brand: string;
  categoryId: string;
  category?: { id: string; name: string; slug: string };
  images: string[];
  sizes: string[];
  colors: ColorVariant[];
  tags: string[];
  stock: number;
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  ratingAvg: number;
  reviewCount: number;
  active: boolean;
  createdAt?: string | Date;
}

export interface CartItemClient {
  id: string;
  productId: string;
  name: string;
  slug: string;
  sku: string;
  image: string;
  price: number;
  compareAtPrice: number | null;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  stock: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  emailVerified: boolean;
  createdAt?: string | Date;
}

export interface AddressDTO {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function serializeProduct(raw: {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  brand: string;
  categoryId: string;
  category?: { id: string; name: string; slug: string };
  images: string;
  sizes: string;
  colors: string;
  tags: string;
  stock: number;
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  ratingAvg: number;
  reviewCount: number;
  active: boolean;
  createdAt: Date;
}): ProductDTO {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    sku: raw.sku,
    shortDescription: raw.shortDescription,
    description: raw.description,
    price: raw.price,
    compareAtPrice: raw.compareAtPrice,
    brand: raw.brand,
    categoryId: raw.categoryId,
    category: raw.category,
    images: safeJsonParse<string[]>(raw.images, []),
    sizes: safeJsonParse<string[]>(raw.sizes, []),
    colors: safeJsonParse<ColorVariant[]>(raw.colors, []),
    tags: safeJsonParse<string[]>(raw.tags, []),
    stock: raw.stock,
    isFeatured: raw.isFeatured,
    isTrending: raw.isTrending,
    isBestSeller: raw.isBestSeller,
    isNewArrival: raw.isNewArrival,
    ratingAvg: raw.ratingAvg,
    reviewCount: raw.reviewCount,
    active: raw.active,
    createdAt: raw.createdAt.toISOString(),
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}
