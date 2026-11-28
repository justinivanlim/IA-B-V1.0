import {
  CATEGORIES,
  useCatalogViewModel,
  useFeaturedViewModel,
  useProductDetailViewModel,
} from "./CatalogViewModel.js";

const CATEGORY_LABELS = {
  jerseys: "Team jerseys",
  hoodies: "Hoodies & fleece",
  tees: "Tees & tops",
};

function formatPeso(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function formatCategory(category) {
  return CATEGORY_LABELS[category] || category;
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseHashRoute(hash) {
  const cleaned = (hash || "").replace(/^#/, "") || "/";
  const [rawPath, rawSearch = ""] = cleaned.split("?");
  const detailMatch = rawPath.match(/^\/product\/([^/]+)$/);
  if (detailMatch) {
    return { screen: "detail", id: safeDecode(detailMatch[1]) };
  }
  if (rawPath === "/catalog") {
    const params = new URLSearchParams(rawSearch);
    const cat = params.get("category") || "";
    const valid = CATEGORIES.some((c) => c.value === cat) ? cat : "";
    return { screen: "catalog", category: valid };
  }
  return { screen: "home" };
}

function ProductArtwork({ category }) {
  if (category === "hoodies") {
    return (
      <svg
        className="product-art"
        viewBox="0 0 320 240"
        aria-hidden="true"
      >
        <rect width="320" height="240" fill="var(--surface-art)" />
        <path
          d="M122 58c0-18 17-30 38-30s38 12 38 30v14h-76V58z"
          fill="#1A352A"
        />
        <path
          d="M94 74l28-10h76l28 10 34 44-24 22-18-20v82H102v-82l-18 20-24-22 34-44z"
          fill="#115E3B"
        />
        <path d="M128 156h64l8 30h-80l8-30z" fill="#0B462C" />
        <line x1="150" y1="74" x2="150" y2="108" stroke="#E7EDE8" strokeWidth="3" strokeLinecap="round" />
        <line x1="170" y1="74" x2="170" y2="108" stroke="#E7EDE8" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (category === "tees") {
    return (
      <svg
        className="product-art"
        viewBox="0 0 320 240"
        aria-hidden="true"
      >
        <rect width="320" height="240" fill="var(--surface-art)" />
        <path
          d="M108 58l26-10c6 12 16 18 26 18s20-6 26-18l26 10 38 34-22 26-20-16v96H112v-96l-20 16-22-26 38-34z"
          fill="#1F2E28"
        />
        <rect x="132" y="106" width="56" height="8" rx="2" fill="#E7EDE8" />
        <rect x="142" y="122" width="36" height="6" rx="2" fill="#70B490" />
      </svg>
    );
  }

  return (
    <svg
      className="product-art"
      viewBox="0 0 320 240"
      aria-hidden="true"
    >
      <rect width="320" height="240" fill="var(--surface-art)" />
      <path
        d="M104 54l30-10c6 14 15 20 26 20s20-6 26-20l30 10 38 38-24 24-18-16v98H108v-98l-18 16-24-24 38-38z"
        fill="#10241C"
      />
      <path d="M84 74l24 22-8 9-24-22 8-9z" fill="#E7EDE8" />
      <path d="M236 74l-24 22 8 9 24-22-8-9z" fill="#E7EDE8" />
      <text
        x="160"
        y="142"
        textAnchor="middle"
        fill="#F6F7F4"
        fontFamily="Barlow Condensed, sans-serif"
        fontWeight="800"
        fontSize="44"
        letterSpacing="2"
      >
        100
      </text>
    </svg>
  );
}

function StateFeedback({
  status,
  error,
  onRetry,
  loadingText,
  emptyTitle,
  emptyDetail,
  emptyAction,
}) {
  if (status === "loading") {
    return (
      <div className="state-box" aria-busy="true">
        <progress aria-label={loadingText}></progress>
        <p>{loadingText}</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="state-box state-box-error" role="alert">
        <h3>Unable to load gear</h3>
        <p>{error}</p>
        <button type="button" className="btn-primary" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (status === "empty") {
    return (
      <div className="state-box" aria-live="polite">
        <h3>{emptyTitle}</h3>
        <p>{emptyDetail}</p>
        {emptyAction}
      </div>
    );
  }

  return null;
}

function ProductCard({ product }) {
  return (
    <article className="product-card">
      <ProductArtwork category={product.category} />
      <h3 className="card-title">
        <a className="card-link" href={`#/product/${product.id}`}>
          {product.name}
        </a>
      </h3>
      <div className="card-details">
        <p className="meta-line">
          {product.team || formatCategory(product.category)}
        </p>
        <p className="card-price">{formatPeso(product.price)}</p>
        <p className={product.isSoldOut ? "status-sold-out" : "status-available"}>
          {product.isSoldOut ? "Sold out" : `${product.stock} in stock`}
        </p>
      </div>
    </article>
  );
}

function HomeView() {
  const { items, status, error, retry } = useFeaturedViewModel();

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <h1>The NFL gear your city doesn't stock.</h1>
          <p className="hero-copy">
            Jerseys, hoodies, and tees sourced overseas and priced in pesos for
            Filipino fans.
          </p>
          <a className="btn-primary hero-cta" href="#/catalog">
            Browse catalog
          </a>
        </div>
      </section>

      <section className="container page-section">
        <div className="section-head">
          <h2>Shop by category</h2>
        </div>
        <ul className="category-tiles" role="list">
          <li>
            <a className="category-tile" href="#/catalog?category=jerseys">
              <span className="tile-name">Team jerseys</span>
              <span className="tile-note">Home, away, and alternate cuts</span>
            </a>
          </li>
          <li>
            <a className="category-tile" href="#/catalog?category=hoodies">
              <span className="tile-name">Hoodies &amp; fleece</span>
              <span className="tile-note">Sideline pullovers and zip layers</span>
            </a>
          </li>
          <li>
            <a className="category-tile" href="#/catalog?category=tees">
              <span className="tile-name">Tees &amp; tops</span>
              <span className="tile-note">Everyday cotton game-day graphics</span>
            </a>
          </li>
        </ul>
      </section>

      <section className="container page-section">
        <div className="section-head">
          <h2>Featured gear</h2>
          <a className="text-link" href="#/catalog">
            View all gear
          </a>
        </div>

        <StateFeedback
          status={status}
          error={error}
          onRetry={retry}
          loadingText="Loading featured gear..."
          emptyTitle="No featured items yet"
          emptyDetail="Browse the full catalog to see all available NFL apparel."
          emptyAction={
            <a className="btn-primary" href="#/catalog">
              Open catalog
            </a>
          }
        />

        {status === "ready" && (
          <ul className="product-grid" role="list">
            {items.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function CatalogView({ initialCategory }) {
  const {
    items,
    status,
    error,
    query,
    category,
    setQuery,
    setCategory,
    clearFilters,
    retry,
  } = useCatalogViewModel(initialCategory);

  const hasFilters = Boolean(query.trim() || category);

  function syncCategoryHash(nextCategory) {
    const nextHash = nextCategory
      ? `#/catalog?category=${encodeURIComponent(nextCategory)}`
      : "#/catalog";
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }

  function handleCategoryChange(nextCategory) {
    setCategory(nextCategory);
    syncCategoryHash(nextCategory);
  }

  function handleClearFilters() {
    clearFilters();
    syncCategoryHash("");
  }

  function buildEmptyDetail() {
    const parts = [];
    if (query.trim()) parts.push(`"${query.trim()}"`);
    if (category) parts.push(formatCategory(category));
    if (parts.length === 0) return "There are no products in the catalog yet.";
    return `No gear matched ${parts.join(" in ")}.`;
  }

  return (
    <section className="container page-section catalog-page">
      <div className="section-head">
        <h1>Catalog</h1>
      </div>

      <form
        className="filter-bar"
        role="search"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="search-field">
          <label htmlFor="catalog-search">Search by product name</label>
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try Jersey, Hoodie, or Tee"
            autoComplete="off"
          />
        </div>

        <fieldset className="category-segment">
          <legend className="visually-hidden">Filter by category</legend>
          {CATEGORIES.map((option) => (
            <label key={option.value || "all"} className="segment-option">
              <input
                type="radio"
                name="category"
                value={option.value}
                checked={category === option.value}
                onChange={() => handleCategoryChange(option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>
      </form>

      {status === "ready" && (
        <div className="results-bar">
          <p className="result-count" aria-live="polite">
            Showing {items.length} {items.length === 1 ? "item" : "items"}
            {query.trim() ? ` for "${query.trim()}"` : ""}
            {category ? ` in ${formatCategory(category)}` : ""}
          </p>
          {hasFilters && (
            <button type="button" className="text-button" onClick={handleClearFilters}>
              Clear filters
            </button>
          )}
        </div>
      )}

      <StateFeedback
        status={status}
        error={error}
        onRetry={retry}
        loadingText="Loading catalog from Supabase..."
        emptyTitle="No matching gear"
        emptyDetail={buildEmptyDetail()}
        emptyAction={
          hasFilters ? (
            <button
              type="button"
              className="btn-primary"
              onClick={handleClearFilters}
            >
              Clear filters
            </button>
          ) : null
        }
      />

      {status === "ready" && (
        <ul className="product-grid" role="list">
          {items.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DetailView({ productId }) {
  const { item, status, error, saved, toggleSaved, retry } =
    useProductDetailViewModel(productId);

  return (
    <section className="container page-section detail-page">
      <a className="back-link" href="#/catalog">
        Back to catalog
      </a>

      <StateFeedback
        status={status}
        error={error}
        onRetry={retry}
        loadingText="Loading item details..."
        emptyTitle="Product not found"
        emptyDetail={`No item with ID ${productId} exists in the catalog.`}
        emptyAction={
          <a className="btn-primary" href="#/catalog">
            Browse all gear
          </a>
        }
      />

      {status === "ready" && item && (
        <article className="detail-layout">
          <div className="detail-media">
            <ProductArtwork category={item.category} />
          </div>
          <div className="detail-info">
            <h1>{item.name}</h1>
            <p className="meta-line">
              {item.team ? `${item.team} / ` : ""}
              {formatCategory(item.category)} / {item.sku}
            </p>
            <p className="detail-price">{formatPeso(item.price)}</p>
            <p
              className={
                item.isSoldOut ? "status-sold-out" : "status-available"
              }
            >
              {item.isSoldOut ? "Sold out" : `${item.stock} units available`}
            </p>
            {item.description && (
              <p className="detail-description">{item.description}</p>
            )}
            <div className="detail-actions">
              <button
                type="button"
                className="btn-primary"
                disabled={item.isSoldOut}
                aria-pressed={item.isSoldOut ? undefined : saved}
                onClick={toggleSaved}
              >
                {item.isSoldOut
                  ? "Sold out"
                  : saved
                  ? "Saved to shortlist"
                  : "Save to shortlist"}
              </button>
              {saved && !item.isSoldOut && (
                <p className="action-note" aria-live="polite">
                  Saved in this session while checkout is built for the next stage.
                </p>
              )}
            </div>
          </div>
        </article>
      )}
    </section>
  );
}

function App() {
  const [route, setRoute] = React.useState(() =>
    parseHashRoute(window.location.hash)
  );

  React.useEffect(() => {
    function handleHashChange() {
      const next = parseHashRoute(window.location.hash);
      setRoute((prev) => {
        if (prev.screen !== next.screen || prev.id !== next.id) {
          window.scrollTo({ top: 0, behavior: "instant" });
        }
        return next;
      });
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  React.useEffect(() => {
    if (route.screen === "catalog") {
      document.title = "Catalog | 100-Yard Apparel";
    } else if (route.screen === "detail") {
      document.title = `Item ${route.id} | 100-Yard Apparel`;
    } else {
      document.title = "100-Yard Apparel";
    }
  }, [route]);

  const isHome = route.screen === "home";

  return (
    <div className="app-shell">
      <a className="skip-link visually-hidden" href="#main-content">
        Skip to main content
      </a>

      <header className={isHome ? "site-header site-header-hero" : "site-header"}>
        <div className="container header-inner">
          <a className="brand-mark" href="#/">
            100-Yard Apparel
          </a>
          <nav aria-label="Primary">
            <ul className="nav-list">
              <li>
                <a
                  href="#/"
                  aria-current={route.screen === "home" ? "page" : undefined}
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#/catalog"
                  aria-current={
                    route.screen === "catalog" ? "page" : undefined
                  }
                >
                  Catalog
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex="-1">
        {route.screen === "home" && <HomeView />}
        {route.screen === "catalog" && (
          <CatalogView initialCategory={route.category} />
        )}
        {route.screen === "detail" && <DetailView productId={route.id} />}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>100-Yard Apparel</p>
          <p>NFL gear priced in pesos for Filipino fans.</p>
        </div>
      </footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
