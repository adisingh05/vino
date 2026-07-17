import { useState, useEffect, useCallback } from "react";
import "./AdminDashboard.css";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

function StatCard({ label, value, sub, color }) {
  return (
    <div className="stat-card" style={{ borderTopColor: color }}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

const STATUS_COLORS = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  processing: "#8b5cf6",
  shipped: "#06b6d4",
  delivered: "#22c55e",
  cancelled: "#ef4444",
};

export default function AdminDashboard({ toast }) {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [productStats, setProductStats] = useState(null);
  const [orderStats, setOrderStats] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const emptyProduct = {
    brand: "",
    name: "",
    category: "wine",
    type: "",
    price: 0,
    stock: 0,
    description: "",
    taste: [],
    texture: "",
    image: "/assets/red.png",
    origin: "",
    alcohol: "",
    volume: "",
    serving: "",
    pairing: "",
    featured: false,
    year: null,
  };

  const [formData, setFormData] = useState(emptyProduct);
  const [tasteInput, setTasteInput] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prods, ords, msgs, pStats, oStats] = await Promise.all([
        api.getProducts(),
        api.getOrders(),
        api.getMessages(),
        api.getProductStats(),
        api.getOrderStats(),
      ]);
      setProducts(prods);
      setOrders(ords);
      setMessages(msgs);
      setProductStats(pStats);
      setOrderStats(oStats);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "admin") {
      navigate("/");
      return;
    }
    loadData();
  }, [user, authLoading, navigate, loadData]);

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
      };
      if (data.year) data.year = Number(data.year);
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, data);
        toast("Product updated");
      } else {
        await api.createProduct(data);
        toast("Product created");
      }
      setShowProductForm(false);
      setEditingProduct(null);
      setFormData(emptyProduct);
      loadData();
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await api.deleteProduct(id);
      toast("Product deleted");
      loadData();
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await api.updateOrderStatus(orderId, status);
      toast(`Order status updated to ${status}`);
      loadData();
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const startEdit = (product) => {
    setFormData({ ...product });
    setTasteInput(product.taste?.join(", ") || "");
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const startAdd = () => {
    setFormData(emptyProduct);
    setTasteInput("");
    setEditingProduct(null);
    setShowProductForm(true);
  };

  if (authLoading || loading)
    return <div className="admin-loading"><div className="spinner"></div></div>;
  if (!user || user.role !== "admin") return null;

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Shop Dashboard</h1>
        <div className="admin-tabs">
          {["dashboard", "products", "orders", "messages"].map((t) => (
            <button
              key={t}
              className={`admin-tab ${tab === t ? "active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
              {t === "messages" &&
                messages.filter((m) => !m.read).length > 0 && (
                  <span className="tab-badge">
                    {messages.filter((m) => !m.read).length}
                  </span>
                )}
            </button>
          ))}
        </div>
      </div>

      {/* DASHBOARD TAB */}
      {tab === "dashboard" && (
        <div className="admin-content">
          <div className="stats-grid">
            <StatCard
              label="Total Products"
              value={productStats?.totalProducts || 0}
              color="#d4af37"
            />
            <StatCard
              label="Total Orders"
              value={orderStats?.totalOrders || 0}
              color="#3b82f6"
            />
            <StatCard
              label="Revenue"
              value={`$${(orderStats?.totalRevenue || 0).toFixed(2)}`}
              color="#22c55e"
            />
            <StatCard
              label="Pending Orders"
              value={orderStats?.pendingOrders || 0}
              color="#f59e0b"
            />
            <StatCard
              label="Low Stock Items"
              value={productStats?.lowStock || 0}
              sub="≤5 units"
              color="#ef4444"
            />
            <StatCard
              label="Out of Stock"
              value={productStats?.outOfStock || 0}
              color="#6b7280"
            />
            <StatCard
              label="Inventory Value"
              value={`$${(productStats?.totalValue || 0).toLocaleString()}`}
              color="#8b5cf6"
            />
            <StatCard
              label="Messages"
              value={messages.filter((m) => !m.read).length}
              sub="unread"
              color="#06b6d4"
            />
          </div>

          <div className="admin-section">
            <h3>Recent Orders</h3>
            {orderStats?.recent?.length > 0 ? (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderStats.recent.slice(0, 5).map((o) => (
                      <tr key={o.id}>
                        <td>
                          <strong>{o.id}</strong>
                        </td>
                        <td>{o.customerName}</td>
                        <td>${o.total.toFixed(2)}</td>
                        <td>
                          <span
                            className="status-badge"
                            style={{ background: STATUS_COLORS[o.status] }}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty-text">No orders yet.</p>
            )}
          </div>

          <div className="admin-section">
            <h3>Low Stock Alerts</h3>
            {products.filter((p) => p.stock <= 5).length > 0 ? (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Stock</th>
                      <th>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products
                      .filter((p) => p.stock <= 5)
                      .map((p) => (
                        <tr
                          key={p.id}
                          className={p.stock === 0 ? "out-of-stock-row" : ""}
                        >
                          <td>
                            {p.brand} — {p.name}
                          </td>
                          <td>
                            <strong
                              className={
                                p.stock === 0 ? "text-red" : "text-orange"
                              }
                            >
                              {p.stock}
                            </strong>
                          </td>
                          <td>${p.price}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty-text">All products well-stocked!</p>
            )}
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {tab === "products" && (
        <div className="admin-content">
          <div className="admin-toolbar">
            <h3>Products ({products.length})</h3>
            <button className="btn-primary" onClick={startAdd}>
              + Add Product
            </button>
          </div>

          {showProductForm && (
            <div className="product-form-card">
              <h3>{editingProduct ? "Edit Product" : "New Product"}</h3>
              <form onSubmit={handleProductSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Brand</label>
                    <input
                      required
                      value={formData.brand}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, brand: e.target.value }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Name</label>
                    <input
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, name: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, category: e.target.value }))
                      }
                    >
                      <option value="wine">Wine</option>
                      <option value="beer">Beer</option>
                      <option value="spirits">Spirits</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Type</label>
                    <input
                      required
                      placeholder="e.g., Red Wine, IPA"
                      value={formData.type}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, type: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Price ($)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={formData.price}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, price: e.target.value }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Stock</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={formData.stock}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, stock: e.target.value }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Alcohol %</label>
                    <input
                      placeholder="13.5%"
                      value={formData.alcohol}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, alcohol: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    rows={2}
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((f) => ({
                        ...f,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Origin</label>
                    <input
                      placeholder="e.g., Bordeaux, France"
                      value={formData.origin}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, origin: e.target.value }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Volume</label>
                    <input
                      placeholder="750ml"
                      value={formData.volume}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, volume: e.target.value }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Year</label>
                    <input
                      type="number"
                      placeholder="2020"
                      value={formData.year || ""}
                      onChange={(e) =>
                        setFormData((f) => ({
                          ...f,
                          year: e.target.value || null,
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Taste Notes (comma separated)</label>
                  <input
                    placeholder="Blackcurrant, Violet, Tobacco"
                    value={tasteInput}
                    onChange={(e) => {
                      setTasteInput(e.target.value);
                      setFormData((f) => ({
                        ...f,
                        taste: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }));
                    }}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Texture</label>
                    <input
                      placeholder="Velvety and full-bodied"
                      value={formData.texture}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, texture: e.target.value }))
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Serving Suggestion</label>
                    <input
                      placeholder="Serve at 16-18°C"
                      value={formData.serving}
                      onChange={(e) =>
                        setFormData((f) => ({ ...f, serving: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Food Pairing</label>
                  <input
                    placeholder="Grilled lamb, aged cheese"
                    value={formData.pairing}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, pairing: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Image Path</label>
                  <input
                    value={formData.image}
                    onChange={(e) =>
                      setFormData((f) => ({ ...f, image: e.target.value }))
                    }
                  />
                </div>
                <div className="form-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setShowProductForm(false);
                      setEditingProduct(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    {editingProduct ? "Save Changes" : "Add Product"}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr
                    key={p.id}
                    className={
                      p.stock === 0
                        ? "out-of-stock-row"
                        : p.stock <= 5
                          ? "low-stock-row"
                          : ""
                    }
                  >
                    <td>
                      <strong>{p.brand}</strong>
                      <br />
                      <small>{p.name}</small>
                    </td>
                    <td>
                      <span className="category-pill">{p.category}</span>
                    </td>
                    <td>${p.price}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        className="stock-input"
                        value={p.stock}
                        onChange={async (e) => {
                          const val = Math.max(0, Number(e.target.value));
                          try {
                            await api.updateStock(p.id, val);
                            loadData();
                          } catch (err) {
                            toast(err.message, "error");
                          }
                        }}
                      />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn-sm btn-edit"
                          onClick={() => startEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-sm btn-delete"
                          onClick={() => handleDeleteProduct(p.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === "orders" && (
        <div className="admin-content">
          <h3>Orders ({orders.length})</h3>
          {orders.length === 0 ? (
            <p className="empty-text">No orders yet.</p>
          ) : (
            <div className="orders-list">
              {orders.map((o) => (
                <div className="order-card" key={o.id}>
                  <div className="order-card-header">
                    <div>
                      <strong>{o.id}</strong>
                      <span className="order-date">
                        {new Date(o.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      className="status-select"
                      style={{ borderColor: STATUS_COLORS[o.status] }}
                    >
                      {Object.keys(STATUS_COLORS).map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="order-card-body">
                    <div className="order-customer">
                      <p>
                        <strong>{o.customerName}</strong> ({o.customerEmail})
                      </p>
                      <p>
                        {o.shipping.address}, {o.shipping.city} {o.shipping.zip}
                      </p>
                    </div>
                    <div className="order-items-list">
                      {o.items.map((item, i) => (
                        <div key={i} className="order-item-row">
                          <span>
                            {item.brand} {item.name}
                          </span>
                          <span>x{item.quantity}</span>
                          <span>
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="order-total">
                      <strong>Total: ${o.total.toFixed(2)}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MESSAGES TAB */}
      {tab === "messages" && (
        <div className="admin-content">
          <h3>Customer Messages ({messages.length})</h3>
          {messages.length === 0 ? (
            <p className="empty-text">No messages yet.</p>
          ) : (
            <div className="messages-list">
              {messages.map((m) => (
                <div
                  className={`message-card ${m.read ? "" : "unread"}`}
                  key={m.id}
                >
                  <div className="message-header">
                    <div>
                      <strong>{m.name}</strong>
                      <span className="message-email">{m.email}</span>
                    </div>
                    <span className="message-date">
                      {new Date(m.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="message-body">{m.message}</p>
                  <div className="message-actions">
                    {!m.read && (
                      <button
                        className="btn-sm"
                        onClick={async () => {
                          await api.markRead(m.id);
                          loadData();
                        }}
                      >
                        Mark Read
                      </button>
                    )}
                    <button
                      className="btn-sm btn-delete"
                      onClick={async () => {
                        await api.deleteMessage(m.id);
                        loadData();
                        toast("Message deleted");
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
