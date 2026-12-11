"use client";

import { useMemo, useState } from "react";

/*
 * CGPA ক্যালকুলেটরের আসল হিসাব — পুরনো এক পাতা থেকে হুবহু নেওয়া।
 * ওজন শুধু props দিয়ে আসে, তাই 2022 আর 2016 পাতায় একই লজিক চলে।
 * ওজন BTEB Probidhan থেকে যাচাইকৃত।
 */

const bn = (n: number, digits = 2) =>
  n.toLocaleString("bn-BD", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export default function CgpaCalculator({
  regulation,
  weights,
  section,
}: {
  regulation: "2022" | "2016";
  weights: readonly number[];
  section: string;
}) {
  // প্রতি সেমিস্টারের GPA — খালি মানে সেমিস্টার এখনো শেষ হয়নি।
  const [gpas, setGpas] = useState<string[]>(Array(8).fill(""));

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

  const regBn = regulation === "2022" ? "২০২২" : "২০১৬";

  return (
    <div>
      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <p className="text-[15px] font-bold">
          Regulation {regBn} — BTEB Probidhan {section}
        </p>
        <p className="mt-2 text-sm text-muted">
          ওজন ({regBn}): {weights.map((w) => bn(w, 0)).join(" / ")} — BTEB
          Probidhan থেকে যাচাইকৃত।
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
        Regulation {regBn} — {weights.map((w) => bn(w, 0)).join(" / ")}।
      </p>
    </div>
  );
}
