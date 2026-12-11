import Link from "next/link";

/*
 * ডিপ্লোমা CGPA-এর হাব — Regulation 2022 আর Regulation 2016-এর
 * ওজন আলাদা, তাই হিসাবও আলাদা পাতায়। এখানে কোনো ফর্ম নেই, শুধু কার্ড।
 */

const CARDS = [
  {
    href: "/cgpa-calculator/diploma/2022",
    icon: "📊",
    title: "Regulation ২০২২",
    weights: "৫ / ৫ / ১০ / ১০ / ২০ / ২০ / ২০ / ১০",
    diff: "নতুন Probidhan (§1.6.3) — ৩য়–৪র্থ সেমিস্টারের ওজন ১০% করে, শেষের দিকের সেমিস্টারের ওজন বেশি।",
  },
  {
    href: "/cgpa-calculator/diploma/2016",
    icon: "📘",
    title: "Regulation ২০১৬",
    weights: "৫ / ৫ / ৫ / ১০ / ১৫ / ২০ / ২৫ / ১৫",
    diff: "আগের Probidhan (§1.8.3) — ৭ম সেমিস্টারের ওজন সবচেয়ে বেশি (২৫%), ১ম–৩য় সেমিস্টারের ওজন কম।",
  },
];

export default function DiplomaCgpaHubPage() {
  return (
    <div className="pb-10 pt-10">
      <Link href="/cgpa-calculator" className="text-sm font-bold text-accent">
        ← CGPA Calculator
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        ডিপ্লোমা CGPA Calculator
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        ডিপ্লোমা CGPA হিসাব করো — তোমার পলিটেকনিক কোন Regulation মেনে
        চলে, সেটা বেছে নাও। দুই Regulation-এর সেমিস্টার ওজন আলাদা, তাই
        ভুল Regulation-এ হিসাব মিলবে না।
      </p>

      <div className="mt-8 grid gap-[18px] sm:grid-cols-2">
        {CARDS.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="glass block rounded-[20px] p-6 transition-transform duration-200 hover:-translate-y-1"
          >
            <div className="mb-3.5 flex h-[46px] w-[46px] items-center justify-center rounded-[14px] bg-[#e7edff] text-[23px] text-navy">
              {c.icon}
            </div>
            <h2 className="text-lg font-bold">{c.title}</h2>
            <p className="mt-1 font-display text-[15px] font-bold text-accent">
              ওজন: {c.weights}
            </p>
            <p className="mt-2 min-h-[66px] text-sm leading-[1.55] text-muted">
              {c.diff}
            </p>
            <span className="mt-2 inline-block text-sm font-bold text-accent">
              হিসাব করো →
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-6 text-sm leading-relaxed text-muted">
        ওজন BTEB-এর অফিসিয়াল Probidhan থেকে যাচাই করা: 2022 Regulation
        ৫/৫/১০/১০/২০/২০/২০/১০ (§1.6.3), 2016 Probidhan ৫/৫/৫/১০/১৫/২০/২৫/১৫
        (§1.8.3)। তোমার পলিটেকনিক কোনটা মানে, সেটা নিশ্চিত না হলে
        প্রতিষ্ঠান থেকে জেনে নাও।
      </p>
    </div>
  );
}
