import { useState, useCallback } from "react";
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProductGrid from "./components/ProductGrid";
import About from "./components/About";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import CartSidebar from "./components/CartSidebar";
import AuthModal from "./components/AuthModal";
import CheckoutModal from "./components/CheckoutModal";
import AdminDashboard from "./components/AdminDashboard";
import MyOrders from "./components/MyOrders";
import Toast from "./components/Toast";

function HomePage({ onAuthOpen, toast }) {
  return (
    <>
      <Hero />
      <ProductGrid toast={toast} onAuthOpen={onAuthOpen} />
      <About />
      <Contact toast={toast} />
    </>
  );
}

export default function App() {
  const [authOpen, setAuthOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      3000,
    );
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <Navbar onAuthOpen={() => setAuthOpen(true)} />

        <Routes>
          <Route
            path="/"
            element={
              <HomePage onAuthOpen={() => setAuthOpen(true)} toast={toast} />
            }
          />
          <Route path="/admin" element={<AdminDashboard toast={toast} />} />
          <Route
            path="/orders"
            element={<MyOrders onAuthOpen={() => setAuthOpen(true)} />}
          />
        </Routes>

        <Footer />

        <CartSidebar
          onCheckout={() => setCheckoutOpen(true)}
          onAuthOpen={() => setAuthOpen(true)}
        />
        <AuthModal
          isOpen={authOpen}
          onClose={() => setAuthOpen(false)}
          toast={toast}
        />
        <CheckoutModal
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          toast={toast}
        />

        <div className="toast-container">
          {toasts.map((t) => (
            <Toast key={t.id} message={t.message} type={t.type} />
          ))}
        </div>
      </CartProvider>
    </AuthProvider>
  );
}
