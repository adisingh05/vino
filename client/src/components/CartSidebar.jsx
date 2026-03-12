import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function CartSidebar({ onCheckout, onAuthOpen }) {
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, totalPrice } =
    useCart();
  const { user } = useAuth();

  const handleCheckout = () => {
    if (!user) {
      onAuthOpen();
      return;
    }
    setIsOpen(false);
    onCheckout();
  };

  return (
    <>
      <div
        className={`cart-overlay ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen(false)}
      />
      <aside className={`cart-sidebar ${isOpen ? "active" : ""}`}>
        <div className="cart-header">
          <h2>Your Cart</h2>
          <button className="modal-close" onClick={() => setIsOpen(false)}>
            &times;
          </button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">
              <p>Your cart is empty</p>
              <button className="btn-primary" onClick={() => setIsOpen(false)}>
                Browse Collection
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div className="cart-item" key={item.productId}>
                <div className="cart-item-image">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.parentElement.classList.add("img-fallback");
                    }}
                  />
                </div>
                <div className="cart-item-info">
                  <h4>{item.brand}</h4>
                  <p>{item.name}</p>
                  <span className="cart-item-price">${item.price}</span>
                </div>
                <div className="cart-item-controls">
                  <div className="qty-controls">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      disabled={item.quantity >= item.stock}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="cart-item-remove"
                    onClick={() => removeItem(item.productId)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Total:</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <button className="btn-primary btn-full" onClick={handleCheckout}>
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
