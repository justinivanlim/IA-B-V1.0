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

function useAsyncQuery(loader, deps, { delayMs = 0, fallbackError } = {}) {
  const [rows, setRows] = React.useState([]);
  const [status, setStatus] = React.useState("loading");
  const [error, setError] = React.useState(null);
  const [reloadTick, setReloadTick] = React.useState(0);

  React.useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    setError(null);

    const run = async () => {
      try {
        const result = await loader(controller.signal);
        const mapped = result.map(attachComputedField);
        setRows(mapped);
        setStatus(mapped.length === 0 ? "empty" : "ready");
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || fallbackError);
        setStatus("error");
      }
    };

    const timer = delayMs ? setTimeout(run, delayMs) : null;
    if (!delayMs) run();

    return () => {
      if (timer) clearTimeout(timer);
      controller.abort();
    };
  }, [...deps, reloadTick]);

  const retry = React.useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  return { rows, status, error, retry };
}

export function useCatalogViewModel(initialCategory = "") {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState(initialCategory);

  React.useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const { rows: items, status, error, retry } = useAsyncQuery(
    (signal) => fetchProducts({ query, category, signal }),
    [query, category],
    {
      delayMs: query.trim() ? 180 : 0,
      fallbackError: "Could not load catalog.",
    }
  );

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
  const { rows: items, status, error, retry } = useAsyncQuery(
    (signal) => fetchFeaturedProducts({ signal }),
    [],
    { fallbackError: "Could not load featured gear." }
  );

  return { items, status, error, retry };
}

export function useProductDetailViewModel(productId) {
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    setSaved(false);
  }, [productId]);

  const { rows, status, error, retry } = useAsyncQuery(
    (signal) => fetchProductById(productId, { signal }),
    [productId],
    { fallbackError: "Could not load product." }
  );

  const item = status === "ready" ? rows[0] || null : null;

  const toggleSaved = React.useCallback(() => {
    if (!item || item.isSoldOut) return;
    setSaved((prev) => !prev);
  }, [item]);

  return { item, status, error, saved, toggleSaved, retry };
}
