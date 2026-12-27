import { revalidatePath, revalidateTag } from "next/cache";
import { siteConfig } from "@/config/site";
import { categories, products } from "@/data/products";
import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase";

/**
 * প্রথমবার ডাটাবেসে ডিফল্ট ৮টি ক্যাটাগরি, ১৬টি ঘড়ি ও সাইট সেটিংস ইমপোর্ট করে।
 */
export async function POST() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const catRows = categories.map((c, idx) => ({
    slug: c.slug,
    name: c.name,
    emoji: c.emoji,
    color: c.color,
    parent_slug: c.parentSlug ?? null,
    sort_order: c.sortOrder ?? idx,
  }));
  const catRes = await sb.from("categories").upsert(catRows, { onConflict: "slug", ignoreDuplicates: true });
  if (catRes.error) return Response.json({ error: catRes.error.message }, { status: 500 });

  const prodRows = products.map((p, idx) => ({
    slug: p.slug,
    name: p.name,
    category: p.category,
    price: p.price,
    old_price: p.oldPrice ?? null,
    unit: p.unit,
    emoji: p.emoji,
    variant: p.variant,
    dial_color: p.dialColor,
    frame_color: p.frameColor,
    hand_color: p.handColor,
    bg: p.bg,
    image: p.image ?? null,
    rating: p.rating,
    reviews: p.reviews,
    stock: p.stock,
    featured: Boolean(p.featured),
    best_seller: Boolean(p.bestSeller),
    warranty: p.warranty,
    movement: p.movement,
    material: p.material,
    short_desc: p.shortDesc,
    description: p.description,
    features: p.features,
    sort_order: idx,
  }));
  const prodRes = await sb.from("products").upsert(prodRows, { onConflict: "slug", ignoreDuplicates: true });
  if (prodRes.error) return Response.json({ error: prodRes.error.message }, { status: 500 });

  const setRes = await sb.from("site_settings").upsert(
    {
      id: 1,
      name: siteConfig.name,
      name_en: siteConfig.nameEn,
      url: siteConfig.url,
      tagline: siteConfig.tagline,
      description: siteConfig.description,
      logo: siteConfig.logo,
      phone: siteConfig.phone,
      whatsapp: siteConfig.whatsapp,
      email: siteConfig.email,
      address: siteConfig.address,
      delivery_inside: siteConfig.deliveryCharge.insideDhaka,
      delivery_outside: siteConfig.deliveryCharge.outsideDhaka,
      free_delivery_min: siteConfig.freeDeliveryMin,
      facebook: siteConfig.social.facebook,
      youtube: siteConfig.social.youtube,
      instagram: siteConfig.social.instagram,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (setRes.error) return Response.json({ error: setRes.error.message }, { status: 500 });

  revalidateTag("catalog", { expire: 0 });
  revalidateTag("settings", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ ok: true, categories: catRows.length, products: prodRows.length });
}
