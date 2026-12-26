import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/store";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "নীতিমালা" };

export default async function PolicyPage() {
  const settings = await getSiteSettings();
  return (
    <div className="container-x max-w-3xl space-y-10 py-10 leading-relaxed text-stone-700">
      <section id="warranty">
        <h2 className="mb-2 text-2xl font-bold text-ink">ওয়ারেন্টি নীতি</h2>
        <p>
          প্রতিটি ঘড়ির মেশিনে মডেল ভেদে ৬ মাস থেকে ২ বছরের সার্ভিস/মেশিন ওয়ারেন্টি দেওয়া হয়।
          ভৌত ভাঙন, পানি লাগা বা ব্যাটারির কারণে হওয়া সমস্যা ওয়ারেন্টির আওতাভুক্ত নয়।
        </p>
      </section>
      <section id="delivery">
        <h2 className="mb-2 text-2xl font-bold text-ink">ডেলিভারি তথ্য</h2>
        <p>
          ঢাকার ভিতরে ১-২ দিন, ঢাকার বাইরে ২-৫ দিনের মধ্যে সুরক্ষিত ফোম ও ডাবল-বক্স প্যাকেজিংয়ে ডেলিভারি দেওয়া হয়।
          ডেলিভারি চার্জ ঢাকার ভিতরে {formatPrice(settings.deliveryCharge.insideDhaka)} এবং বাইরে{" "}
          {formatPrice(settings.deliveryCharge.outsideDhaka)}। {formatPrice(settings.freeDeliveryMin)} বা তার বেশি
          অর্ডারে ডেলিভারি সম্পূর্ণ ফ্রি।
        </p>
      </section>
      <section id="return">
        <h2 className="mb-2 text-2xl font-bold text-ink">রিটার্ন ও রিফান্ড নীতি</h2>
        <p>
          পণ্য হাতে পাওয়ার সময় ভাঙা, ক্ষতিগ্রস্ত বা ভুল ঘড়ি পেলে ডেলিভারি ম্যানের সামনেই ফেরত দিতে পারবেন।
          পরে কোনো সমস্যা দেখা দিলে ৩ দিনের মধ্যে আমাদের সাথে যোগাযোগ করুন।
        </p>
      </section>
      <section id="privacy">
        <h2 className="mb-2 text-2xl font-bold text-ink">গোপনীয়তা নীতি</h2>
        <p>
          আপনার নাম, মোবাইল নম্বর ও ঠিকানা শুধুমাত্র অর্ডার কনফার্ম ও ডেলিভারির কাজে ব্যবহার করা হয় এবং কোনো
          তৃতীয় পক্ষের সাথে শেয়ার করা হয় না।
        </p>
      </section>
    </div>
  );
}
