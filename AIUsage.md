# AI Usage

| Date | Tool | What I asked for | What I kept or changed | How I checked it |
| --- | --- | --- | --- | --- |
| Nov 28 | Antigravity (Gemini) | Generate `db/schema.sql`, `db/seed.sql`, and `config.example.js` using 100-Yard Apparel catalog data from GC2 | Kept the three tables, RLS policies, anon grant, and 10 products (including 1 sold-out and 2 low-stock rows) | Ran both SQL files in Supabase SQL Editor and confirmed 10 rows in Table Editor |
| Nov 28 | Antigravity (Gemini) | Build `index.html`, `CatalogModel.js`, `CatalogViewModel.js`, and `Catalog.js` (Home, List, Detail, 4 states, `isSoldOut` computed field) | Kept the 3-layer MVVM split and 375px layout; added `buildProductsPath` by hand in `CatalogModel.js` and wired `fetchProducts` to use it; added an inline SVG favicon | Read all files, tested Home, List, Detail, all 4 states, and 375px width in DevTools |
| Nov 28 | Antigravity (Gemini) | Draft `README.md` covering app overview, business, setup, tables, and known limitations under 600 words | Kept the five required sections within the word limit | Manually reviewed `README.md` and confirmed its accuracy to the project repo. Confirmed that it is under the 600-word limit. |
