import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartProvider";
import { useAuth } from "../context/AuthProvider";
import api from "../services/api";
import { formatValue } from "../../../shared/feature-contract";
import Icon from "./Icon";
export default function CartContents() {
  const { cartItems, updateQuantity, removeFromCart, getTotal, error } =
    useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function save(item) {
    if (!user) {
      navigate("/login");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      await api.post(`/account/lists/saved/${item.productId ?? item.id}`);
      const removed = await removeFromCart(item.id);
      setNotice(
        removed === false
          ? "Saved for later. The cart item could not be removed; please retry."
          : "Saved for later.",
      );
    } catch (failure) {
      setNotice(
        failure.response?.data?.error ||
          "Unable to save for later. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="pt-28 pb-20 px-6 max-w-5xl mx-auto space-y-6">
      <h1 className="text-4xl font-display-lg text-forest-green">Your cart</h1>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {!cartItems.length && (
        <div className="empty-state">
          <Icon name="bag" size={40} />
          <h2>Your bag is waiting for a story.</h2>
          <p>
            Fill it with thoughtful finds and everyday favourites, made by
            independent hands.
          </p>
          <Link className="button button-primary" to="/products">
            Explore the collection <Icon name="arrow" />
          </Link>
        </div>
      )}
      {cartItems.length > 0 && (
        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map((item) => (
              <article className="cart-item" key={item.id}>
                <div>
                  {item.imageUrl && (
                    <img
                      className="h-48 object-contain"
                      src={item.imageUrl}
                      alt={item.name}
                    />
                  )}
                </div>
                <div>
                  <h2>
                    <Link to={`/product/${item.productId ?? item.id}`}>
                      {item.name}
                    </Link>
                  </h2>
                  {item.sellerName && <p>{item.sellerName}</p>}
                  {item.variantId && (
                    <p>
                      {[item.size, item.color, item.variantSku || item.sku]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                  <p>{formatValue(item.price, "money")}</p>
                  <div className="cart-item-controls">
                    <label>
                      Quantity
                      <input
                        className="border p-2 ml-3"
                        type="number"
                        min="1"
                        max={Math.min(1000, item.stockQuantity ?? 1000)}
                        step="1"
                        value={item.quantity}
                        disabled={busy}
                        onChange={(event) =>
                          updateQuantity(item.id, Number(event.target.value))
                        }
                      />
                    </label>
                    <button
                      className="border p-3"
                      disabled={busy}
                      onClick={() => save(item)}
                    >
                      Save for later
                    </button>
                    <button
                      className="border p-3"
                      disabled={busy}
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
            <Link className="text-link" to="/products">
              Continue discovering <Icon name="arrow" size={17} />
            </Link>
          </div>
          <aside className="cart-summary">
            <h2>A little something special.</h2>
            <div>
              <span>Subtotal</span>
              <strong>{formatValue(getTotal(), "money")}</strong>
            </div>
            <p>
              Shipping, available offers, and the final total are confirmed at
              checkout.
            </p>
            <Link className="button button-primary" to="/checkout">
              Continue to checkout <Icon name="arrow" size={17} />
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
