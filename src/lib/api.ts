import axios from 'axios';

// Base Axios instance matching backend configuration
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optional response interceptor to handle unauthorized errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Handle unauthorized session expiration if necessary
    }
    return Promise.reject(error);
  }
);

// ── CATEGORIES API ───────────────────────────────────────────────────────────
export const getCategories = async (params?: any) => {
  const { data } = await api.get('/categories', { params });
  return data.data.categories;
};

export const createCategory = async (payload: any) => {
  const { data } = await api.post('/categories', payload);
  return data.data.category;
};

export const updateCategory = async (id: string, payload: any) => {
  const { data } = await api.put(`/categories/${id}`, payload);
  return data.data.category;
};

export const deleteCategory = async (id: string) => {
  const { data } = await api.delete(`/categories/${id}`);
  return data;
};

// ── COLLECTIONS API ───────────────────────────────────────────────────────────
export const getCollections = async () => {
  const { data } = await api.get('/collections');
  return data.data.collections;
};

// ── PRODUCTS API ──────────────────────────────────────────────────────────────
export const getProducts = async (params?: any) => {
  const { data } = await api.get('/products', { params });
  return data.data.products;
};

export const getProductBySlug = async (slug: string) => {
  const { data } = await api.get(`/products/slug/${slug}`);
  return data.data.product;
};

export const getProductById = async (id: string) => {
  const { data } = await api.get(`/products/${id}`);
  return data.data.product;
};

export const createProduct = async (payload: any) => {
  const { data } = await api.post('/products', payload);
  return data.data.product;
};

export const updateProduct = async (id: string, payload: any) => {
  const { data } = await api.put(`/products/${id}`, payload);
  return data.data.product;
};

export const deleteProduct = async (id: string) => {
  const { data } = await api.delete(`/products/${id}`);
  return data;
};

export const uploadImage = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data.data;
};

// ── SECTIONS API ──────────────────────────────────────────────────────────────
export const getSections = async () => {
  const { data } = await api.get('/sections');
  return data.data.sections;
};

export const getAllSections = async () => {
  const { data } = await api.get('/sections/manage/all');
  return data.data.sections;
};

export const createSection = async (payload: any) => {
  const { data } = await api.post('/sections', payload);
  return data.data.section;
};

export const updateSection = async (id: string, payload: any) => {
  const { data } = await api.patch(`/sections/${id}`, payload);
  return data.data.section;
};

export const deleteSection = async (id: string) => {
  const { data } = await api.delete(`/sections/${id}`);
  return data;
};

// ── ADMIN API ─────────────────────────────────────────────────────────────────
export interface AdminStats {
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
  totalCategories: number;
  rootCategories: number;
  homepageSections: number;
  totalStock: number;
  lowStockCount: number;
  totalOrders: number;
  paidOrders: number;
  totalRevenue: number;
}

export const getAdminStats = async () => {
  const { data } = await api.get('/admin/stats');
  return data.data as { stats: AdminStats; recentProducts: any[] };
};

