import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ব্যবহারের শর্তাবলি — Student Tools",
  description:
    "Student Tools ব্যবহারের শর্তাবলি — ফ্রি সেবা, তথ্য যাচাইয়ের নিয়ম, আর দায়বদ্ধতার সীমা, সহজ বাংলায়।",
};

export default function TermsPage() {
  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        ব্যবহারের শর্তাবলি
      </h1>
      <p className="mt-2 max-w-[680px] text-[17px] leading-[1.6] text-muted">
        Student Tools ব্যবহার করলে নিচের শর্তগুলো মেনে নেওয়া হয়েছে বলে
        ধরা হবে। সহজ বাংলায় লেখা — পড়ে নাও।
      </p>

      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">১. সম্পূর্ণ ফ্রি সেবা</h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          Student Tools-এর সব টুল আর তথ্য সম্পূর্ণ ফ্রি। ব্যবহারের জন্য
          কোনো টাকা দিতে হয় না। ভবিষ্যতে কোনো প্রিমিয়াম সুবিধা যোগ হলে
          তা আলাদাভাবে জানানো হবে — ফ্রি সুবিধাগুলো ফ্রিই থাকবে।
        </p>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">
          ২. তথ্য যাচাই করা হয়, তবু নিজে মিলিয়ে নাও
        </h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          চাকরির বিজ্ঞপ্তি, স্কলারশিপ আর ভর্তির তথ্য অফিসিয়াল সূত্র
          থেকে যাচাই করে দেওয়া হয়। তবু আবেদনের আগে ডেডলাইন, যোগ্যতা আর
          আবেদনের নিয়ম অফিসিয়াল ওয়েবসাইটে নিজে একবার মিলিয়ে নেওয়া
          তোমার দায়িত্ব — অফিসিয়াল বিজ্ঞপ্তিই সবসময় চূড়ান্ত।
        </p>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">
          ৩. চাকরি বা স্কলারশিপের নিশ্চয়তা নেই
        </h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          এই সাইট শুধু তথ্য দেয় আর টুল দেয় — চাকরি পাওয়া, স্কলারশিপ
          পাওয়া, ভর্তি হওয়া বা পরীক্ষায় পাস করার কোনো নিশ্চয়তা আমরা
          দিই না। ফলাফল নির্ভর করে তোমার যোগ্যতা, প্রস্তুতি আর সংশ্লিষ্ট
          কর্তৃপক্ষের সিদ্ধান্তের উপর।
        </p>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">৪. সঠিক ব্যবহার</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[16px] leading-[1.7] text-muted">
          <li>সাইটটা শুধু নিজের পড়াশোনা আর ক্যারিয়ারের কাজে ব্যবহার করো।</li>
          <li>
            ভুল তথ্য দিয়ে অ্যাকাউন্ট খোলা, অন্যের তথ্য ব্যবহার করা, বা
            সাইটের ক্ষতি করার চেষ্টা করা যাবে না।
          </li>
          <li>
            সাইটের কনটেন্ট কপি করে নিজের নামে চালানো বা বাণিজ্যিকভাবে
            ব্যবহার করা যাবে না।
          </li>
          <li>
            যোগাযোগ ফর্মে বা মতামতে আপত্তিকর, মিথ্যা বা অন্যের ক্ষতি করে
            এমন কিছু লেখা যাবে না।
          </li>
        </ul>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">৫. দায়বদ্ধতার সীমা</h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          আমরা যথাসাধ্য চেষ্টা করি তথ্য সঠিক রাখতে, কিন্তু কোনো ভুল
          তথ্যের কারণে ডেডলাইন মিস হলে, আবেদন বাতিল হলে, বা অন্য কোনো
          ক্ষতি হলে তার দায় Student Tools বা AutoJukti নেবে না। রেজাল্ট
          চেকারের ফলাফল অফিসিয়াল রেজাল্টের বিকল্প নয় — চূড়ান্ত ফলাফল
          সবসময় অফিসিয়াল সাইটেই দেখো।
        </p>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">৬. শর্ত পরিবর্তন</h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          এই শর্তাবলি সময়ের সাথে বদলাতে পারে। পরিবর্তন হলে এই পেজেই
          হালনাগাদ করা হবে। কোনো প্রশ্ন থাকলে লেখো —{" "}
          <a
            href="mailto:autojukti@gmail.com"
            className="font-bold text-accent"
          >
            autojukti@gmail.com
          </a>
          ।
        </p>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-muted">
        Student Tools তৈরি করেছে AutoJukti। গোপনীয়তা নীতি দেখতে যাও{" "}
        <Link href="/privacy" className="font-bold text-accent">
          গোপনীয়তা নীতির পেজে
        </Link>
        ।
      </p>
    </div>
  );
}
