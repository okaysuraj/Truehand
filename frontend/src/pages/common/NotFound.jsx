import React from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";

export default function NotFound() {
  return (
    <main className="not-found site-container">
      <p className="eyebrow">A little off the beaten path · 404</p>
      <h1>
        This page is
        <br />
        still taking shape.
      </h1>
      <p>
        The page you’re looking for may have moved. There’s plenty more craft to
        discover.
      </p>
      <Link to="/products" className="button button-primary">
        Back to the collection <Icon name="arrow" />
      </Link>
    </main>
  );
}
