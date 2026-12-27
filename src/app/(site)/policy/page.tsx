import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/store";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Policies" };

export default async function PolicyPage() {
  const settings = await getSiteSettings();
  return (
    <div className="container-x max-w-3xl space-y-10 py-10 leading-relaxed text-stone-700">
      <section id="warranty">
        <h2 className="mb-2 text-2xl font-bold text-ink">Warranty Policy</h2>
        <p>
          Every clock carries a 6-month to 2-year machine/service warranty depending on the model.
          Physical breakage, water damage, and battery replacement are not covered under warranty.
        </p>
      </section>
      <section id="delivery">
        <h2 className="mb-2 text-2xl font-bold text-ink">Delivery Information</h2>
        <p>
          Delivery takes 1–2 business days inside Dhaka and 2–5 business days outside Dhaka in foam-cushioned double-box packaging.
          Delivery charge is {formatPrice(settings.deliveryCharge.insideDhaka)} inside Dhaka and{" "}
          {formatPrice(settings.deliveryCharge.outsideDhaka)} outside Dhaka. Orders over {formatPrice(settings.freeDeliveryMin)} ship free.
        </p>
      </section>
      <section id="return">
        <h2 className="mb-2 text-2xl font-bold text-ink">Return & Refund Policy</h2>
        <p>
          If you receive a damaged or incorrect item, you may return it immediately in front of the delivery rider.
          For any issues noticed afterward, please contact us within 3 days of delivery.
        </p>
      </section>
      <section id="privacy">
        <h2 className="mb-2 text-2xl font-bold text-ink">Privacy Policy</h2>
        <p>
          Your name, phone number, and delivery address are used solely to confirm and fulfill your order and are never shared with third parties.
        </p>
      </section>
    </div>
  );
}
