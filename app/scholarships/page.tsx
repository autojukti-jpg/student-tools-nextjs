"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  scholarships as fallbackLocal,
  foreignScholarships as fallbackForeign,
  type ScholarshipItem,
} from "@/lib/site-data";

const bn = (n: number, digits = 0) =>
  n.toLocaleString("bn-BD", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

const stripTags = (s: string) => s.replace(/<[^>]*>/g, "").trim();

const isExpired = (s: ScholarshipItem) =>
  !!s.deadline && new Date(s.deadline).getTime() < Date.now();

function asScholarshipArray(v: unknown): ScholarshipItem[] {
  if (!Array.isArray(v)) return [];
  return v.filter(
    (x): x is ScholarshipItem =>
      typeof x === "object" &&
      x !== null &&
      (typeof (x as ScholarshipItem).title === "string" ||
        typeof (x as ScholarshipItem).name === "string"),
  );
}

function LocalScholarshipCard({ item }: { item: ScholarshipItem }) {
  const expired = isExpired(item);
  const apply = item.links?.[0];
  return (
    <article className="glass rounded-[20px] p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[19px] font-bold leading-snug text-ink">
            {item.title}
          </h3>
          {item.org && (
            <p className="mt-1 text-[15px] font-semibold text-muted">{item.org}</p>
          )}
        </div>
        {expired ? (
          <span className="shrink-0 rounded-full bg-red-600 px-3.5 py-1.5 text-sm font-bold text-white">
            ⛔ ডেডলাইন শেষ
          </span>
        ) : null}
      </div>

      {expired && (
        <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-800">
          এই উপবৃত্তির আবেদনের ডেডলাইন শেষ হয়ে গেছে। পরেরবারের বিজ্ঞপ্তি এলে
          এখানে আপডেট করা হবে — স্কলারশিপ অ্যালার্টে সাইনআপ করে রাখলে খবর
          পাবে।
        </p>
      )}

      {item.facts && item.facts.length > 0 && (
        <dl className="mt-4 space-y-2">
          {item.facts.map((f, i) => (
            <div key={i} className="flex gap-2 text-[15px] leading-relaxed">
              <dt className="shrink-0 font-bold text-navy">{f.k}:</dt>
              <dd className="text-ink">{f.v}</dd>
            </div>
          ))}
        </dl>
      )}

      {item.note?.html && (
        <p className="mt-4 rounded-xl bg-white/60 px-3.5 py-2.5 text-sm leading-relaxed text-muted">
          {stripTags(item.note.html)}
        </p>
      )}

      {item.steps && item.steps.length > 0 && (
        <div className="mt-4">
          <p className="text-[15px] font-bold text-navy">
            {stripTags(item.stepsTitle ?? "📝 কীভাবে আবেদন করবে — ধাপে ধাপে")}
          </p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-ink">
            {item.steps.map((s, i) => (
              <li key={i}>{stripTags(s)}</li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        {apply && (
          <a
            href={apply.href}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-navy px-5 py-2.5 text-[15px] font-bold text-white"
          >
            {stripTags(apply.text)}
          </a>
        )}
        {item.links?.slice(1).map((l, i) => (
          <a
            key={i}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-navy/20 bg-white/75 px-5 py-2.5 text-[15px] font-bold text-navy"
          >
            {stripTags(l.text)}
          </a>
        ))}
      </div>

      {item.source && (
        <p className="mt-4 text-[13px] leading-relaxed text-muted">{item.source}</p>
      )}
    </article>
  );
}

export default function ScholarshipsPage() {
  const [local, setLocal] = useState<ScholarshipItem[]>(fallbackLocal);
  const [foreign, setForeign] = useState<ScholarshipItem[]>(fallbackForeign);
  const [usingLive, setUsingLive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("content_items")
        .select("category, sort_order, data")
        .order("category")
        .order("sort_order");
      if (cancelled || error || !data || data.length === 0) return;
      const byCat = new Map<string, ScholarshipItem[]>();
      for (const row of data as { category: string; data: unknown }[]) {
        const items = asScholarshipArray(row.data);
        if (items.length === 0) continue;
        byCat.set(row.category, [...(byCat.get(row.category) ?? []), ...items]);
      }
      const liveLocal = byCat.get("scholarships");
      const liveForeign = byCat.get("foreignScholarships");
      if (!liveLocal && !liveForeign) return;
      if (liveLocal) setLocal(liveLocal);
      if (liveForeign) setForeign(liveForeign);
      setUsingLive(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        স্কলারশিপ
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        দেশি উপবৃত্তি আর বিদেশি স্কলারশিপ — সব তথ্য অফিসিয়াল সূত্র থেকে
        যাচাই করা।
      </p>
      <p className="mt-2 text-sm text-muted">
        {usingLive ? "লাইভ তথ্য (Supabase)" : "অফলাইন তথ্য"} · শেষ যাচাই: ৮
        ডিসেম্বর ২০২৬
      </p>

      <h2 className="mt-10 text-2xl font-bold text-navy">
        🇧🇩 দেশি উপবৃত্তি ({bn(local.length)}টি)
      </h2>
      {local.length === 0 ? (
        <p className="glass mt-4 rounded-[20px] p-6 text-[15px] text-muted">
          এখন কোনো দেশি উপবৃত্তির তথ্য পাওয়া যায়নি।
        </p>
      ) : (
        <div className="mt-4 space-y-5">
          {local.map((s, i) => (
            <LocalScholarshipCard
              key={s.bookmark?.id ?? `${s.title}-${i}`}
              item={s}
            />
          ))}
        </div>
      )}

      <h2 className="mt-12 text-2xl font-bold text-navy">
        🌍 বিদেশি স্কলারশিপ ({bn(foreign.length)}টি)
      </h2>
      <p className="mt-2 max-w-[640px] text-[15px] leading-relaxed text-muted">
        যোগ্যতা আর ডেডলাইন অফিসিয়াল সাইটে দেখে নাও — প্রতিটা স্কলারশিপের
        শর্ত আলাদা।
      </p>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        {foreign.map((f, i) => (
          <article
            key={f.bookmark?.id ?? `${f.name}-${i}`}
            className="glass rounded-[20px] p-6"
          >
            <h3 className="text-[19px] font-bold leading-snug text-ink">
              {f.name ?? f.title}
            </h3>
            {f.place && (
              <p className="mt-1 text-[15px] font-semibold text-muted">
                📍 {f.place}
              </p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-muted">
              যোগ্যতা আর ডেডলাইন অফিসিয়াল সাইটে দেখে নাও।
            </p>
            {f.url && (
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block rounded-full bg-navy px-5 py-2.5 text-[15px] font-bold text-white"
              >
                {stripTags(f.go ?? "অফিসিয়াল সাইট →")}
              </a>
            )}
          </article>
        ))}
      </div>

      <div className="glass mt-10 rounded-[20px] p-6">
        <h3 className="text-lg font-bold text-navy">🔔 নতুন স্কলারশিপ এলে খবর পেতে চাও?</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          তোমার লেভেল আর পছন্দ অনুযায়ী স্কলারশিপ মিলিয়ে দেবে — ইমেইলে খবর
          পেতে সাইনআপ করে রাখো।
        </p>
        <Link
          href="/scholarship-alerts"
          className="mt-4 inline-block rounded-full bg-navy px-5 py-2.5 text-[15px] font-bold text-white"
        >
          স্কলারশিপ অ্যালার্ট সেট করো →
        </Link>
      </div>
    </div>
  );
}
