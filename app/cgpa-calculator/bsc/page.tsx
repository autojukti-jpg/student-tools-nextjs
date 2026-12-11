"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

/*
 * BSc (জাতীয় বিশ্ববিদ্যালয় Honours) CGPA Calculator — ক্রেডিট-ওজন পদ্ধতি।
 * NU CGPA = Σ(বছরের GPA × সেই বছরের ক্রেডিট) ÷ Σ(ক্রেডিট)।
 * প্রতি বছরের GPA-ই আগে থেকে ক্রেডিট-ওজন করা থাকে; এখানে বছরের GPA
 * আর ক্রেডিট বসালেই CGPA বের হয়। বছরের নির্দিষ্ট ওজন (যেমন ২০/২৫/২৫/৩০)
 * ব্যবহার করা হয় না — অফিসিয়াল পদ্ধতি ক্রেডিট-ওজন।
 * খালি বছর হিসাবে ধরা হয় না, শূন্য হিসেবেও না।
 */

const bn = (n: number, digits = 2) =>
  n.toLocaleString("bn-BD", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

const YEARS = ["১ম বর্ষ", "২য় বর্ষ", "৩য় বর্ষ", "৪র্থ বর্ষ"] as const;

export default function BscCgpaPage() {
  // প্রতি বছরের GPA আর ক্রেডিট — খালি মানে বছর এখনো শেষ হয়নি।
  const [gpas, setGpas] = useState<string[]>(Array(4).fill(""));
  const [credits, setCredits] = useState<string[]>(Array(4).fill(""));

  const result = useMemo(() => {
    let qualityPoints = 0;
    let totalCredits = 0;
    let done = 0;
    const rows: {
      year: string;
      gpa: number;
      credits: number;
      qp: number;
    }[] = [];
    let incomplete = 0;
    gpas.forEach((rawG, i) => {
      const g = parseFloat(rawG);
      const c = parseFloat(credits[i]);
      const hasG = !Number.isNaN(g) && g >= 0 && g <= 4;
      const hasC = !Number.isNaN(c) && c > 0;
      if (hasG && hasC) {
        qualityPoints += g * c;
        totalCredits += c;
        done += 1;
        rows.push({ year: YEARS[i], gpa: g, credits: c, qp: g * c });
      } else if (hasG || hasC) {
        // GPA দিয়েছে কিন্তু ক্রেডিট দেয়নি (বা উল্টো) — বছরটা হিসাবে ধরিনি।
        incomplete += 1;
      }
    });
    return {
      done,
      incomplete,
      rows,
      qualityPoints,
      totalCredits,
      cgpa: totalCredits > 0 ? qualityPoints / totalCredits : null,
    };
  }, [gpas, credits]);

  const setGpa = (i: number, value: string) => {
    if (value !== "" && (Number(value) < 0 || Number(value) > 4)) return;
    const next = [...gpas];
    next[i] = value;
    setGpas(next);
  };

  const setCredit = (i: number, value: string) => {
    if (value !== "" && Number(value) < 0) return;
    const next = [...credits];
    next[i] = value;
    setCredits(next);
  };

  const reset = () => {
    setGpas(Array(4).fill(""));
    setCredits(Array(4).fill(""));
  };

  return (
    <div className="pb-10 pt-10">
      <Link href="/cgpa-calculator" className="text-sm font-bold text-accent">
        ← CGPA Calculator
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        BSc CGPA Calculator — জাতীয় বিশ্ববিদ্যালয়
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        Honours CGPA হিসাব করো — প্রতি বছরের GPA আর সেই বছরের ক্রেডিট
        বসাও। CGPA বের হবে ক্রেডিট-ওজন পদ্ধতিতে: প্রতি বছরের GPA-কে তার
        ক্রেডিট দিয়ে গুণ করে যোগ করা হয়।
      </p>

      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <p className="text-[15px] font-bold">
          NU Honours — ৪ বছর, ক্রেডিট-ওজন পদ্ধতি
        </p>
        <p className="mt-2 text-sm text-muted">
          ক্রেডিট তোমার মার্কশিট থেকে নাও — অফিসিয়াল মার্কশিটই চূড়ান্ত।
          Honours ডিগ্রির জন্য সর্বনিম্ন ১৪০ ক্রেডিট লাগে (NU Regulation
          2025)।
        </p>

        <div className="mt-6 flex flex-col gap-4">
          {YEARS.map((year, i) => (
            <div
              key={year}
              className="grid grid-cols-[1fr_1fr] gap-4 sm:grid-cols-[140px_1fr_1fr]"
            >
              <span className="col-span-2 flex items-center text-[15px] font-bold sm:col-span-1">
                {year}
              </span>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-muted">
                  বছরের GPA (০–৪.০০)
                </span>
                <input
                  type="number"
                  min={0}
                  max={4}
                  step={0.01}
                  inputMode="decimal"
                  value={gpas[i]}
                  onChange={(e) => setGpa(i, e.target.value)}
                  placeholder="যেমন ৩.৫০"
                  className="w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 font-display text-[17px] text-ink outline-none focus:border-accent"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-muted">
                  বছরের ক্রেডিট
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={credits[i]}
                  onChange={(e) => setCredit(i, e.target.value)}
                  placeholder="যেমন ৩৬"
                  className="w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 font-display text-[17px] text-ink outline-none focus:border-accent"
                />
              </label>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-full border border-navy/20 bg-white/75 px-5 py-2 text-sm font-bold text-navy"
        >
          সব মুছে ফেলো
        </button>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 text-center sm:p-8">
        {result.cgpa === null ? (
          <p className="text-[17px] text-muted">
            অন্তত একটি বছরের GPA আর ক্রেডিট দুটোই বসালে এখানে CGPA দেখা
            যাবে।
          </p>
        ) : (
          <>
            <p className="text-[15px] text-muted">
              সম্পন্ন বছর: {bn(result.done, 0)}/৪ · মোট ক্রেডিট:{" "}
              {bn(result.totalCredits, 0)} · মোট কোয়ালিটি পয়েন্ট:{" "}
              {bn(result.qualityPoints)}
            </p>
            <p className="mt-1 font-display text-[56px] font-extrabold leading-none text-navy">
              {bn(result.cgpa)}
            </p>
            <p className="mt-2 text-[15px] text-muted">
              {result.done < 4
                ? "এটা এখন পর্যন্ত সম্পন্ন বছরের ভিত্তিতে হিসাব — চূড়ান্ত CGPA পেতে ৪ বছরের GPA আর ক্রেডিট লাগবে।"
                : "৪ বছরের ভিত্তিতে চূড়ান্ত CGPA।"}
            </p>
            {result.totalCredits > 0 && result.totalCredits < 140 && (
              <p className="mt-2 text-[14px] text-muted">
                মোট ক্রেডিট ১৪০-এর কম — Honours ডিগ্রির জন্য সর্বনিম্ন ১৪০
                ক্রেডিট লাগে, তাই এটা আংশিক হিসাব হতে পারে।
              </p>
            )}
          </>
        )}
        {result.incomplete > 0 && (
          <p className="mt-3 text-[14px] text-muted">
            {bn(result.incomplete, 0)}টি বছরে GPA বা ক্রেডিটের একটা বাকি
            আছে — সেই বছরটা হিসাবে ধরা হয়নি। দুটোই বসালে ধরবে।
          </p>
        )}
      </div>

      {result.rows.length > 0 && (
        <div className="glass mt-6 rounded-[20px] p-6">
          <p className="text-[15px] font-bold">হিসাবের বিবরণ</p>
          <div className="mt-3 flex flex-col gap-2">
            {result.rows.map((r) => (
              <p
                key={r.year}
                className="flex flex-wrap justify-between gap-2 text-[14.5px] text-muted"
              >
                <span>{r.year}</span>
                <span>
                  {bn(r.gpa)} × {bn(r.credits, 0)} ক্রেডিট ={" "}
                  <span className="font-bold text-ink">{bn(r.qp)}</span>
                </span>
              </p>
            ))}
            <p className="flex flex-wrap justify-between gap-2 border-t border-navy/15 pt-2 text-[14.5px] font-bold">
              <span>CGPA</span>
              <span>
                {bn(result.qualityPoints)} ÷ {bn(result.totalCredits, 0)}{" "}
                = {result.cgpa !== null ? bn(result.cgpa) : "—"}
              </span>
            </p>
          </div>
        </div>
      )}

      <p className="mt-4 text-sm leading-relaxed text-muted">
        CGPA = Σ(বছরের GPA × ক্রেডিট) ÷ Σ(ক্রেডিট)। শুধু GPA আর ক্রেডিট
        দুটোই দেওয়া বছর হিসাবে ধরা হয় — খালি বছর কখনো শূন্য হিসেবে ধরা
        হয় না। বছরের নির্দিষ্ট ওজন নয়, ক্রেডিটই ওজন। অফিসিয়াল তথ্যের
        জন্য{" "}
        <a
          href="https://nu.ac.bd"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-accent"
        >
          nu.ac.bd
        </a>{" "}
        দেখো — মার্কশিটের ক্রেডিটই চূড়ান্ত।
      </p>
    </div>
  );
}
