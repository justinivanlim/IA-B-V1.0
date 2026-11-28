import {
  fetchProducts,
  fetchFeaturedProducts,
  fetchProductById,
} from "./CatalogModel.js";

export const CATEGORIES = [
  { value: "", label: "All gear" },
  { value: "jerseys", label: "Jerseys" },
  { value: "hoodies", label: "Hoodies" },
  { value: "tees", label: "Tees" },
];

// Single computed field for the app: derived here in the ViewModel, not in SQL or JSX.
export function computeSoldOutFlag(stock) {
  return Number(stock) <= 0;
}

function attachComputedField(product) {
  return {
    ...product,
    isSoldOut: computeSoldOutFlag(product.stock),
  };
}

export function useCatalogViewModel(initialCategory = "") {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState(initialCategory);
  const [items, setItems] = React.useState([]);
  const [status, setStatus] = React.useState("loading");
  const [error, setError] = React.useState(null);
  const [reloadTick, setReloadTick] = React.useState(0);

  React.useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  React.useEffect(() => {
    const controller = new AbortController();
    const delayMs = query.trim() ? 180 : 0;

    setStatus("loading");
    setError(null);

    const timer = setTimeout(async () => {
      try {
        const rows = await fetchProducts({
          query,
          category,
          signal: controller.signal,
        });
        const mapped = rows.map(attachComputedField);
        setItems(mapped);
        setStatus(mapped.length === 0 ? "empty" : "ready");
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Could not load catalog.");
        setStatus("error");
      }
    }, delayMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, category, reloadTick]);

  const retry = React.useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  const clearFilters = React.useCallback(() => {
    setQuery("");
    setCategory("");
  }, []);

  return {
    items,
    status,
    error,
    query,
    category,
    setQuery,
    setCategory,
    clearFilters,
    retry,
  };
}

export function useFeaturedViewModel() {
  const [items, setItems] = React.useState([]);
  const [status, setStatus] = React.useState("loading");
  const [error, setError] = React.useState(null);
  const [reloadTick, setReloadTick] = React.useState(0);

  React.useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    setError(null);

    (async () => {
      try {
        const rows = await fetchFeaturedProducts({ signal: controller.signal });
        const mapped = rows.map(attachComputedField);
        setItems(mapped);
        setStatus(mapped.length === 0 ? "empty" : "ready");
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Could not load featured gear.");
        setStatus("error");
      }
    })();

    return () => controller.abort();
  }, [reloadTick]);

  const retry = React.useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  return { items, status, error, retry };
}

export function useProductDetailViewModel(productId) {
  const [item, setItem] = React.useState(null);
  const [status, setStatus] = React.useState("loading");
  const [error, setError] = React.useState(null);
  const [saved, setSaved] = React.useState(false);
  const [reloadTick, setReloadTick] = React.useState(0);

  React.useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    setError(null);
    setItem(null);
    setSaved(false);

    (async () => {
      try {
        const rows = await fetchProductById(productId, {
          signal: controller.signal,
        });
        if (rows.length === 0) {
          setStatus("empty");
          return;
        }
        setItem(attachComputedField(rows[0]));
        setStatus("ready");
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Could not load product.");
        setStatus("error");
      }
    })();

    return () => controller.abort();
  }, [productId, reloadTick]);

  const retry = React.useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  const toggleSaved = React.useCallback(() => {
    if (!item || item.isSoldOut) return;
    setSaved((prev) => !prev);
  }, [item]);

  return { item, status, error, saved, toggleSaved, retry };
}
