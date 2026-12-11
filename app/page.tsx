"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import LiveMeta from "@/components/LiveMeta";

/** Counts a stat number up when it scrolls into view (Bangla digits). */
function StatValue({ target, suffix }: { target: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState("০");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const finalText = target.toLocaleString("bn-BD") + suffix;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(finalText);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 1200;
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          setDisplay(
            Math.round(target * eased).toLocaleString("bn-BD") + suffix
          );
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target, suffix]);
  return (
    <b ref={ref} className="block font-display text-[28px] text-navy">
      {display}
    </b>
  );
}

type Tool = {
  icon: string;
  title: string;
  desc: string;
  href: string;
  ready: boolean;
};

const TOOLS: Tool[] = [
  {
    icon: "📊",
    title: "CGPA Calculator",
    desc: "SSC, HSC, ডিপ্লোমা আর BSc — BTEB Probidhan 2016 ও Regulation 2022 দুই নিয়মেই CGPA হিসাব করো।",
    href: "/cgpa-calculator",
    ready: true,
  },
  {
    icon: "📄",
    title: "CV Maker",
    desc: "ফ্রি-তে প্রফেশনাল CV বানাও, PDF ডাউনলোড করো, আর সেই CV দিয়ে মিলে যাওয়া জব খুঁজো।",
    href: "/cv-maker",
    ready: true,
  },
  {
    icon: "🎓",
    title: "Result Checker",
    desc: "Diploma, SSC, HSC আর BSc রেজাল্ট — রোল দিয়ে দেখো, PDF ডাউনলোড করো।",
    href: "/result",
    ready: true,
  },
  {
    icon: "💼",
    title: "Job Circular",
    desc: "চলমান সরকারি-বেসরকারি চাকরির বিজ্ঞপ্তি আর রিমোট জব — ডেডলাইন আর অফিসিয়াল লিংকসহ।",
    href: "/jobs",
    ready: true,
  },
  {
    icon: "🌍",
    title: "Scholarship",
    desc: "দেশি উপবৃত্তি আর বিদেশি স্কলারশিপ — যোগ্যতা আর ডেডলাইন অফিসিয়াল সাইট থেকে যাচাই করা।",
    href: "/scholarships",
    ready: true,
  },
  {
    icon: "📝",
    title: "Job Exam Prep",
    desc: "৩৬০টি MCQ, ১২টি লেভেল, ৩০ মিনিটের টাইমার — BCS ও ব্যাংক মডেল টেস্টসহ।",
    href: "/job-exam",
    ready: true,
  },
  {
    icon: "🗓️",
    title: "Routine Maker",
    desc: "নিজের পড়ার রুটিন বানাও, PDF ডাউনলোড করো — সম্পূর্ণ ফ্রি।",
    href: "/routine",
    ready: true,
  },
  {
    icon: "📚",
    title: "Free Courses",
    desc: "১৪টি যাচাই করা ফ্রি কোর্স আর ২৩টি NCTB বই — পড়ো আর ডাউনলোড করো।",
    href: "/courses",
    ready: true,
  },
  {
    icon: "🏛️",
    title: "ভর্তি তথ্য",
    desc: "বিশ্ববিদ্যালয় ভর্তির তথ্য আর GPA যোগ্যতা যাচাই — ২০২৫-২৬ সালের আসল নিয়ম অনুযায়ী।",
    href: "/admission",
    ready: true,
  },
];

const STATS = [
  { target: 12, suffix: "+", label: "চলমান চাকরি" },
  { target: 8, suffix: "", label: "বিদেশি স্কলারশিপ" },
  { target: 360, suffix: "", label: "MCQ প্রশ্ন" },
  { target: 14, suffix: "", label: "ফ্রি কোর্স" },
];

