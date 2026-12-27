import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { isValidSlug, toSlug } from "@/lib/slug";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { data, error } = await sb
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const rows = (data ?? []) as Record<string, unknown>[];
  const hasParentColumn =
    rows.length === 0 || Object.prototype.hasOwnProperty.call(rows[0], "parent_slug");

  return Response.json({
    categories: rows.map((r) => ({
      slug: r.slug,
      name: r.name,
      emoji: r.emoji,
      color: r.color,
      parentSlug: (r.parent_slug as string | null | undefined) ?? null,
      sort_order: Number(r.sort_order ?? 0),
    })),
    subcategoryMigrationMissing: !hasParentColumn,
  });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  let body: {
    slug?: string;
    name?: string;
    emoji?: string;
    color?: string;
    parentSlug?: string | null;
    sort_order?: number;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  if (!name) return Response.json({ error: "Category name is required." }, { status: 400 });

  const rawSlug = body.slug?.trim();
  const slug = rawSlug ? toSlug(rawSlug, "cat") : toSlug(name, "cat");
  if (!isValidSlug(slug)) {
    return Response.json(
      { error: "Invalid slug (use lowercase letters, numbers, and -)." },
      { status: 400 },
    );
  }

  const parent_slug = body.parentSlug?.trim() ? body.parentSlug.trim() : null;
  if (parent_slug === slug) {
    return Response.json({ error: "A category cannot be its own parent." }, { status: 400 });
  }

  const emoji = body.emoji?.trim() || "🛍️";
  const color = body.color?.trim() || "#F5EFE0";
  const sort_order = Number.isFinite(Number(body.sort_order)) ? Math.floor(Number(body.sort_order)) : 0;

  let { data, error } = await sb
    .from("categories")
    .insert({ slug, name, emoji, color, parent_slug, sort_order })
    .select("*")
    .single();

  if (error && /parent_slug/i.test(error.message)) {
    if (parent_slug) {
      return Response.json(
        { error: "Please run supabase/migration_v3.sql in Supabase SQL Editor to enable subcategories." },
        { status: 400 },
      );
    }
    const fallback = await sb
      .from("categories")
      .insert({ slug, name, emoji, color, sort_order })
      .select("*")
      .single();
    data = fallback.data;
    error = fallback.error;
  }

  if (error) {
    return Response.json(
      { error: error.code === "23505" ? "This slug already exists." : error.message },
      { status: error.code === "23505" ? 409 : 500 },
    );
  }

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ category: data }, { status: 201 });
}
