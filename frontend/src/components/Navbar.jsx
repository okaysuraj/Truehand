import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import { useCart } from "../context/CartProvider";
import Icon from "./Icon";

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [panel, setPanel] = useState(null);
  const header = useRef(null);
  const toggle = useRef(null);
  const cartCount = (cartItems || []).reduce(
    (total, item) => total + (item.quantity || 1),
    0,
  );
  const accountPath =
    user?.role === "SELLER"
      ? "/seller/dashboard"
      : user?.role === "ADMIN"
        ? "/admin/dashboard"
        : ["DELIVERY", "DELIVERY_BOY"].includes(user?.role)
          ? "/delivery/dashboard"
          : "/profile";
  useEffect(() => {
    setPanel(null);
  }, [location.pathname, location.search]);
  useEffect(() => {
    if (!panel) return;
    function dismiss(event) {
      if (event.type === "keydown" && event.key === "Escape") {
        setPanel(null);
        toggle.current?.focus();
      }
      if (
        event.type === "pointerdown" &&
        !header.current?.contains(event.target)
      )
        setPanel(null);
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [panel]);
  function open(next, event) {
    toggle.current = event.currentTarget;
    setPanel(panel === next ? null : next);
  }
  const links = [
    ["/products", "The collection"],
    ["/categories", "Shop by craft"],
    ["/features/artisans", "Our artisans"],
  ];
  return (
    <header className="site-header" ref={header}>
      <div className="announcement">
        Thoughtfully made. Beautifully human.{" "}
        <span>A marketplace for the handmade.</span>
      </div>
      <nav className="site-container main-nav" aria-label="Main navigation">
        <Link to="/" className="brand" aria-label="TrueHand home">
          <img src="/images/logo.svg" alt="TrueHand" width="170" height="32" />
        </Link>
        <div className="desktop-nav">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </div>
        <div className="nav-actions">
          <button
            className="icon-button"
            aria-label="Search products"
            aria-expanded={panel === "search"}
            aria-controls="nav-search"
            onClick={(e) => open("search", e)}
          >
            <Icon name="search" />
          </button>
          <Link
            to="/cart"
            className="icon-button cart-link"
            aria-label={`Shopping bag, ${cartCount} items`}
          >
            <Icon name="bag" />
            {cartCount > 0 && (
              <span className="cart-count">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>
          {isAuthenticated ? (
            <div className="account-menu">
              <button
                className="icon-button"
                aria-label="Account menu"
                aria-expanded={panel === "account"}
                onClick={(e) => open("account", e)}
              >
                <Icon name="user" />
              </button>
              {panel === "account" && (
                <div className="nav-dropdown">
                  <Link to={accountPath}>Your dashboard</Link>
                  <Link to="/orders">Your orders</Link>
                  <Link to="/wishlist">Your wishlist</Link>
                  <button
                    onClick={() => {
                      logout();
                      setPanel(null);
                    }}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link className="sign-in-link" to="/login">
              Sign in <Icon name="user" size={17} />
            </Link>
          )}
          <button
            className="icon-button mobile-menu-toggle"
            aria-label={
              panel === "menu" ? "Close navigation" : "Open navigation"
            }
            aria-expanded={panel === "menu"}
            aria-controls="mobile-nav"
            onClick={(e) => open("menu", e)}
          >
            <Icon name={panel === "menu" ? "close" : "menu"} />
          </button>
        </div>
      </nav>
      {panel === "search" && (
        <form
          id="nav-search"
          className="nav-search site-container"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            if (search.trim()) {
              navigate(`/products?search=${encodeURIComponent(search.trim())}`);
              setPanel(null);
            }
          }}
        >
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search the collection"
            placeholder="Find something made for you…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          <button type="submit" className="button button-primary">
            Search
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Close search"
            onClick={() => {
              setPanel(null);
              toggle.current?.focus();
            }}
          >
            <Icon name="close" />
          </button>
        </form>
      )}
      {panel === "menu" && (
        <nav
          id="mobile-nav"
          className="mobile-nav site-container"
          aria-label="Mobile navigation"
        >
          {links.map(([to, label]) => (
            <NavLink key={to} to={to}>
              {label}
              <Icon name="arrow" size={18} />
            </NavLink>
          ))}
          <Link to="/wishlist">
            Your wishlist
            <Icon name="heart" size={18} />
          </Link>
          <Link to={isAuthenticated ? accountPath : "/login"}>
            {isAuthenticated ? "Your account" : "Sign in"}
            <Icon name="user" size={18} />
          </Link>
        </nav>
      )}
    </header>
  );
}
