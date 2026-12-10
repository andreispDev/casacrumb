import { supabase, isDemoMode, unwrap, localTable, slugify } from "../db";
import { SEED_PRODUCTS } from "../seed";
import { LOW_STOCK_LEVEL, notifyLocal } from "./notifications";

const local = localTable("products", SEED_PRODUCTS);

const sortProducts = (rows) =>
  [...rows].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.name.localeCompare(b.name),
  );

/** The bundled photos moved from PNG to WebP; fix rows saved before that. */
export const productImage = (url) => (url || "").replace(/^\/products\/([\w-]+)\.png$/, "/products/$1.webp");
const withImage = (p) => (p ? { ...p, image_url: productImage(p.image_url) } : p);

export async function listProducts({ includeInactive = false } = {}) {
  if (isDemoMode) {
    const rows = local.all();
    return sortProducts(includeInactive ? rows : rows.filter((p) => p.is_active)).map(withImage);
  }
  let q = supabase.from("products").select("*").order("sort_order").order("name");
  if (!includeInactive) q = q.eq("is_active", true);
  return unwrap(await q).map(withImage);
}

export async function getProduct(idOrSlug) {
  if (isDemoMode) {
    return withImage(local.find((p) => p.id === idOrSlug || p.slug === idOrSlug));
  }
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq(isUuid(idOrSlug) ? "id" : "slug", idOrSlug)
    .maybeSingle();
  if (error) throw error;
  return withImage(data);
}

function normalize(input) {
  return {
    name: input.name?.trim(),
    slug: input.slug?.trim() || slugify(input.name || ""),
    description: input.description ?? "",
    price: Number(input.price) || 0,
    compare_at_price:
      input.compare_at_price === "" || input.compare_at_price == null
        ? null
        : Number(input.compare_at_price),
    category: input.category || "Classic",
    tag: input.tag ?? "",
    image_url: input.image_url ?? "",
    stock: Number.isFinite(Number(input.stock)) ? Number(input.stock) : 0,
    is_active: input.is_active ?? true,
    is_featured: input.is_featured ?? false,
    sort_order: Number(input.sort_order) || 0,
  };
}

export async function createProduct(input) {
  const row = normalize(input);
  if (isDemoMode) return local.insert(row);
  return unwrap(await supabase.from("products").insert(row).select().single());
}

export async function updateProduct(id, input) {
  const row = normalize(input);
  if (isDemoMode) return local.update(id, row);
  return unwrap(
    await supabase.from("products").update(row).eq("id", id).select().single(),
  );
}

export async function deleteProduct(id) {
  if (isDemoMode) return local.remove(id);
  unwrap(await supabase.from("products").delete().eq("id", id));
}

/** Decrease stock after an order (best effort; never goes below zero). */
export async function decrementStock(items) {
  for (const item of items) {
    const product = await getProduct(item.product_id);
    if (!product) continue;
    const stock = Math.max(0, (product.stock ?? 0) - item.quantity);
    if (isDemoMode) {
      local.update(product.id, { stock });
      if (stock <= LOW_STOCK_LEVEL && product.stock > LOW_STOCK_LEVEL) {
        notifyLocal({
          type: "low_stock",
          title: `${product.name} is running low`,
          body: `Only ${stock} left in stock.`,
          link: `/admin/products/${product.id}`,
        });
      }
    }
    else await supabase.from("products").update({ stock }).eq("id", product.id);
  }
}

function isUuid(v) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}
