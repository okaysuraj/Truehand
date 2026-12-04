import React, { useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import definitions from "../../../shared/marketplace-features.json";
import { useAuth } from "../context/AuthProvider";
import MarketplaceFeature from "./MarketplaceFeature";
import Icon from "./Icon";
export function FeatureRoute() {
  const { feature } = useParams();
  return definitions[feature] ? (
    <MarketplaceFeature feature={feature} />
  ) : (
    <Navigate to="/404" replace />
  );
}
export default function FeatureDirectory() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const visible = Object.entries(definitions).filter(
    ([, definition]) =>
      (!definition.roles || definition.roles.includes(user?.role)) &&
      definition.title.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <main className="pt-28 pb-20 px-6 max-w-6xl mx-auto space-y-6">
      <p className="eyebrow">Find your way around</p>
      <h1 className="text-4xl font-display-lg text-forest-green">
        Explore TrueHand
      </h1>
      <p className="text-sm text-on-surface-variant">
        From discovering handmade favourites to managing your account,
        everything is right here.
      </p>
      <label className="catalog-search">
        <Icon name="search" />
        <span className="sr-only">Find a page</span>
        <input
          type="search"
          placeholder="Find a page…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map(([feature, definition]) => (
          <Link
            className="feature-directory-card"
            key={feature}
            to={"/features/" + feature}
          >
            {definition.title}
            <Icon name="arrow" size={17} />
          </Link>
        ))}
      </div>
      {!visible.length && (
        <p className="empty-state">
          No pages match your search. Try another word.
        </p>
      )}
    </main>
  );
}
