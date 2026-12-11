import Link from "next/link";

/*
 * CGPA Calculator-এর হাব — ডিগ্রি বেছে নাও: ডিপ্লোমা নাকি BSc।
 * দুই ডিগ্রির হিসাবের পদ্ধতিই আলাদা, তাই পাতাও আলাদা।
 */

const CARDS = [
  {
    href: "/cgpa-calculator/diploma",
    icon: "🎓",
    title: "ডিপ্লোমা (BTEB)",
    line: "৮ সেমিস্টার, রেগুলেশন অনুযায়ী ওজন",
    diff: "ডিপ্লোমা ইন ইঞ্জিনিয়ারিং — BTEB Probidhan-এর ওজন অনুযায়ী হিসাব হয়। তোমার পলিটেকনিক Regulation 2022 নাকি 2016 মানে, সেটা ভেতরে বেছে নেবে।",
  },
  {
    href: "/cgpa-calculator/bsc",
    icon: "📚",
    title: "BSc (জাতীয় বিশ্ববিদ্যালয়)",
    line: "৪ বছর, ক্রেডিট অনুযায়ী ওজন",
    diff: "জাতীয় বিশ্ববিদ্যালয়ের Honours — প্রতি বছরের GPA-কে সেই বছরের ক্রেডিট দিয়ে ওজন করে CGPA বের হয়। ক্রেডিট তোমার মার্কশিট থেকে নিতে হবে।",
  },
];

export default function CgpaHubPage() {
  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        CGPA Calculator
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        CGPA হিসাব করো — প্রথমে তোমার ডিগ্রি বেছে নাও। ডিপ্লোমা আর BSc-র
        হিসাবের পদ্ধতি আলাদা, তাই ভুল পাতায় হিসাব মিলবে না।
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
              {c.line}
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
    </div>
  );
}
