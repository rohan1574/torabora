import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { toSlug } from "@/lib/slug";
import { mapBundleRow } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { data, error } = await sb
    .from("bundles")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) {
    return Response.json(
      { error: error.message, migrationMissing: /relation|does not exist|schema cache/i.test(error.message) },
      { status: 500 },
    );
  }
  return Response.json({ bundles: (data ?? []).map(mapBundleRow) });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  let body: {
    title?: string;
    slug?: string;
    description?: string;
    productSlugs?: string[];
    bundlePrice?: number;
    regularPrice?: number;
    image?: string | null;
    active?: boolean;
    sortOrder?: number;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const title = body.title?.trim() ?? "";
  const productSlugs = Array.isArray(body.productSlugs) ? body.productSlugs.filter(Boolean) : [];
  const bundlePrice = Math.max(0, Math.round(Number(body.bundlePrice) || 0));
  const regularPrice = Math.max(0, Math.round(Number(body.regularPrice) || 0));
  if (!title || productSlugs.length === 0 || bundlePrice <= 0) {
    return Response.json({ error: "Title, products, and bundle price are required." }, { status: 400 });
  }

  const slug = body.slug?.trim() ? toSlug(body.slug, "bundle") : toSlug(title, "bundle");
  const { data, error } = await sb
    .from("bundles")
    .insert({
      slug,
      title,
      description: body.description?.trim() || "",
      product_slugs: productSlugs,
      bundle_price: bundlePrice,
      regular_price: regularPrice || bundlePrice,
      image: body.image?.trim() || null,
      active: body.active ?? true,
      sort_order: Math.floor(Number(body.sortOrder) || 0),
    })
    .select("*")
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("bundles", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ bundle: mapBundleRow(data) }, { status: 201 });
}
