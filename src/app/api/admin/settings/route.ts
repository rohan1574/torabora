import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { getLiveSiteSettings, mapSettingsRow, type SettingsRow } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { SiteSettings } from "@/lib/types";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const settings = await getLiveSiteSettings();
  return Response.json({ settings });
}

export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  let body: Partial<SiteSettings>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const current = await getLiveSiteSettings();
  const payload = {
    id: 1,
    name: body.name?.trim() || current.name,
    name_en: body.nameEn?.trim() || current.nameEn,
    url: body.url?.trim() || current.url,
    tagline: body.tagline?.trim() || current.tagline,
    description: body.description?.trim() || current.description,
    logo: typeof body.logo === "string" ? body.logo.trim() : current.logo,
    phone: body.phone?.trim() || current.phone,
    whatsapp: body.whatsapp?.replace(/[^\d]/g, "") || current.whatsapp,
    email: body.email?.trim() || current.email,
    address: body.address?.trim() || current.address,
    delivery_inside: Math.max(0, Math.round(Number(body.deliveryCharge?.insideDhaka ?? current.deliveryCharge.insideDhaka))),
    delivery_outside: Math.max(0, Math.round(Number(body.deliveryCharge?.outsideDhaka ?? current.deliveryCharge.outsideDhaka))),
    free_delivery_min: Math.max(0, Math.round(Number(body.freeDeliveryMin ?? current.freeDeliveryMin))),
    facebook: body.social?.facebook?.trim() || "#",
    youtube: body.social?.youtube?.trim() || "#",
    instagram: body.social?.instagram?.trim() || "#",
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await sb
    .from("site_settings")
    .upsert(payload, { onConflict: "id" })
    .select("*")
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("settings", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ settings: mapSettingsRow(data as SettingsRow) });
}
