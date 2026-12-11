import Link from "next/link";
import CgpaCalculator from "@/components/CgpaCalculator";

// BTEB Probidhan থেকে যাচাইকৃত ওজন — 2022 Regulation: 5/5/10/10/20/20/20/10 (§1.6.3)
const WEIGHTS_2022 = [5, 5, 10, 10, 20, 20, 20, 10] as const;

export default function Cgpa2022Page() {
  return (
    <div className="pb-10 pt-10">
      <Link href="/cgpa-calculator/diploma" className="text-sm font-bold text-accent">
        ← ডিপ্লোমা CGPA Calculator
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        CGPA Calculator — Regulation ২০২২
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        ডিপ্লোমা CGPA হিসাব করো (Regulation 2022) — প্রতি সেমিস্টারের GPA
        বসাও, BTEB Probidhan-এর ওজন অনুযায়ী CGPA বের হবে।
      </p>
      <CgpaCalculator regulation="2022" weights={WEIGHTS_2022} section="§1.6.3" />
    </div>
  );
}
