import Link from "next/link";

/*
 * ফলাফলের হাব — Diploma, SSC/HSC আর BSc তিনটা আলাদা সিস্টেম,
 * তাই তিনটা আলাদা পাতা। এখানে কোনো ফর্ম নেই, শুধু কার্ড।
 */

const CARDS = [
  {
    href: "/result/diploma",
    icon: "🎓",
    title: "ডিপ্লোমা রেজাল্ট",
    system: "BTEB",
    diff: "শুধু রোল নম্বর দিলেই হবে — কারিকুলাম বেছে নাও। রেজিস্ট্রেশন নম্বর বা Captcha লাগে না।",
  },
  {
    href: "/result/ssc-hsc",
    icon: "📋",
    title: "SSC / HSC রেজাল্ট",
    system: "শিক্ষা বোর্ড",
    diff: "রোল নম্বর, রেজিস্ট্রেশন নম্বর আর ছবির Captcha — তিনটাই লাগবে। বোর্ড আর সাল বেছে নাও।",
  },
  {
    href: "/result/bsc",
    icon: "🏛️",
    title: "BSc রেজাল্ট",
    system: "জাতীয় বিশ্ববিদ্যালয়",
    diff: "অনার্সের বর্ষ, সাল, রোল আর রেজিস্ট্রেশন নম্বর লাগবে। Captcha লাগে না।",
  },
];

export default function ResultHubPage() {
  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        ফলাফল দেখো
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        Diploma (BTEB), SSC, HSC আর BSc (জাতীয় বিশ্ববিদ্যালয়) — তিনটা
        আলাদা সিস্টেমের রেজাল্ট। তোমার পরীক্ষা বেছে নাও, তারপর ফর্ম পূরণ
        করলেই রেজাল্ট।
      </p>

      <div className="mt-8 grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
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
            <p className="mt-0.5 text-sm font-bold text-accent">{c.system}</p>
            <p className="mt-2 min-h-[66px] text-sm leading-[1.55] text-muted">
              {c.diff}
            </p>
            <span className="mt-2 inline-block text-sm font-bold text-accent">
              রেজাল্ট দেখো →
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-6 text-sm leading-relaxed text-muted">
        🔒 তোমার রোল / রেজিস্ট্রেশন নম্বর কোথাও সংরক্ষণ করা হয় না — শুধু
        রেজাল্ট আনার জন্য অফিসিয়াল API-তে পাঠানো হয়।
      </p>
    </div>
  );
}
