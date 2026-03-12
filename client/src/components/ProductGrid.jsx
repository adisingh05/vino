import { useState, useEffect } from "react";
import { api } from "../api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "wine", label: "Wines" },
  { value: "beer", label: "Beers" },
  { value: "spirits", label: "Spirits" },
];

const SORT_OPTIONS = [
  { value: "", label: "Default" },
  { value: "price-asc", label: "Price: Low → High" },
  { value: "price-desc", label: "Price: High → Low" },
  { value: "name", label: "Brand A-Z" },
];

function ProductCard({ product, onAdd, toast }) {
  const [expanded, setExpanded] = useState(false);
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  const categoryGradient = {
    wine: "linear-gradient(135deg, #3d0c11 0%, #1a0508 100%)",
    beer: "linear-gradient(135deg, #3d2e0c 0%, #1a1408 100%)",
    spirits: "linear-gradient(135deg, #0c1a3d 0%, #080d1a 100%)",
  };

  return (
    <article className={`wine-card ${expanded ? "expanded" : ""}`}>
      <div
        className="card-image-wrapper"
        style={{ background: categoryGradient[product.category] }}
      >
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          className="card-image"
          onError={(e) => {
            e.target.style.display = "none";
            e.target.parentElement.classList.add("img-fallback");
            e.target.parentElement.setAttribute(
              "data-label",
              product.brand.charAt(0),
            );
          }}
          loading="lazy"
        />
        <div className="price-tag">${product.price}</div>
        {isLowStock && <div className="stock-badge low">Low Stock</div>}
        {isOutOfStock && <div className="stock-badge out">Sold Out</div>}
      </div>
      <div className="card-content">
        <div className="card-header">
          <span className="drink-type">{product.type}</span>
          <h3>{product.brand}</h3>
          <h4 className="drink-name">{product.name}</h4>
        </div>
        <p className="description">{product.description}</p>

        <div className="details-grid">
          <div className="detail-item">
            <span className="detail-label">Texture</span>
            <span className="detail-value">{product.texture}</span>
          </div>
          {product.origin && (
            <div className="detail-item">
              <span className="detail-label">Origin</span>
              <span className="detail-value">{product.origin}</span>
            </div>
          )}
          {product.alcohol && (
            <div className="detail-item">
              <span className="detail-label">ABV</span>
              <span className="detail-value">{product.alcohol}</span>
            </div>
          )}
          {product.volume && (
            <div className="detail-item">
              <span className="detail-label">Volume</span>
              <span className="detail-value">{product.volume}</span>
            </div>
          )}
        </div>

        {expanded && (
          <div className="extra-details">
            {product.serving && (
              <div className="detail-item">
                <span className="detail-label">Serving</span>
                <span className="detail-value">{product.serving}</span>
              </div>
            )}
            {product.pairing && (
              <div className="detail-item">
                <span className="detail-label">Pairs with</span>
                <span className="detail-value">{product.pairing}</span>
              </div>
            )}
            {product.year && (
              <div className="detail-item">
                <span className="detail-label">Vintage</span>
                <span className="detail-value">{product.year}</span>
              </div>
            )}
          </div>
        )}

        <div className="tags">
          {product.taste?.map((t) => (
            <span className="tag" key={t}>
              {t}
            </span>
          ))}
        </div>

        <div className="card-actions">
          <button className="btn-expand" onClick={() => setExpanded(!expanded)}>
            {expanded ? "Less" : "Details"}
          </button>
          <button
            className="btn-add-cart"
            disabled={isOutOfStock}
            onClick={() => onAdd(product)}
          >
            {isOutOfStock ? "Sold Out" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function ProductGrid({ toast, onAuthOpen }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");
  const { addItem } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category !== "all") params.category = category;
    if (search) params.search = search;
    if (sort) params.sort = sort;

    api
      .getProducts(params)
      .then(setProducts)
      .catch(() => toast("Failed to load products", "error"))
      .finally(() => setLoading(false));
  }, [category, search, sort, toast]);

  const handleAdd = (product) => {
    if (!user) {
      onAuthOpen();
      toast("Please sign in to add items", "info");
      return;
    }
    addItem(product);
    toast(`${product.brand} added to cart`);
  };

  return (
    <main id="varieties" className="varieties-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">The Collection</h2>
          <p className="section-desc">
            Explore our curated selection of premium wines, spirits, and beers.
          </p>

          <div className="search-bar">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search by name, brand, or type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filters-row">
            <div className="filters">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  className={`filter-btn ${category === c.value ? "active" : ""}`}
                  onClick={() => setCategory(c.value)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <select
              className="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading-grid">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton-card" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p>No products found. Try a different search or filter.</p>
          </div>
        ) : (
          <div className="wine-grid">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAdd={handleAdd}
                toast={toast}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
