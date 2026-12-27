import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { mapBannerRow } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { data, error } = await sb
    .from("banners")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) {
    return Response.json(
      { error: error.message, migrationMissing: /relation|does not exist|schema cache/i.test(error.message) },
      { status: 500 },
    );
  }
  return Response.json({ banners: (data ?? []).map(mapBannerRow) });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) return Response.json({ error: "Banner title is required." }, { status: 400 });

  const { data, error } = await sb
    .from("banners")
    .insert({
      badge: typeof body.badge === "string" ? body.badge.trim() : "",
      title,
      subtitle: typeof body.subtitle === "string" ? body.subtitle.trim() : "",
      cta_text: typeof body.ctaText === "string" && body.ctaText.trim() ? body.ctaText.trim() : "Shop Now",
      cta_href: typeof body.ctaHref === "string" && body.ctaHref.trim() ? body.ctaHref.trim() : "/shop",
      bg: typeof body.bg === "string" && body.bg.trim() ? body.bg.trim() : "linear-gradient(125deg,#121211 0%,#262118 55%,#7c5d18 100%)",
      image: typeof body.image === "string" && body.image.trim() ? body.image.trim() : null,
      variant: typeof body.variant === "string" ? body.variant : "wall-roman",
      dial_color: typeof body.dialColor === "string" ? body.dialColor : "#14241C",
      frame_color: typeof body.frameColor === "string" ? body.frameColor : "#D4AF37",
      hand_color: typeof body.handColor === "string" ? body.handColor : "#F6E08D",
      active: typeof body.active === "boolean" ? body.active : true,
      sort_order: Math.floor(Number(body.sortOrder) || 0),
    })
    .select("*")
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("banners", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ banner: mapBannerRow(data) }, { status: 201 });
}
