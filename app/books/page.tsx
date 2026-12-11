"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { books as localBooks, type BookItem } from "@/lib/site-data";
import { supabase } from "@/lib/supabase";

// শ্রেণির Bangla নাম — `bclass` ফিল্ড থেকে চিপ তৈরি হয়।
const CLASS_LABELS: Record<string, string> = {
  ssc: "SSC · নবম-দশম",
  hsc: "HSC · একাদশ-দ্বাদশ",
};

function isBookItem(v: unknown): v is BookItem {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return typeof o.title === "string" && typeof o.url === "string";
}

const bn = (n: number) => n.toLocaleString("bn-BD");

export default function BooksPage() {
  const [items, setItems] = useState<BookItem[]>(localBooks);
  const [bclass, setBclass] = useState<string>("all");
  const [query, setQuery] = useState("");

  // Supabase `content_items` থেকে লাইভ ডেটা — না পেলে local fallback-ই থাকে।
  useEffect(() => {
    let cancelled = false;
    supabase
      .from("content_items")
      .select("category, sort_order, data")
      .eq("category", "books")
      .order("sort_order", { ascending: true })
      .then(({ data, error }) => {
        if (cancelled || error || !data) return;
        const live = data.map((r) => r.data).filter(isBookItem);
        if (live.length > 0) setItems(live);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const classes = useMemo(() => {
    const seen: string[] = [];
    for (const b of items) {
      if (b.bclass && !seen.includes(b.bclass)) seen.push(b.bclass);
    }
    return seen;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((b) => {
      if (bclass !== "all" && b.bclass !== bclass) return false;
      if (!q) return true;
      const hay = `${b.title} ${b.search ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, bclass, query]);

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        NCTB বই
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        NCTB-র অফিসিয়াল পাঠ্যবই — SSC (নবম-দশম) আর HSC (একাদশ-দ্বাদশ)
        শ্রেণির বইগুলো ফ্রি ডাউনলোড করো।
      </p>

      {/* খোঁজা */}
      <div className="glass mt-8 rounded-[20px] p-5 sm:p-6">
        <label htmlFor="book-search" className="block text-[15px] font-bold">
          বই খোঁজো
        </label>
        <input
          id="book-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="যেমন: গণিত, English, রসায়ন…"
          className="mt-2 w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-accent"
        />

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBclass("all")}
            className={`rounded-full px-4 py-2 text-[14px] font-bold ${
              bclass === "all"
                ? "bg-navy text-white"
                : "border border-navy/20 bg-white/75 text-navy"
            }`}
          >
            সব ({bn(items.length)})
          </button>
          {classes.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setBclass(c)}
              className={`rounded-full px-4 py-2 text-[14px] font-bold ${
                bclass === c
                  ? "bg-navy text-white"
                  : "border border-navy/20 bg-white/75 text-navy"
              }`}
            >
              {CLASS_LABELS[c] ?? c.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-[15px] font-bold text-muted">
        {filtered.length > 0
          ? `${bn(filtered.length)}টি বই পাওয়া গেছে`
          : "কোনো বই পাওয়া যায়নি"}
      </p>

      {filtered.length === 0 ? (
        <div className="glass mt-4 rounded-[20px] p-8 text-center">
          <p className="text-[17px] text-muted">
            এই খোঁজে কোনো বই মিললো না — অন্য শ্রেণি বা খোঁজার শব্দ বদলে দেখো।
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((b) => (
            <article
              key={b.url}
              className="glass flex flex-col rounded-[20px] p-6"
            >
              {b.meta && (
                <span className="self-start rounded-full bg-navy/10 px-3 py-1 text-[13px] font-bold text-navy">
                  {b.meta}
                </span>
              )}
              <h2 className="mt-3 text-[19px] font-bold leading-snug">
                {b.title}
              </h2>
              {b.desc && (
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">
                  {b.desc}
                </p>
              )}
              <a
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block self-start rounded-full bg-navy px-5 py-2.5 text-[15px] font-bold text-white"
              >
                {b.linkText ?? "⬇ ডাউনলোড"}
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
