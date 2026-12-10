import { supabase, isDemoMode, unwrap, localTable, slugify } from "../db";
import { productImage } from "./products";
import { SEED_POSTS } from "../seed";

const local = localTable("blog_posts", SEED_POSTS);

const byDate = (a, b) =>
  (b.published_at || b.created_at).localeCompare(a.published_at || a.created_at);

const withCover = (p) => (p ? { ...p, cover_url: productImage(p.cover_url) } : p);

export async function listPosts({ includeDrafts = false, limit } = {}) {
  if (isDemoMode) {
    const rows = local
      .all()
      .filter((p) => includeDrafts || p.status === "published")
      .sort(byDate);
    return (limit ? rows.slice(0, limit) : rows).map(withCover);
  }
  let q = supabase
    .from("blog_posts")
    .select("*")
    .order("published_at", { ascending: false, nullsFirst: true })
    .order("created_at", { ascending: false });
  if (!includeDrafts) q = q.eq("status", "published");
  if (limit) q = q.limit(limit);
  return unwrap(await q).map(withCover);
}

export async function getPost(idOrSlug) {
  if (isDemoMode) return withCover(local.find((p) => p.id === idOrSlug || p.slug === idOrSlug));
  const isUuid = /^[0-9a-f-]{36}$/i.test(idOrSlug);
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq(isUuid ? "id" : "slug", idOrSlug)
    .maybeSingle();
  if (error) throw error;
  return withCover(data);
}

function normalize(input, existing) {
  const status = input.status === "published" ? "published" : "draft";
  return {
    title: input.title.trim(),
    slug: input.slug?.trim() || slugify(input.title),
    excerpt: input.excerpt ?? "",
    content: input.content ?? "",
    cover_url: input.cover_url ?? "",
    author: input.author?.trim() || "Casa Crumb",
    tags: (input.tags || []).map((t) => t.trim()).filter(Boolean),
    status,
    published_at:
      status === "published" ? existing?.published_at || new Date().toISOString() : null,
  };
}

export async function savePost(input) {
  const existing = input.id ? await getPost(input.id) : null;
  const row = normalize(input, existing);
  if (isDemoMode) {
    return existing
      ? local.update(existing.id, { ...row, updated_at: new Date().toISOString() })
      : local.insert(row);
  }
  if (existing) {
    return unwrap(
      await supabase.from("blog_posts").update(row).eq("id", existing.id).select().single(),
    );
  }
  return unwrap(await supabase.from("blog_posts").insert(row).select().single());
}

export async function deletePost(id) {
  if (isDemoMode) return local.remove(id);
  unwrap(await supabase.from("blog_posts").delete().eq("id", id));
}

export const readingTime = (text = "") =>
  Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
