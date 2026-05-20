import { useQuery } from '@tanstack/react-query';
import { getProducts, getCategories, getSections, getAllSections, getCollections, getProductById, getProductBySlug } from '../lib/api';
import type { Product } from '../data/products';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const mapDbProduct = (dbProduct: any): Product => {
  const imgList =
    dbProduct.images?.length > 0
      ? dbProduct.images.map((img: any) => img.imageUrl)
      : ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1000&auto=format&fit=crop'];

  return {
    id: dbProduct.id,
    slug: dbProduct.slug,
    name: dbProduct.name,
    price: Number(dbProduct.salePrice || dbProduct.mrp),
    category: (dbProduct.category?.slug || 'women') as Product['category'],
    images: imgList,
    sizes: (dbProduct.sizes && dbProduct.sizes.length > 0) ? dbProduct.sizes : ['S', 'M', 'L'],
    colors: (dbProduct.colors && dbProduct.colors.length > 0) ? dbProduct.colors : [{ name: 'Default', hex: '#000000' }],
    description: dbProduct.shortDescription || dbProduct.name,
    details: dbProduct.longDescription ? [dbProduct.longDescription] : [''],
    rating: 4.8,
    reviews: 12,
    isNew: dbProduct.featured || false,
    isBestSeller: dbProduct.trending || false,
    sku: dbProduct.sku,
    mrp: Number(dbProduct.mrp),
    salePrice: Number(dbProduct.salePrice),
    categoryId: dbProduct.categoryId || dbProduct.category?.id || '',
    collectionId: dbProduct.collectionId || dbProduct.collection?.id || '',
    brand: dbProduct.brand,
    weight: dbProduct.weight != null ? Number(dbProduct.weight) : undefined,
    status: dbProduct.status,
    seoTitle: dbProduct.seoTitle || '',
    seoDescription: dbProduct.seoDescription || '',
    stock: dbProduct.stock,
    shortDescription: dbProduct.shortDescription,
    longDescription: dbProduct.longDescription,
  } as Product;
};

export interface DBCategory {
  id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  parentId?: string | null;
  children?: DBCategory[];
}

export interface DBCollection {
  id: string;
  name: string;
  slug: string;
  description?: string;
  bannerImage?: string;
  status?: boolean;
}

export const useProducts = (params?: {
  category?: string;
  search?: string;
  section?: string;
  limit?: number;
  admin?: boolean;
}) => {
  return useQuery<Product[]>({
    queryKey: ['products', params],
    queryFn: async () => {
      const dbProducts = await getProducts(
        params?.admin ? { ...params, admin: 'true', limit: params.limit ?? 500 } : params
      );
      return dbProducts.map(mapDbProduct);
    },
  });
};

export const useCategories = (params?: { flat?: boolean }) => {
  return useQuery<DBCategory[]>({
    queryKey: ['categories', params],
    queryFn: async () => {
      return await getCategories(params);
    },
  });
};

export const useSections = () => {
  return useQuery<any[]>({
    queryKey: ['sections'],
    queryFn: async () => {
      return await getSections();
    },
  });
};

export const useAdminSections = () => {
  return useQuery<any[]>({
    queryKey: ['sections', 'admin'],
    queryFn: async () => {
      return await getAllSections();
    },
  });
};

export const useCollections = () => {
  return useQuery<DBCollection[]>({
    queryKey: ['collections'],
    queryFn: async () => {
      return await getCollections();
    },
  });
};

export const useProduct = (idOrSlug?: string) => {
  return useQuery<Product>({
    queryKey: ['product', idOrSlug],
    enabled: !!idOrSlug,
    queryFn: async () => {
      const dbProduct = UUID_RE.test(idOrSlug!)
        ? await getProductById(idOrSlug!)
        : await getProductBySlug(idOrSlug!);
      return mapDbProduct(dbProduct);
    },
  });
};

