"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ExamRunner from "@/components/ExamRunner";

const bn = (n: number) => n.toLocaleString("bn-BD");

// লেভেল ১ সবচেয়ে সহজ, লেভেল ১০ সবচেয়ে কঠিন; ১১ ও ১২ মডেল টেস্ট।
const LEVEL_INFO: { level: number; label: string; hint: string }[] = [
  { level: 1, label: "লেভেল ১", hint: "খুব সহজ" },
  { level: 2, label: "লেভেল ২", hint: "সহজ" },
  { level: 3, label: "লেভেল ৩", hint: "সহজ–মাঝারি" },
  { level: 4, label: "লেভেল ৪", hint: "মাঝারি" },
  { level: 5, label: "লেভেল ৫", hint: "মাঝারি" },
  { level: 6, label: "লেভেল ৬", hint: "মাঝারি–কঠিন" },
  { level: 7, label: "লেভেল ৭", hint: "কঠিন" },
  { level: 8, label: "লেভেল ৮", hint: "কঠিন" },
  { level: 9, label: "লেভেল ৯", hint: "খুব কঠিন" },
  { level: 10, label: "লেভেল ১০", hint: "সবচেয়ে কঠিন" },
  { level: 11, label: "লেভেল ১১", hint: "BCS মডেল টেস্ট" },
  { level: 12, label: "লেভেল ১২", hint: "Bank মডেল টেস্ট" },
];

export default function JobExamPage() {
  const [chosenLevel, setChosenLevel] = useState<number | null>(null);
  const [bestScores, setBestScores] = useState<Record<number, number>>({});

  // প্রতিটি লেভেলের সেরা স্কোর (এই ডিভাইসে সংরক্ষিত) কার্ডে দেখাই।
  useEffect(() => {
    try {
      const scores: Record<number, number> = {};
      for (let l = 1; l <= 12; l++) {
        const saved = window.localStorage.getItem(`st_best_score_L${l}`);
        if (saved !== null) scores[l] = Number(saved);
      }
      setBestScores(scores);
    } catch {
      // localStorage না থাকলে সেরা স্কোর দেখানো যাবে না।
    }
  }, [chosenLevel]);

  const chosenInfo = LEVEL_INFO.find((l) => l.level === chosenLevel);

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        চাকরি পরীক্ষা প্রস্তুতি
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        বিগত চাকরি পরীক্ষার গুরুত্বপূর্ণ বিষয় থেকে ১২টি লেভেল, মোট ৩৬০টি MCQ —
        প্রতিটি প্রশ্নের ব্যাখ্যা ও উৎসসহ। প্রতিটি লেভেলে ৩০টি প্রশ্ন, সময় ৩০
        মিনিট।
      </p>

      {chosenLevel === null ? (
        <>
          <p className="mt-6 text-[15px] font-bold text-navy">
            লেভেল ১ খুব সহজ থেকে লেভেল ১০ সবচেয়ে কঠিন — ধাপে ধাপে এগিয়ে যাও।
            লেভেল ১১ BCS আর লেভেল ১২ Bank মডেল টেস্ট।
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {LEVEL_INFO.map(({ level, label, hint }) => (
              <button
                key={level}
                type="button"
                onClick={() => setChosenLevel(level)}
                className="glass rounded-[20px] p-5 text-left transition hover:border-accent/60 hover:shadow-lg"
              >
                <p className="text-[19px] font-bold text-navy">{label}</p>
                <p className="mt-1 text-[14px] font-bold text-muted">{hint}</p>
                <p className="mt-2 text-[14px] text-muted">
                  {bn(30)}টি প্রশ্ন • {bn(30)} মিনিট
                </p>
                {bestScores[level] !== undefined && (
                  <p className="mt-2 rounded-full bg-accent/10 px-3 py-1 text-[13px] font-bold text-accent">
                    সেরা স্কোর: {bn(bestScores[level])}/{bn(30)}
                  </p>
                )}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setChosenLevel(null)}
            className="mt-6 rounded-full bg-white/70 px-5 py-2.5 text-[15px] font-bold text-navy shadow-sm"
          >
            ← অন্য লেভেল বেছে নাও
          </button>
          <div className="mt-6">
            <ExamRunner
              key={chosenLevel}
              level={chosenLevel}
              title={`${chosenInfo?.label} — ${chosenInfo?.hint}`}
            />
          </div>
        </>
      )}
    </div>
  );
}
