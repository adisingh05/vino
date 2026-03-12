import { useState } from "react";
import { useCart } from "../context/CartContext";
import { api } from "../api";

export default function CheckoutModal({ isOpen, onClose, toast }) {
  const { items, totalPrice, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState("");

  const [shipping, setShipping] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    zip: "",
  });
  const [ageForm, setAgeForm] = useState({
    idType: "",
    dob: "",
    confirmed: false,
  });
  const [payment, setPayment] = useState({
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const resetAll = () => {
    setStep(1);
    setShipping({ name: "", phone: "", address: "", city: "", zip: "" });
    setAgeForm({ idType: "", dob: "", confirmed: false });
    setPayment({ cardName: "", cardNumber: "", expiry: "", cvv: "" });
    setOrderId("");
  };

  const handleShipping = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handleAge = (e) => {
    e.preventDefault();
    const dob = new Date(ageForm.dob);
    const age = Math.floor(
      (Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000),
    );
    if (age < 21) {
      toast("You must be 21 or older to purchase alcohol", "error");
      return;
    }
    setStep(3);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const order = await api.createOrder({
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
        shipping,
        ageVerified: "true",
      });
      setOrderId(order.id);
      clearCart();
      setStep(4);
      toast("Order placed successfully!");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay active" onClick={handleClose}>
      <div
        className="modal checkout-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={handleClose}>
          &times;
        </button>

        {step < 4 && (
          <div className="checkout-steps">
            {[
              { n: 1, label: "Shipping" },
              { n: 2, label: "Age Verify" },
              { n: 3, label: "Payment" },
            ].map((s) => (
              <div
                key={s.n}
                className={`step ${step >= s.n ? "active" : ""} ${step > s.n ? "done" : ""}`}
              >
                <span className="step-num">{step > s.n ? "✓" : s.n}</span>
                <span className="step-label">{s.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Step 1: Shipping */}
        {step === 1 && (
          <div className="checkout-step-content">
            <h2>Shipping Details</h2>
            <form onSubmit={handleShipping}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    required
                    value={shipping.name}
                    onChange={(e) =>
                      setShipping((s) => ({ ...s, name: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    required
                    value={shipping.phone}
                    onChange={(e) =>
                      setShipping((s) => ({ ...s, phone: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <input
                  required
                  value={shipping.address}
                  onChange={(e) =>
                    setShipping((s) => ({ ...s, address: e.target.value }))
                  }
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    required
                    value={shipping.city}
                    onChange={(e) =>
                      setShipping((s) => ({ ...s, city: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label>ZIP Code</label>
                  <input
                    required
                    value={shipping.zip}
                    onChange={(e) =>
                      setShipping((s) => ({ ...s, zip: e.target.value }))
                    }
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary btn-full">
                Continue to Verification
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Age Verification */}
        {step === 2 && (
          <div className="checkout-step-content">
            <h2>Age Verification</h2>
            <p className="step-info">
              You must be 21 or older to purchase alcoholic beverages.
            </p>
            <form onSubmit={handleAge}>
              <div className="form-group">
                <label>ID Type</label>
                <select
                  required
                  value={ageForm.idType}
                  onChange={(e) =>
                    setAgeForm((f) => ({ ...f, idType: e.target.value }))
                  }
                >
                  <option value="">Select ID type</option>
                  <option value="drivers_license">Driver's License</option>
                  <option value="passport">Passport</option>
                  <option value="national_id">National ID Card</option>
                  <option value="military_id">Military ID</option>
                </select>
              </div>
              <div className="form-group">
                <label>Date of Birth</label>
                <input
                  type="date"
                  required
                  value={ageForm.dob}
                  onChange={(e) =>
                    setAgeForm((f) => ({ ...f, dob: e.target.value }))
                  }
                />
              </div>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    required
                    checked={ageForm.confirmed}
                    onChange={(e) =>
                      setAgeForm((f) => ({ ...f, confirmed: e.target.checked }))
                    }
                  />
                  I confirm that I am 21 years of age or older and the
                  information provided is accurate.
                </label>
              </div>
              <div className="form-row">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setStep(1)}
                >
                  Back
                </button>
                <button type="submit" className="btn-primary btn-full">
                  Verify &amp; Continue
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 3: Payment */}
        {step === 3 && (
          <div className="checkout-step-content">
            <h2>Payment</h2>
            <div className="order-summary">
              {items.map((item) => (
                <div className="summary-item" key={item.productId}>
                  <span>
                    {item.brand} {item.name} x{item.quantity}
                  </span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="summary-total">
                <strong>Total:</strong>
                <strong>${totalPrice.toFixed(2)}</strong>
              </div>
            </div>
            <form onSubmit={handlePayment}>
              <div className="form-group">
                <label>Name on Card</label>
                <input
                  required
                  value={payment.cardName}
                  onChange={(e) =>
                    setPayment((p) => ({ ...p, cardName: e.target.value }))
                  }
                />
              </div>
              <div className="form-group">
                <label>Card Number</label>
                <input
                  required
                  maxLength={19}
                  placeholder="1234 5678 9012 3456"
                  value={payment.cardNumber}
                  onChange={(e) => {
                    const v = e.target.value
                      .replace(/\D/g, "")
                      .replace(/(\d{4})/g, "$1 ")
                      .trim();
                    setPayment((p) => ({ ...p, cardNumber: v }));
                  }}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Expiry</label>
                  <input
                    required
                    placeholder="MM/YY"
                    maxLength={5}
                    value={payment.expiry}
                    onChange={(e) => {
                      let v = e.target.value.replace(/\D/g, "");
                      if (v.length >= 2) v = v.slice(0, 2) + "/" + v.slice(2);
                      setPayment((p) => ({ ...p, expiry: v }));
                    }}
                  />
                </div>
                <div className="form-group">
                  <label>CVV</label>
                  <input
                    required
                    placeholder="123"
                    maxLength={4}
                    type="password"
                    value={payment.cvv}
                    onChange={(e) =>
                      setPayment((p) => ({
                        ...p,
                        cvv: e.target.value.replace(/\D/g, ""),
                      }))
                    }
                  />
                </div>
              </div>
              <div className="form-row">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setStep(2)}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn-primary btn-full"
                  disabled={loading}
                >
                  {loading ? "Processing..." : `Pay $${totalPrice.toFixed(2)}`}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <div className="checkout-step-content success-step">
            <div className="success-icon">&#10003;</div>
            <h2>Order Placed!</h2>
            <p>
              Your order has been confirmed. You'll receive a confirmation email
              shortly.
            </p>
            <p className="order-id">
              Order ID: <strong>{orderId}</strong>
            </p>
            <button className="btn-primary" onClick={handleClose}>
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
