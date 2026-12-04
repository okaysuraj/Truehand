import React from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" aria-label="TrueHand home">
              <img
                src="/images/logo.svg"
                alt="TrueHand"
                width="185"
                height="35"
              />
            </Link>
            <p>
              Objects with a story.
              <br />
              Made by hands, chosen by heart.
            </p>
            <span className="footer-made">
              <Icon name="leaf" size={16} /> A little more thoughtful, by
              nature.
            </span>
          </div>
          <div>
            <h2>Discover</h2>
            <Link to="/products">The collection</Link>
            <Link to="/categories">Shop by craft</Link>
            <Link to="/features/artisans">Meet the artisans</Link>
            <Link to="/features/authentic-craft">The art of handmade</Link>
          </div>
          <div>
            <h2>Here to help</h2>
            <Link to="/help">Help & support</Link>
            <Link to="/faq">Common questions</Link>
            <Link to="/orders">Your orders</Link>
            <Link to="/features/privacy">Privacy policy</Link>
          </div>
          <div className="footer-invitation">
            <h2>Made something special?</h2>
            <p>
              There’s a place for your craft here. Share your work with people
              who appreciate it.
            </p>
            <Link to="/seller/signup" className="text-link">
              Become an artisan <Icon name="arrow" size={18} />
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} TrueHand. All rights reserved.
          </span>
          <div>
            <Link to="/features/terms">Terms of use</Link>
            <Link to="/features">Explore TrueHand</Link>
            <span>India · INR ₹</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