const WHY = [
  {
    title: "✓ যাচাইকৃত তথ্য",
    desc: "প্রতিটি তথ্য অফিসিয়াল উৎস (BTEB, BPSC, বাংলাদেশ ব্যাংক) থেকে যাচাই করা। ভুল তথ্য কখনো না।",
  },
  {
    title: "🔄 প্রতি সপ্তাহে আপডেট",
    desc: "নতুন চাকরি আর স্কলারশিপ প্রতি সোমবার যাচাই করে আপডেট করা হয় — ডেডলাইন মিস হবে না।",
  },
  {
    title: "🆓 সম্পূর্ণ ফ্রি",
    desc: "সব বেসিক টুল সবার জন্য ফ্রি। কোনো লুকানো চার্জ নেই।",
  },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOOLS;
    return TOOLS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <>
      {/* Hero */}
      <div className="pb-[30px] pt-14 text-center">
        <h1 className="animate-hero font-display text-[clamp(52px,9vw,104px)] font-extrabold leading-[1.02] tracking-[-0.02em]">
          Student
          <br />
          Tools<span className="text-accent">.</span>
        </h1>
        <p className="animate-hero-delay-1 mx-auto mt-[18px] max-w-[640px] text-[clamp(17px,2.4vw,21px)] leading-[1.6] text-muted">
          শিক্ষার্থীদের সব প্রয়োজনীয় টুল এক জায়গায় — চাকরি, স্কলারশিপ,
          রেজাল্ট, CGPA, CV আর পরীক্ষার প্রস্তুতি। সম্পূর্ণ ফ্রি।
        </p>

        <div className="animate-hero-delay-2 mx-auto mt-6 flex max-w-[560px] items-center rounded-full border border-white/90 bg-white/80 py-1.5 pl-[22px] pr-1.5 shadow-[0_12px_32px_rgba(23,59,112,0.12)] backdrop-blur-md">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="খুঁজুন — CGPA Calculator, CV Maker, চাকরি..."
            className="flex-1 bg-transparent font-bangla text-base text-ink outline-none placeholder:text-[#8a93b2]"
          />
          <span className="rounded-full bg-accent px-6 py-3 text-[15.5px] font-bold text-white">
            খুঁজো
          </span>
        </div>

        <div className="animate-hero-delay-3 mt-[26px] flex flex-wrap justify-center gap-3.5">
          <a
            href="#tools"
            className="inline-block rounded-full bg-navy px-[26px] py-3 text-[15.5px] font-bold text-white"
          >
            সব টুল দেখো
          </a>
          <Link
            href="/cgpa-calculator"
            className="inline-block rounded-full border border-navy/20 bg-white/75 px-[26px] py-3 text-[15.5px] font-bold text-navy"
          >
            CGPA হিসাব করো
          </Link>
        </div>

        <div className="animate-hero-delay-3 mb-2 mt-11 flex flex-wrap justify-center gap-4">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="rounded-[18px] border border-white/85 bg-white/65 px-[26px] py-4 text-center shadow-[0_8px_24px_rgba(23,59,112,0.08)] backdrop-blur-md"
            >
              <StatValue target={s.target} suffix={s.suffix} />
              <span className="text-sm text-muted">{s.label}</span>
            </div>
          ))}
        </div>
        <LiveMeta />
      </div>

      {/* Tools grid */}
      <section id="tools" className="pb-2.5 pt-11">
        <h2 className="text-center text-[clamp(28px,4.5vw,40px)] font-bold">
          Our Services
        </h2>
        <p className="mb-[30px] text-center text-[17px] text-muted">
          শিক্ষার্থীদের সবচেয়ে কাজের টুলগুলো — এক ক্লিকে ব্যবহার করো
        </p>
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-muted">
            “{query}” দিয়ে কোনো টুল পাওয়া যায়নি — অন্য কিছু লিখে দেখো।
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((tool) => (
              <div
                key={tool.title}
                className="glass rounded-[20px] p-6 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="mb-3.5 flex h-[46px] w-[46px] items-center justify-center rounded-[14px] bg-[#e7edff] text-[23px] text-navy">
                  {tool.icon}
                </div>
                <h3 className="mb-1.5 text-lg font-bold">{tool.title}</h3>
                <p className="min-h-[66px] text-sm leading-[1.55] text-muted">
                  {tool.desc}
                </p>
                {tool.ready ? (
                  <Link
                    href={tool.href}
                    className="text-sm font-bold text-accent"
                  >
                    ব্যবহার করো →
                  </Link>
                ) : (
                  <span className="text-sm font-bold text-[#8a93b2]">
                    শীঘ্রই আসছে
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Why */}
      <section className="pb-2.5 pt-11">
        <h2 className="text-center text-[clamp(28px,4.5vw,40px)] font-bold">
          কেন Student Tools?
        </h2>
        <p className="mb-[30px] text-center text-[17px] text-muted">
          শুধু সুন্দর না — তথ্যও সঠিক
        </p>
        <div className="grid grid-cols-1 gap-[18px] md:grid-cols-3">
          {WHY.map((w) => (
            <div key={w.title} className="glass rounded-[20px] p-6">
              <h3 className="mb-1.5 text-lg font-bold">{w.title}</h3>
              <p className="text-sm leading-[1.55] text-muted">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
