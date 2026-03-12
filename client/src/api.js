const BASE = "/api";

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("vino_token");
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${endpoint}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong");
  }
  return data;
}

export const api = {
  // Auth
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  signup: (name, email, password) =>
    request("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  getMe: () => request("/auth/me"),

  // Products
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/products${qs ? "?" + qs : ""}`);
  },
  getProduct: (id) => request(`/products/${encodeURIComponent(id)}`),
  createProduct: (data) =>
    request("/products", { method: "POST", body: JSON.stringify(data) }),
  updateProduct: (id, data) =>
    request(`/products/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteProduct: (id) =>
    request(`/products/${encodeURIComponent(id)}`, { method: "DELETE" }),
  updateStock: (id, stock) =>
    request(`/products/${encodeURIComponent(id)}/stock`, {
      method: "PATCH",
      body: JSON.stringify({ stock }),
    }),
  getProductStats: () => request("/products/stats"),

  // Orders
  createOrder: (data) =>
    request("/orders", { method: "POST", body: JSON.stringify(data) }),
  getOrders: () => request("/orders"),
  getOrderStats: () => request("/orders/stats"),
  updateOrderStatus: (id, status) =>
    request(`/orders/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Contact
  sendContact: (data) =>
    request("/contact", { method: "POST", body: JSON.stringify(data) }),
  getMessages: () => request("/contact"),
  markRead: (id) =>
    request(`/contact/${encodeURIComponent(id)}/read`, { method: "PATCH" }),
  deleteMessage: (id) =>
    request(`/contact/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
