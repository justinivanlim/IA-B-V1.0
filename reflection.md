# Reflection

1. Anyone can open DevTools and read the Supabase publishable key from `config.js`, because it ships to the browser. Since a client key cannot stay secret, Row Level Security enforces access rules inside the database on every request. In `db/schema.sql`, I turned on RLS for `products`, `orders`, and `order_items`, and only added a `SELECT` policy and grant for `anon` on `products`. Even if someone copies the key, they cannot query customer rows from `orders` or `order_items`.

2. `CatalogViewModel.js` computes `isSoldOut` with `computeSoldOutFlag(stock)` (`Number(stock) <= 0`). Because that value depends only on `stock`, saving it as a separate column in `products` would duplicate data and go out of sync whenever inventory changes. Computing it in the ViewModel leaves `stock` as the single source of truth in PostgreSQL and keeps that check out of `Catalog.js`.

3. The HTTP request itself worked: PostgREST queried Supabase and sent back a valid JSON array with zero items (`[]`). Because nothing broke on the server or network, `CatalogView` handles `200 []` as the Empty state and shows the search terms back to the user. The Error state and Retry button only appear when a request fails (`!res.ok`) or loses connection.

4. The Error state with a working Retry button gave the most trouble across `useCatalogViewModel`, `useFeaturedViewModel`, and `useProductDetailViewModel`. Navigating away mid-fetch threw `AbortError` until stale requests were cancelled with `AbortController` and filtered out aborted calls, then wired Retry to increment a `reloadTick` counter so `useEffect` would re-run. Tracking request cancellation and explicit status states mattered more than expected when three screens fetch on their own.

5. Each MVVM layer lives in its own file:
- Model (`CatalogModel.js`): builds PostgREST paths in `buildProductsPath` and runs every Supabase `fetch` (`fetchProducts`, `fetchFeaturedProducts`, `fetchProductById`).
- ViewModel (`CatalogViewModel.js`): holds the React hooks for screen state, search and category filters, retry actions, and `isSoldOut`.
- View (`Catalog.js`): renders Home, Catalog, Detail, `StateFeedback`, and hash routing (`#/`, `#/catalog`, `#/product/:id`) without calling `fetch`.

6. Our group's GC2 build tracked stock per size and supported Cart, Checkout, and Confirmation with transactional stock updates through `POST /api/orders`. This solo build only stores one flat `stock` number per product and stays read-only, so the Detail shortlist button only lasts for the current browser session.