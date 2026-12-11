"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

// BTEB Probidhan থেকে যাচাইকৃত ওজন (সাইটের লাইভ সংস্করণের মতোই)।
// 2022 Regulation: 5/5/10/10/20/20/20/10 (§1.6.3)
// 2016 Probidhan:   5/5/5/10/15/20/25/15 (§1.8.3)
const WEIGHTS = {
  "2022": [5, 5, 10, 10, 20, 20, 20, 10],
  "2016": [5, 5, 5, 10, 15, 20, 25, 15],
} as const;

type Regulation = keyof typeof WEIGHTS;

const bn = (n: number, digits = 2) =>
  n.toLocaleString("bn-BD", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export default function CgpaCalculatorPage() {
  const [regulation, setRegulation] = useState<Regulation>("2022");
  // প্রতি সেমিস্টারের GPA — খালি মানে সেমিস্টার এখনো শেষ হয়নি।
  const [gpas, setGpas] = useState<string[]>(Array(8).fill(""));

  const weights = WEIGHTS[regulation];

  const result = useMemo(() => {
    let weightedSum = 0;
    let weightSum = 0;
    let done = 0;
    gpas.forEach((raw, i) => {
      const g = parseFloat(raw);
      if (!Number.isNaN(g) && g >= 0 && g <= 4) {
        weightedSum += g * weights[i];
        weightSum += weights[i];
        done += 1;
      }
    });
    return {
      done,
      cgpa: weightSum > 0 ? weightedSum / weightSum : null,
    };
  }, [gpas, weights]);

  const setGpa = (i: number, value: string) => {
    const next = [...gpas];
    // 0–4 এর বাইরে টাইপ করলে মান বসবে না।
    if (value !== "" && (Number(value) < 0 || Number(value) > 4)) return;
    next[i] = value;
    setGpas(next);
  };

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        CGPA Calculator
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        ডিপ্লোমা CGPA হিসাব করো — প্রতি সেমিস্টারের GPA বসাও, BTEB Probidhan-এর
        ওজন অনুযায়ী CGPA বের হবে।
      </p>

      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <label className="block text-[15px] font-bold">
          Regulation / Probidhan বেছে নাও
        </label>
        <div className="mt-2 flex flex-wrap gap-3">
          {(Object.keys(WEIGHTS) as Regulation[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegulation(r)}
              className={`rounded-full px-5 py-2.5 text-[15px] font-bold ${
                regulation === r
                  ? "bg-navy text-white"
                  : "border border-navy/20 bg-white/75 text-navy"
              }`}
            >
              Regulation {r === "2022" ? "২০২২" : "২০১৬"}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">
          ওজন ({regulation === "2022" ? "২০২২" : "২০১৬"}):{" "}
          {weights.map((w) => bn(w, 0)).join(" / ")} — BTEB Probidhan থেকে
          যাচাইকৃত।
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {gpas.map((g, i) => (
            <label key={i} className="block">
              <span className="mb-1 block text-sm font-semibold text-muted">
                সেমিস্টার {bn(i + 1, 0)} · ওজন {bn(weights[i], 0)}%
              </span>
              <input
                type="number"
                min={0}
                max={4}
                step={0.01}
                inputMode="decimal"
                value={g}
                onChange={(e) => setGpa(i, e.target.value)}
                placeholder="যেমন ৩.৫০"
                className="w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 font-display text-[17px] text-ink outline-none focus:border-accent"
              />
            </label>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setGpas(Array(8).fill(""))}
          className="mt-5 rounded-full border border-navy/20 bg-white/75 px-5 py-2 text-sm font-bold text-navy"
        >
          সব মুছে ফেলো
        </button>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 text-center sm:p-8">
        {result.cgpa === null ? (
          <p className="text-[17px] text-muted">
            অন্তত একটি সেমিস্টারের GPA বসালে এখানে CGPA দেখা যাবে।
          </p>
        ) : (
          <>
            <p className="text-[15px] text-muted">
              সম্পন্ন সেমিস্টার: {bn(result.done, 0)}/৮
            </p>
            <p className="mt-1 font-display text-[56px] font-extrabold leading-none text-navy">
              {bn(result.cgpa)}
            </p>
            <p className="mt-2 text-[15px] text-muted">
              {result.done < 8
                ? "এটা এখন পর্যন্ত সম্পন্ন সেমিস্টারের ভিত্তিতে হিসাব — চূড়ান্ত CGPA পেতে ৮টি সেমিস্টারের GPA লাগবে।"
                : "৮টি সেমিস্টারের ভিত্তিতে চূড়ান্ত CGPA।"}
            </p>
          </>
        )}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted">
        CGPA = Σ(সেমিস্টার GPA × ওজন) ÷ Σ(ওজন)। শুধু সম্পন্ন সেমিস্টার
        হিসাবে ধরা হয়। ওজন BTEB-এর অফিসিয়াল Probidhan থেকে যাচাই করা:
        2022 Regulation ৫/৫/১০/১০/২০/২০/২০/১০, 2016 Probidhan
        ৫/৫/৫/১০/১৫/২০/২৫/১৫।
      </p>
    </div>
  );
}
