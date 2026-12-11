import Link from "next/link";

// অ্যাডমিন ল্যান্ডিং — খোলা পেজ (Emon-এর নির্দেশ: "admin dashboard খুলা রাখ")।
// কোনো লগইন বা মালিক-যাচাই নেই; যে কেউ এলে সরাসরি ড্যাশবোর্ডের লিংক দেখে।
export default function AdminLandingPage() {
  return (
    <section className="mx-auto max-w-[640px] py-10">
      <h1 className="text-center text-[clamp(28px,4.5vw,38px)] font-bold">
        অ্যাডমিন
      </h1>
      <p className="mb-7 mt-2 text-center text-[15px] text-muted">
        Student Tools-এর ডাটাবেস ড্যাশবোর্ড
      </p>

      <div className="glass rounded-[20px] p-6">
        <div className="flex flex-col gap-3">
          <Link
            href="/admin/dashboard"
            className="rounded-full bg-navy px-6 py-3 text-center text-[15.5px] font-bold text-white"
          >
            📊 ডাটাবেস ড্যাশবোর্ড
          </Link>
          <Link
            href="/"
            className="rounded-full border border-navy/25 bg-white/70 px-6 py-3 text-center text-[15px] font-bold text-navy"
          >
            ← মূল সাইটে ফিরে যাও
          </Link>
        </div>
      </div>
    </section>
  );
}
