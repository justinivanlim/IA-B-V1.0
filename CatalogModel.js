import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

const PRODUCT_COLUMNS =
  "id,sku,name,category,team,description,price,stock,featured,image_url";

async function querySupabase(path, signal) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
    signal,
  });
  if (!res.ok) {
    throw new Error(`Could not load products (${res.status})`);
  }
  return res.json();
}

export function fetchProducts({ query = "", category = "", signal } = {}) {
  const params = [`select=${PRODUCT_COLUMNS}`, "order=name.asc"];
  const trimmed = query.trim();

  if (trimmed) {
    params.push(`name=ilike.*${encodeURIComponent(trimmed)}*`);
  }
  if (category) {
    params.push(`category=eq.${encodeURIComponent(category)}`);
  }

  return querySupabase(`products?${params.join("&")}`, signal);
}

export function fetchFeaturedProducts({ signal } = {}) {
  return querySupabase(
    `products?select=${PRODUCT_COLUMNS}&featured=eq.true&order=id.asc`,
    signal
  );
}

export async function fetchProductById(id, { signal } = {}) {
  if (!/^\d+$/.test(String(id))) {
    return [];
  }
  return querySupabase(
    `products?select=*&id=eq.${encodeURIComponent(id)}`,
    signal
  );
}

export function buildProductsPath({ query = "", category = "" } = {}) {
  const params = [`select=${PRODUCT_COLUMNS}`, "order=name.asc"];
  const cleanedQuery = String(query ?? "").trim().replace(/[*%]/g, "");
  const cleanedCategory = String(category ?? "").trim().toLowerCase();

  if (cleanedQuery) {
    params.push(`name=ilike.*${encodeURIComponent(cleanedQuery)}*`);
  }
  if (cleanedCategory) {
    params.push(`category=eq.${encodeURIComponent(cleanedCategory)}`);
  }

  return `products?${params.join("&")}`;
}