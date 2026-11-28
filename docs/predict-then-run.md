# Predict, Then Run

- **Function:** `buildProductsPath({ query, category })`
- **File:** `CatalogModel.js`
- **MVVM Layer:** Model
- **Date Tested:** `2026-11-28`

## What This Function Does

`buildProductsPath({ query = "", category = "" } = {})` is a pure helper in `CatalogModel.js` that builds the relative Supabase PostgREST request path for the `products` table. It always starts with the fixed `select` column list `(id,sku,name,category,team,description,price,stock,featured,image_url)` and alphabetical sorting `(order=name.asc)`. Before adding filter parameters, it trims query and strips `*` and `%` wildcard characters, and trims and lowercases category. If either cleaned value is empty, that filter is omitted.

When called with no filters `(buildProductsPath({}))`, it returns the default unfiltered path:

```text
products?select=id,sku,name,category,team,description,price,stock,featured,image_url&order=name.asc
```

## How I Ran It

From the project folder over a local server (`http://localhost:3000`), using Chrome DevTools Console

## Case 1: Default Query (No Filters)

**Input:**

```js
buildProductsPath({})
```

**Predicted Output (written before running):**

```text
products?select=id,sku,name,category,team,description,price,stock,featured,image_url&order=name.asc
```

**Actual Output (pasted after running):**

```text
products?select=id,sku,name,category,team,description,price,stock,featured,image_url&order=name.asc
```

**Status: Matched as predicted.**

**Explanation:**
The default returned output remains the same if there are no query and category filters specified.

## Case 2: Whitespace, Wildcard, and Uppercase Category

**Input:**

```js
buildProductsPath({ query: "  Chiefs*  ", category: "JERSEYS" })
```

**Predicted Output (written before running):**

```text
products?select=id,sku,name,category,team,description,price,stock,featured,image_url&order=name.asc&name=ilike.Chiefs&category=eq.jerseys
```

**Actual Output (pasted after running):**

```text
products?select=id,sku,name,category,team,description,price,stock,featured,image_url&order=name.asc&name=ilike.*Chiefs*&category=eq.jerseys
```

**Status: Mismatch between predicted and actual output.**

**Explanation:**
I made a small misjudgement, the function does correctly strip the asterisk in the query initially. But afterwards, it also encases the remaining cleaned query with leading and trailing asterisks. So the query starts as <code>&nbsp;&nbsp;Chiefs*&nbsp;&nbsp;</code>, is cleaned into `Chiefs`, then becomes encased into `*Chiefs*`. I missed the last step entirely.


## Case 3: Wildcard-Only Query With Category

**Input:**

```js
buildProductsPath({ query: "%%%", category: "hoodies" })
```

**Predicted Output (written before running):**

```text
products?select=id,sku,name,category,team,description,price,stock,featured,image_url&order=name.asc&category=eq.hoodies
```

**Actual Output (pasted after running):**

```text
products?select=id,sku,name,category,team,description,price,stock,featured,image_url&order=name.asc&category=eq.hoodies
```

**Status: Matched as predicted.**

**Explanation:**
The cleaning process handled the inputs properly. Special characters were removed, leading to an empty query. Category filter passed the checks so it went through successfully.



## What I Learned

The function effectively cleans product queries and category filters. It can cover edge cases such as empty categories, special characters in queries, and uppercase category filters. For non-empty cleaned queries, they are also encased in leading and trailing asterisks.