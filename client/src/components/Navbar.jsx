import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar({ onAuthOpen }) {
  const { user, logout } = useAuth();
  const { totalItems, setIsOpen } = useCart();
  const location = useLocation();
  const isAdmin = location.pathname === "/admin";

  const scrollTo = (id) => {
    if (location.pathname !== "/") return;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className={`navbar ${isAdmin ? "navbar-solid" : ""}`}>
      <Link to="/" className="logo">
        Vino.
      </Link>

      {!isAdmin && (
        <div className="nav-links">
          <a
            href="#varieties"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("varieties");
            }}
          >
            Collection
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("about");
            }}
          >
            About
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("contact");
            }}
          >
            Contact
          </a>
        </div>
      )}

      <div className="nav-actions">
        {user && (
          <Link to="/orders" className="orders-link">
            My Orders
          </Link>
        )}
        {user?.role === "admin" && (
          <Link to={isAdmin ? "/" : "/admin"} className="admin-link">
            {isAdmin ? "Shop" : "Admin"}
          </Link>
        )}
        <button
          className="cart-toggle"
          onClick={() => setIsOpen(true)}
          title="Cart"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
        </button>

        {user ? (
          <div className="user-menu">
            <span className="user-name">{user.name.split(" ")[0]}</span>
            <button className="auth-btn" onClick={logout}>
              Sign Out
            </button>
          </div>
        ) : (
          <button className="auth-btn" onClick={onAuthOpen}>
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
}
