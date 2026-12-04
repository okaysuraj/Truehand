import React from "react";
import { Link } from "react-router-dom";
import {
  substitute,
  formatValue,
  canAct,
  valueAt,
} from "../../../../shared/feature-contract";
import Icon from "../Icon";
// Display a record and the actions permitted by its feature and account role.
export default function FeatureRecord({
  row,
  definition,
  busy,
  setBusy,
  navigate,
  addToCart,
  setNotice,
  setError,
  user,
  setActionEditor,
  requestKey,
  mutate,
}) {
  if (definition.kind === "categories") {
    const image = /pottery|ceramic/i.test(row.name)
      ? "/images/craft-hero.webp"
      : /textile|weav|fabric/i.test(row.name)
        ? "/images/craft-textiles.jpg"
        : /home|decor/i.test(row.name)
          ? "/images/craft-home.jpg"
          : null;
    return (
      <article className="category-card">
        <Link to={`/products?category=${encodeURIComponent(row.name)}`}>
          <div className="category-card-image">
            {image ? (
              <img src={image} alt="" loading="lazy" />
            ) : (
              <Icon name="hand" size={44} />
            )}
            <span className="collection-arrow">
              <Icon name="arrow" />
            </span>
          </div>
          <div className="category-card-body">
            <h2>{row.name}</h2>
            {row.description && <p>{row.description}</p>}
            <span className="text-link">Explore the craft</span>
          </div>
        </Link>
      </article>
    );
  }
  if (definition.endpoint?.startsWith("/community/content/")) {
    return (
      <article className="editorial-content">
        <h2>{row.title}</h2>
        <div className="whitespace-pre-wrap">{row.body}</div>
        <p className="content-meta">
          {row.version && <span>Version {row.version}</span>}
          {row.updatedAt && (
            <span>Updated {formatValue(row.updatedAt, "date")}</span>
          )}
        </p>
      </article>
    );
  }
  if (definition.endpoint === "/community/artisans") {
    const name =
      row.businessName ||
      [row.firstName, row.lastName].filter(Boolean).join(" ") ||
      "Independent artisan";
    return (
      <article className="artisan-card">
        <div className="artisan-avatar">
          {name.charAt(0)}
          {(row.profileImageUrl || row.bannerImageUrl) && (
            <img
              src={row.profileImageUrl || row.bannerImageUrl}
              alt=""
              loading="lazy"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
          )}
        </div>
        <div>
          <p className="eyebrow">Meet the maker</p>
          <h2>
            <Link to={`/artisan/${row.id}`}>{name}</Link>
          </h2>
          <p>
            {row.bio ||
              row.shopDescription ||
              "Discover the person and the thoughtful work behind the pieces."}
          </p>
          <Link className="text-link" to={`/artisan/${row.id}`}>
            Visit their studio <Icon name="arrow" size={16} />
          </Link>
        </div>
      </article>
    );
  }
  async function addProduct() {
    setBusy(true);
    try {
      if (row.variants?.length) {
        navigate(`/product/${row.id}`);
        return;
      }
      const result = await addToCart(row);
      if (result !== false) setNotice("Added to your bag.");
    } catch (failure) {
      setError(failure.message || "Unable to add to cart.");
    } finally {
      setBusy(false);
    }
  }
  if (definition.kind === "products") {
    const unavailable =
      row.stockQuantity <= 0 ||
      row.acceptingOrders === false ||
      row.isAvailable === false;
    return (
      <article className="product-card">
        <Link
          className="product-card-image"
          to={`/product/${row.id}`}
          aria-label={`View ${row.name}`}
        >
          <Icon name="package" size={48} />
          {row.imageUrl && (
            <img
              src={row.imageUrl}
              alt={row.name}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
          )}
        </Link>
        <div className="product-card-body">
          <p className="product-card-category">
            {row.category || "Handcrafted"}
          </p>
          <h2>
            <Link to={`/product/${row.id}`}>{row.name}</Link>
          </h2>
          <p className="product-card-price">
            {formatValue(row.price, "money")}
          </p>
          <div className="product-card-meta">
            {row.averageRating > 0 && (
              <span>
                ★ {Number(row.averageRating).toFixed(1)}
                {row.reviewCount > 0 ? ` (${row.reviewCount})` : ""}
              </span>
            )}
            <span>
              {unavailable ? "Currently unavailable" : "Made with care"}
            </span>
            {row.saleEndsAt && (
              <span>Offer ends {formatValue(row.saleEndsAt, "date")}</span>
            )}
          </div>
          <div className="product-card-actions">
            <button disabled={busy || unavailable} onClick={addProduct}>
              {busy
                ? "Please wait…"
                : unavailable
                  ? "Unavailable"
                  : row.variants?.length
                    ? "Choose options"
                    : "Add to bag"}
            </button>
            <Link to={`/product/${row.id}`}>
              Discover <span aria-hidden="true">↗</span>
            </Link>
          </div>
          {user?.id === row.sellerId && row.hasVariants && (
            <Link
              className="text-link"
              to={`/features/variants?productId=${row.id}`}
            >
              Manage SKU stock
            </Link>
          )}
          {definition.detail && (
            <Link
              className="text-link"
              to={substitute(definition.detail.web, row)}
            >
              View details
            </Link>
          )}
          {definition.actions?.some((action) => canAct(action, row, user)) && (
            <div className="flex gap-3 flex-wrap">
              {definition.actions
                .filter((action) => canAct(action, row, user))
                .map((action) => (
                  <button
                    key={action.label}
                    disabled={busy}
                    onClick={() =>
                      action.fields
                        ? setActionEditor({ action, row, owner: requestKey })
                        : mutate(action, {}, undefined, row)
                    }
                  >
                    {action.label}
                  </button>
                ))}
            </div>
          )}
        </div>
      </article>
    );
  }
  return (
    <article className="feature-record space-y-5">
      <dl className="space-y-2">
        {definition.columns.map((column) => (
          <div key={column.key}>
            {column.format === "link" ? (
              <a
                className="underline"
                href={row[column.key]}
                target="_blank"
                rel="noreferrer"
              >
                Open document
              </a>
            ) : column.format === "image" ? (
              row[column.key] && (
                <img
                  loading="lazy"
                  className="max-h-72 object-contain"
                  src={row[column.key]}
                  alt={definition.title}
                />
              )
            ) : (
              <>
                <dt className="text-sm text-on-surface-variant">
                  {column.label}
                </dt>
                <dd className="whitespace-pre-wrap">
                  {formatValue(valueAt(row, column.key), column.format)}
                </dd>
              </>
            )}
          </div>
        ))}
      </dl>
      {user?.id === row.sellerId && row.hasVariants && (
        <Link
          className="block underline"
          to={`/features/variants?productId=${row.id}`}
        >
          Manage SKU stock
        </Link>
      )}
      {definition.kind === "locations" &&
        row.latitude != null &&
        row.longitude != null && (
          <a
            className="block underline"
            target="_blank"
            rel="noreferrer"
            href={`https://www.openstreetmap.org/?mlat=${encodeURIComponent(row.latitude)}&mlon=${encodeURIComponent(row.longitude)}#map=16/${encodeURIComponent(row.latitude)}/${encodeURIComponent(row.longitude)}`}
          >
            Open reported location
          </a>
        )}
      {definition.detail && (
        <Link
          className="block underline"
          to={substitute(definition.detail.web, row)}
        >
          View details
        </Link>
      )}
      <div className="flex gap-3 flex-wrap">
        {definition.actions
          ?.filter((action) => canAct(action, row, user))
          .map((action) => (
            <button
              className="border px-4 py-2"
              key={action.label}
              disabled={busy}
              onClick={() =>
                action.fields
                  ? setActionEditor({
                      action,
                      row,
                      owner: requestKey,
                    })
                  : mutate(action, {}, undefined, row)
              }
            >
              {action.label}
            </button>
          ))}
      </div>
    </article>
  );
}
