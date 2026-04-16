import axios from 'axios';

// ─── Axios Instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: 'https://fakestoreapi.com',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request Interceptor ─────────────────────────────────────────────────────
api.interceptors.request.use(
  config => {
    // You can attach auth tokens here if needed
    // config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  error => Promise.reject(error)
);

// ─── Response Interceptor ────────────────────────────────────────────────────
api.interceptors.response.use(
  response => response.data,
  error => {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// ─── Product API calls ───────────────────────────────────────────────────────
export const productAPI = {
  getAll:       (limit = 20)      => api.get(`/products?limit=${limit}`),
  getById:      (id)              => api.get(`/products/${id}`),
  getCategories: ()               => api.get('/products/categories'),
  getByCategory: (cat)            => api.get(`/products/category/${cat}`),
};

// ─── Order / Checkout (mock) ─────────────────────────────────────────────────
export const orderAPI = {
  place: (orderData) =>
    new Promise(resolve =>
      setTimeout(() => resolve({ id: `ORD-${Date.now()}`, ...orderData, status: 'confirmed' }), 1200)
    ),
};

export default api;
