import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { mapReviewRow } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { data, error } = await sb
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    return Response.json(
      { error: error.message, migrationMissing: /relation|does not exist|schema cache/i.test(error.message) },
      { status: 500 },
    );
  }
  return Response.json({ reviews: (data ?? []).map(mapReviewRow) });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  let body: { productSlug?: string; customerName?: string; rating?: number; comment?: string; approved?: boolean };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const productSlug = body.productSlug?.trim() ?? "";
  const customerName = body.customerName?.trim() ?? "";
  const comment = body.comment?.trim() ?? "";
  const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));

  if (!productSlug || !customerName || !comment) {
    return Response.json({ error: "Product, customer name, and review are required." }, { status: 400 });
  }

  const { data, error } = await sb
    .from("reviews")
    .insert({
      product_slug: productSlug,
      customer_name: customerName,
      rating,
      comment,
      approved: body.approved ?? true,
    })
    .select("*")
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("reviews", { expire: 0 });
  return Response.json({ review: mapReviewRow(data) }, { status: 201 });
}
