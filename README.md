# 100-Yard Apparel (IA-B-V1.0)

## What this app is

A three-screen storefront (Home, Catalog, and Detail) built with React 18 loaded from a CDN and Babel in the browser, with no `npm` or build step. It reads live product rows from Supabase and splits the code into three MVVM files: `CatalogModel.js` (Supabase REST calls), `CatalogViewModel.js` (React hooks and the single computed field `isSoldOut`), and `Catalog.js` (views for Home, Catalog, Detail, and hash routing). Every screen that fetches data renders Loading, Empty, Error (with a working Retry button), and Ready states, and the layout holds at 375px phone width.

## Business

100-Yard Apparel is our group's NFL streetwear and game-day merchandise shop for Filipino fans, selling team jerseys, hoodies, and tees priced in Philippine pesos.

## How to run it

1. Create a free Supabase project, open the SQL Editor, and run `db/schema.sql` followed by `db/seed.sql`.
2. Copy `config.example.js` to `config.js` and paste your Supabase Project URL and publishable (`sb_publishable_` or anon) key. `config.js` is listed in `.gitignore`. Never put a secret (`sb_secret_` or `service_role`) key in the browser or repository.
3. Serve the repository folder over HTTP (opening `index.html` directly via `file://` leaves a blank page because Babel cannot load local modules):

```bash
python3 -m http.server 3000
```

4. Open `http://localhost:3000` in your browser.

## Database tables

- `products` holds 10 seeded items across `jerseys`, `hoodies`, and `tees`, including one sold-out item (`Midnight Alternate Jersey`, stock `0`) and two low-stock items (`Retro Game Day Jersey`, stock `2`; `Cold Front Fleece Hoodie`, stock `3`). Row Level Security is enabled with a `select` policy and `grant select` for `anon`.
- `orders` and `order_items` exist with Row Level Security enabled and no `anon` read policy. Both stay empty until the next stage.

## Known limitations

- Read-only catalog for this stage: cart, checkout, order submission, and per-size stock tracking are not included. The Detail screen's shortlist toggle stays in memory for the current session only.
- Product visuals use inline SVG garment illustrations (`image_url` is `null`), and the page loads React, Babel, and fonts from public CDNs, so local runs require internet access.
- Free Supabase projects pause after about a week of inactivity. Pasting `db/schema.sql` then `db/seed.sql` into a blank project rebuilds the tables, policies, and rows.
