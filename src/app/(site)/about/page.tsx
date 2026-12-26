import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/store";

export const metadata: Metadata = { title: "আমাদের সম্পর্কে" };

export default async function AboutPage() {
  const settings = await getSiteSettings();
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-3xl font-bold text-ink">আমাদের সম্পর্কে</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-stone-700">
        <p>
          <b>{settings.nameEn} ({settings.name})</b> একটি আধুনিক অনলাইন ঘড়ির শপ, যেখানে আপনি পাবেন প্রিমিয়াম দেয়াল ঘড়ি,
          উডেন ঘড়ি, টেবিল ঘড়ি, ডিজিটাল LED, ভিন্টেজ পেন্ডুলাম ও ইসলামিক আজান ঘড়ি।
        </p>
        <p>
          আমাদের প্রতিটি ঘড়ি নির্ভরযোগ্য নিঃশব্দ কোয়ার্টজ মুভমেন্ট ও মজবুত ফিনিশিং দিয়ে তৈরি। পাঠানোর আগে প্রতিটি ঘড়ির
          সময় নির্ভুলতা, কাঁটার চলাচল এবং প্যাকেজিং ভালোভাবে যাচাই করা হয়।
        </p>
        <p>
          কোনো অগ্রিম পেমেন্ট ছাড়াই সারা বাংলাদেশে <b>ক্যাশ অন ডেলিভারি</b>তে আমরা পণ্য পৌঁছে দিই, যাতে আপনি নিশ্চিন্তে
          ঘড়ি হাতে পেয়ে মূল্য পরিশোধ করতে পারেন।
        </p>
      </div>
    </div>
  );
}
