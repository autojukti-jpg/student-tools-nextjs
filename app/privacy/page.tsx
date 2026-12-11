import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি — Student Tools",
  description:
    "Student Tools তোমার কোন তথ্য সংরক্ষণ করে, কী কখনোই সংরক্ষণ করে না, আর তথ্য মুছে ফেলতে কী করতে হবে — সহজ বাংলায় গোপনীয়তা নীতি।",
};

export default function PrivacyPage() {
  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        গোপনীয়তা নীতি
      </h1>
      <p className="mt-2 max-w-[680px] text-[17px] leading-[1.6] text-muted">
        তোমার তথ্য তোমারই। এই পেজে সহজ বাংলায় লেখা আছে — আমরা কী
        সংরক্ষণ করি, কী করি না, আর তোমার তথ্য মুছতে চাইলে কী করতে হবে।
      </p>

      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">যা সংরক্ষণ করা হয়</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[16px] leading-[1.7] text-muted">
          <li>
            <b className="text-ink">অ্যাকাউন্টের তথ্য:</b> অ্যাকাউন্ট খুললে
            তোমার নাম আর ইমেইল ঠিকানা সংরক্ষণ করা হয় (প্রোফাইল)।
          </li>
          <li>
            <b className="text-ink">লগইন রেকর্ড:</b> কখন লগইন করলে, তার
            তারিখ আর সময় সংরক্ষণ করা হয়।
          </li>
          <li>
            <b className="text-ink">CV:</b> CV Maker দিয়ে যে CV বানাও, তা
            তোমার অ্যাকাউন্টের সাথে সংরক্ষণ করা হয়, যাতে পরে আবার দেখতে
            পারো।
          </li>
          <li>
            <b className="text-ink">ব্যবহারের রেকর্ড:</b> সাইটে কী কী করলে
            (যেমন ডাউনলোড, CV জমা, রেজাল্ট দেখা) — তার সাধারণ রেকর্ড
            রাখা হয়, যাতে সাইটটা ঠিকভাবে চলছে কি না বোঝা যায়।
          </li>
          <li>
            <b className="text-ink">মতামত:</b> যোগাযোগ ফর্মে যা লেখো (নাম,
            ইমেইল, বার্তা) — তা সংরক্ষণ করা হয়, যাতে উত্তর দেওয়া যায়।
          </li>
        </ul>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          এই তথ্য Supabase ডাটাবেজে সংরক্ষণ করা হয়। তোমার অ্যাকাউন্টের
          তথ্য শুধু তুমিই দেখতে পারো — অন্য ব্যবহারকারীরা দেখতে পারে না।
        </p>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">যা কখনোই সংরক্ষণ করা হয় না</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[16px] leading-[1.7] text-muted">
          <li>
            <b className="text-ink">রোল নম্বর:</b> রেজাল্ট চেকারে যে রোল
            নম্বর দাও, তা কখনোই লগ করা হয় না বা সংরক্ষণ করা হয় না।
          </li>
          <li>
            <b className="text-ink">আসল IP ঠিকানা:</b> তোমার আসল IP ঠিকানা
            কোথাও সংরক্ষণ করা হয় না। শুধু তার SHA-256 হ্যাশ রাখা হয় —
            হ্যাশ থেকে আসল IP ফিরে পাওয়া যায় না।
          </li>
          <li>
            <b className="text-ink">পাসওয়ার্ড:</b> পাসওয়ার্ড সরাসরি
            সংরক্ষণ করা হয় না — সেটা নিরাপদভাবে এনক্রিপ্ট করে রাখা হয়।
          </li>
        </ul>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">তথ্য কতদিন রাখা হয়</h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          ব্যবহারের লগ (activity log) সর্বোচ্চ ৯০ দিন রাখা হয়, তারপর
          মুছে ফেলা হয়। তোমার অ্যাকাউন্ট, প্রোফাইল আর CV ততদিন থাকবে
          যতদিন তোমার অ্যাকাউন্ট থাকবে।
        </p>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">তোমার তথ্য বিক্রি করা হয় না</h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          তোমার কোনো তথ্য কারো কাছে বিক্রি করা হয় না, ভাড়া দেওয়া হয়
          না, বা বিজ্ঞাপনের জন্য শেয়ার করা হয় না। আইনগতভাবে বাধ্য না
          হলে তোমার তথ্য তৃতীয় কোনো পক্ষকে দেওয়া হয় না।
        </p>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">Google দিয়ে লগইন</h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          Google দিয়ে লগইন করলে Google শুধু তোমার নাম আর ইমেইল ঠিকানা
          আমাদের দেয় — তোমার Google পাসওয়ার্ড আমরা কখনোই দেখি না বা
          সংরক্ষণ করি না। WhatsApp বা Facebook অ্যাপের ভেতরের ব্রাউজারে
          Google লগইন কাজ করে না — Google লগইনের জন্য Chrome ব্রাউজার
          ব্যবহার করো।
        </p>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">তথ্য মুছে ফেলতে চাইলে</h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          তোমার অ্যাকাউন্ট বা যেকোনো তথ্য মুছে ফেলতে চাইলে আমাদের ইমেইল
          করো —{" "}
          <a
            href="mailto:autojukti@gmail.com"
            className="font-bold text-accent"
          >
            autojukti@gmail.com
          </a>{" "}
          — তোমার অ্যাকাউন্টের ইমেইল থেকে লিখলে আমরা তোমার তথ্য মুছে
          দেবো। এছাড়া{" "}
          <Link href="/contact" className="font-bold text-accent">
            যোগাযোগের পেজ
          </Link>{" "}
          থেকেও বার্তা পাঠাতে পারো।
        </p>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-muted">
        এই নীতি সময়ের সাথে বদলাতে পারে। বড় কোনো পরিবর্তন হলে এই পেজেই
        জানানো হবে। Student Tools তৈরি করেছে AutoJukti।
      </p>
    </div>
  );
}
