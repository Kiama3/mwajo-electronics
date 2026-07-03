const BASE = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('mwajo_token');
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    },
    ...options
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  // Products
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/products${qs ? '?' + qs : ''}`);
  },
  getProduct: (id) => request(`/products/${id}`),
  getFeatured: () => request('/products/featured'),
  getSale: () => request('/products/sale'),
  getCategories: () => request('/products/categories/all'),

  // Auth
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request('/auth/me'),
  updateProfile: (data) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),

  // Orders
  placeOrder: (data) => request('/auth/orders', { method: 'POST', body: JSON.stringify(data) }),
  getOrders: () => request('/auth/orders'),

  // Wishlist
  toggleWishlist: (productId) => request(`/auth/wishlist/${productId}`, { method: 'POST' }),
  getWishlist: () => request('/auth/wishlist')
};
