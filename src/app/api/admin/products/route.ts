import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { isValidSlug, toSlug } from "@/lib/slug";
import { mapProductRow, type ProductRow } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";

type ProductPayload = {
  slug?: string;
  name?: string;
  category?: string;
  price?: number;
  oldPrice?: number | null;
  unit?: string;
  emoji?: string;
  variant?: string;
  dialColor?: string;
  frameColor?: string;
  handColor?: string;
  bg?: string;
  image?: string | null;
  rating?: number;
  reviews?: number;
  stock?: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  warranty?: string;
  movement?: string;
  material?: string;
  shortDesc?: string;
  description?: string[];
  features?: string[];
};

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { data, error } = await sb
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ products: ((data as ProductRow[]) ?? []).map(mapProductRow) });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  let body: ProductPayload;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  const category = body.category?.trim() ?? "";
  const price = Math.round(Number(body.price));
  if (!name || !category || !Number.isFinite(price) || price < 0) {
    return Response.json({ error: "Name, category, and valid price are required." }, { status: 400 });
  }

  const slug = body.slug?.trim() ? toSlug(body.slug.trim(), "clock") : toSlug(name, "clock");
  if (!isValidSlug(slug)) {
    return Response.json({ error: "Invalid slug." }, { status: 400 });
  }

  const oldPriceRaw = body.oldPrice;
  const old_price =
    oldPriceRaw !== undefined && oldPriceRaw !== null && String(oldPriceRaw) !== ""
      ? Math.round(Number(oldPriceRaw))
      : null;

  const { data, error } = await sb
    .from("products")
    .insert({
      slug,
      name,
      category,
      price,
      old_price: old_price && old_price > 0 ? old_price : null,
      unit: body.unit?.trim() || "12 inch",
      emoji: body.emoji?.trim() || "🕰️",
      variant: body.variant?.trim() || "wall-minimal",
      dial_color: body.dialColor?.trim() || "#171717",
      frame_color: body.frameColor?.trim() || "#C59B27",
      hand_color: body.handColor?.trim() || "#F3D37A",
      bg: body.bg?.trim() || "linear-gradient(135deg,#262522,#0f0f0e)",
      image: body.image?.trim() || null,
      rating: Math.min(5, Math.max(1, Number(body.rating) || 4.8)),
      reviews: Math.max(0, Math.floor(Number(body.reviews) || 0)),
      stock: body.stock ?? true,
      featured: Boolean(body.featured),
      best_seller: Boolean(body.bestSeller),
      warranty: body.warranty?.trim() || "1 Year Machine Warranty",
      movement: body.movement?.trim() || "Silent Sweep Quartz",
      material: body.material?.trim() || "Metal & Glass",
      short_desc: body.shortDesc?.trim() || "",
      description: Array.isArray(body.description) ? body.description.filter(Boolean) : [],
      features: Array.isArray(body.features) ? body.features.filter(Boolean) : [],
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error) {
    return Response.json(
      { error: error.code === "23505" ? "This slug already exists." : error.message },
      { status: error.code === "23505" ? 409 : 500 },
    );
  }

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ product: mapProductRow(data as ProductRow) }, { status: 201 });
}
