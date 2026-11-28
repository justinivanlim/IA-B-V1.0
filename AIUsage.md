# AI Usage

| Date | Tool | What I asked for | What I kept or changed | How I checked it |
| --- | --- | --- | --- | --- |
| Nov 28 | Antigravity | Generate `db/schema.sql`, `db/seed.sql`, and `config.example.js` using 100-Yard Apparel catalog data from GC2 | Kept the three tables, RLS policies, anon grant, and 10 products (including 1 sold-out and 2 low-stock rows) | Ran both SQL files in Supabase SQL Editor and confirmed 10 rows in Table Editor |
| Nov 28 | Antigravity | Build `index.html`, `CatalogModel.js`, `CatalogViewModel.js`, and `Catalog.js` (Home, List, Detail, 4 states, `isSoldOut` computed field) | Kept the 3-layer MVVM split and 375px layout | [Pending: inspect all files, test states in browser, and write one function by hand] |
