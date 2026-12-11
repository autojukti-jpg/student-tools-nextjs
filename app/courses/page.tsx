"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { courses as localCourses, type CourseItem } from "@/lib/site-data";
import { supabase } from "@/lib/supabase";

// ক্যাটাগরির Bangla নাম — `cat` ফিল্ড থেকে চিপ তৈরি হয়।
const CAT_LABELS: Record<string, string> = {
  programming: "প্রোগ্রামিং",
  ai: "AI ও ডেটা",
  english: "ইংরেজি",
  business: "ব্যবসা",
  design: "ডিজাইন",
};

function isCourseItem(v: unknown): v is CourseItem {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return typeof o.title === "string" && typeof o.url === "string";
}

const bn = (n: number) => n.toLocaleString("bn-BD");

export default function CoursesPage() {
  const [items, setItems] = useState<CourseItem[]>(localCourses);
  const [cat, setCat] = useState<string>("all");
  const [query, setQuery] = useState("");

  // Supabase `content_items` থেকে লাইভ ডেটা — না পেলে local fallback-ই থাকে।
  useEffect(() => {
    let cancelled = false;
    supabase
      .from("content_items")
      .select("category, sort_order, data")
      .eq("category", "courses")
      .order("sort_order", { ascending: true })
      .then(({ data, error }) => {
        if (cancelled || error || !data) return;
        const live = data.map((r) => r.data).filter(isCourseItem);
        if (live.length > 0) setItems(live);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => {
    const seen: string[] = [];
    for (const c of items) {
      if (c.cat && !seen.includes(c.cat)) seen.push(c.cat);
    }
    return seen;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((c) => {
      if (cat !== "all" && c.cat !== cat) return false;
      if (!q) return true;
      const hay = `${c.title} ${c.org ?? ""} ${c.search ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, cat, query]);

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        ফ্রি কোর্স
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        বিশ্বের সেরা বিশ্ববিদ্যালয়গুলোর ফ্রি অনলাইন কোর্স — প্রোগ্রামিং, AI,
        ইংরেজি, ব্যবসা আর ডিজাইন। সবগুলোই ফ্রি, Class Central থেকে যাচাই করা।
      </p>

      {/* খোঁজা */}
      <div className="glass mt-8 rounded-[20px] p-5 sm:p-6">
        <label htmlFor="course-search" className="block text-[15px] font-bold">
          কোর্স খোঁজো
        </label>
        <input
          id="course-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="যেমন: Python, Machine Learning, ইংরেজি…"
          className="mt-2 w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-accent"
        />

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCat("all")}
            className={`rounded-full px-4 py-2 text-[14px] font-bold ${
              cat === "all"
                ? "bg-navy text-white"
                : "border border-navy/20 bg-white/75 text-navy"
            }`}
          >
            সব ({bn(items.length)})
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`rounded-full px-4 py-2 text-[14px] font-bold ${
                cat === c
                  ? "bg-navy text-white"
                  : "border border-navy/20 bg-white/75 text-navy"
              }`}
            >
              {CAT_LABELS[c] ?? c}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-[15px] font-bold text-muted">
        {filtered.length > 0
          ? `${bn(filtered.length)}টি কোর্স পাওয়া গেছে`
          : "কোনো কোর্স পাওয়া যায়নি"}
      </p>

      {filtered.length === 0 ? (
        <div className="glass mt-4 rounded-[20px] p-8 text-center">
          <p className="text-[17px] text-muted">
            এই খোঁজে কোনো কোর্স মিললো না — অন্য ক্যাটাগরি বা খোঁজার শব্দ বদলে
            দেখো।
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {filtered.map((c) => (
            <article
              key={c.url}
              className="glass flex flex-col rounded-[20px] p-6"
            >
              <div className="flex flex-wrap items-center gap-2">
                {c.meta && (
                  <span className="rounded-full bg-navy/10 px-3 py-1 text-[13px] font-bold text-navy">
                    {c.meta}
                  </span>
                )}
                {c.free && (
                  <span className="rounded-full bg-accent/10 px-3 py-1 text-[13px] font-bold text-accent">
                    {c.free}
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-[19px] font-bold leading-snug">
                {c.title}
              </h2>
              {c.org && (
                <p className="mt-1 text-[15px] font-semibold text-muted">
                  {c.org}
                </p>
              )}
              {c.desc && (
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">
                  {c.desc}
                </p>
              )}
              <a
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block self-start rounded-full bg-navy px-5 py-2.5 text-[15px] font-bold text-white"
              >
                {c.linkText ?? "কোর্স দেখো →"}
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
