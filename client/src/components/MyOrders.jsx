import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";

const STATUS_CONFIG = {
  pending: { color: "#f0ad4e", label: "Pending" },
  confirmed: { color: "#5bc0de", label: "Confirmed" },
  processing: { color: "#0275d8", label: "Processing" },
  shipped: { color: "#9b59b6", label: "Shipped" },
  delivered: { color: "#5cb85c", label: "Delivered" },
  cancelled: { color: "#d9534f", label: "Cancelled" },
};

const STEP_ORDER = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

export default function MyOrders({ onAuthOpen }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .getOrders()
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <section className="my-orders-page">
        <div className="my-orders-container">
          <h1>My Orders</h1>
          <div className="orders-empty">
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M16 11V3H8v8M3 15h18l-1.5-6H4.5L3 15z" />
              <path d="M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4" />
            </svg>
            <p>Sign in to view your orders</p>
            <button className="btn-primary" onClick={onAuthOpen}>
              Sign In
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="my-orders-page">
        <div className="my-orders-container">
          <h1>My Orders</h1>
          <div className="orders-loading">Loading your orders...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="my-orders-page">
      <div className="my-orders-container">
        <h1>My Orders</h1>
        <p className="orders-subtitle">
          {orders.length === 0
            ? "You haven't placed any orders yet."
            : `${orders.length} order${orders.length > 1 ? "s" : ""} placed`}
        </p>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <p>No orders yet. Start shopping!</p>
          </div>
        ) : (
          <div className="my-orders-list">
            {orders.map((order) => {
              const expanded = expandedId === order.id;
              const statusConf =
                STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
              const isCancelled = order.status === "cancelled";
              const currentStep = STEP_ORDER.indexOf(order.status);

              return (
                <div
                  key={order.id}
                  className={`my-order-card ${expanded ? "expanded" : ""}`}
                  onClick={() => setExpandedId(expanded ? null : order.id)}
                >
                  {/* Header */}
                  <div className="my-order-header">
                    <div className="my-order-id">
                      <span className="order-hash">{order.id}</span>
                      <span className="order-date-label">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="my-order-meta">
                      <span
                        className="status-badge"
                        style={{ background: statusConf.color }}
                      >
                        {statusConf.label}
                      </span>
                      <span className="my-order-total">
                        ${order.total.toFixed(2)}
                      </span>
                      <span className={`expand-icon ${expanded ? "open" : ""}`}>
                        &#9662;
                      </span>
                    </div>
                  </div>

                  {/* Expanded details */}
                  {expanded && (
                    <div
                      className="my-order-body"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Progress tracker */}
                      {!isCancelled && (
                        <div className="order-progress">
                          {STEP_ORDER.map((step, i) => (
                            <div
                              key={step}
                              className={`progress-step ${i <= currentStep ? "done" : ""} ${i === currentStep ? "current" : ""}`}
                            >
                              <div className="step-dot" />
                              <span className="step-label">
                                {STATUS_CONFIG[step].label}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      {isCancelled && (
                        <div className="order-cancelled-banner">
                          This order has been cancelled.
                        </div>
                      )}

                      {/* Items */}
                      <div className="my-order-items">
                        <h4>Items</h4>
                        {order.items.map((item, i) => (
                          <div className="my-order-item" key={i}>
                            <div className="my-order-item-img">
                              <img
                                src={item.image}
                                alt={item.name}
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            </div>
                            <div className="my-order-item-info">
                              <strong>{item.brand}</strong>
                              <span>{item.name}</span>
                            </div>
                            <div className="my-order-item-qty">
                              x{item.quantity}
                            </div>
                            <div className="my-order-item-price">
                              ${(item.price * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Shipping */}
                      <div className="my-order-shipping">
                        <h4>Shipping Address</h4>
                        <p>
                          {order.shipping.name}
                          <br />
                          {order.shipping.address}
                          <br />
                          {order.shipping.city}, {order.shipping.zip}
                          <br />
                          {order.shipping.phone}
                        </p>
                      </div>

                      {/* Summary */}
                      <div className="my-order-summary">
                        <div className="summary-row">
                          <span>Subtotal</span>
                          <span>${order.total.toFixed(2)}</span>
                        </div>
                        <div className="summary-row total">
                          <span>Total</span>
                          <span>${order.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
