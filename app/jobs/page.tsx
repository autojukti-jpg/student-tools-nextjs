"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  jobs as fallbackJobs,
  remoteDeshi as fallbackDeshi,
  remoteBideshi as fallbackBideshi,
  type JobItem,
} from "@/lib/site-data";

// Bangla সংখ্যা
const bn = (n: number, digits = 0) =>
  n.toLocaleString("bn-BD", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

const stripTags = (s: string) => s.replace(/<[^>]*>/g, "").trim();

// ডেডলাইন পর্যন্ত কত বাকি — Bangla লেখা; পেরিয়ে গেলে null
function countdown(deadline?: string | null): string | null {
  if (!deadline) return null;
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return null;
  const days = Math.floor(diff / 86_400_000);
  if (days > 0) return `আর ${bn(days)} দিন বাকি`;
  const hours = Math.floor(diff / 3_600_000);
  if (hours > 0) return `আর ${bn(hours)} ঘণ্টা বাকি`;
  return "আজই শেষ দিন";
}

const isExpired = (j: JobItem) =>
  !!j.deadline && new Date(j.deadline).getTime() < Date.now();

// ডেডলাইন কাছে যেটা আগে, সেটা আগে; ডেডলাইন নেই এমন কার্ড সবার শেষে
const byDeadline = (a: JobItem, b: JobItem) => {
  const ta = a.deadline ? new Date(a.deadline).getTime() : Infinity;
  const tb = b.deadline ? new Date(b.deadline).getTime() : Infinity;
  return ta - tb;
};

function asJobArray(v: unknown): JobItem[] {
  if (!Array.isArray(v)) return [];
  return v.filter(
    (x): x is JobItem =>
      typeof x === "object" && x !== null && typeof (x as JobItem).title === "string",
  );
}

function JobCard({ job }: { job: JobItem }) {
  const left = countdown(job.deadline);
  const apply = job.links?.[0];
  // desc সাধারণত string, তবে পোর্টাল কার্ডে { style, html } অবজেক্ট
  const descRaw = job.desc as unknown;
  const descText =
    typeof descRaw === "string"
      ? descRaw
      : descRaw && typeof descRaw === "object"
        ? stripTags((descRaw as { html?: string }).html ?? "")
        : "";
  return (
    <article className="glass rounded-[20px] p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[19px] font-bold leading-snug text-ink">
            {job.title}
          </h3>
          {job.org && (
            <p className="mt-1 text-[15px] font-semibold text-muted">{job.org}</p>
          )}
        </div>
        {left ? (
          <span className="shrink-0 rounded-full bg-navy px-3.5 py-1.5 text-sm font-bold text-white">
            ⏳ {left}
          </span>
        ) : job.portalTag ? (
          <span className="shrink-0 rounded-full bg-accent/10 px-3.5 py-1.5 text-sm font-bold text-navy">
            {job.portalTag}
          </span>
        ) : null}
      </div>

      {job.unverified && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-800">
          {job.unverified}
        </p>
      )}

      {descText && <p className="mt-3 text-[15px] leading-relaxed text-muted">{descText}</p>}

      {job.facts && job.facts.length > 0 && (
        <dl className="mt-4 space-y-2">
          {job.facts.map((f, i) => (
            <div key={i} className="flex gap-2 text-[15px] leading-relaxed">
              <dt className="shrink-0 font-bold text-navy">{f.k}:</dt>
              <dd className="text-ink">{f.v}</dd>
            </div>
          ))}
        </dl>
      )}

      {job.note?.html && (
        <p className="mt-4 rounded-xl bg-white/60 px-3.5 py-2.5 text-sm leading-relaxed text-muted">
          {stripTags(job.note.html)}
        </p>
      )}

      {job.steps && job.steps.length > 0 && (
        <div className="mt-4">
          <p className="text-[15px] font-bold text-navy">
            {stripTags(job.stepsTitle ?? "📝 কীভাবে আবেদন করবে — ধাপে ধাপে")}
          </p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed text-ink">
            {job.steps.map((s, i) => (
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
        {job.links?.slice(1).map((l, i) => (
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

      {job.source && (
        <p className="mt-4 text-[13px] leading-relaxed text-muted">{job.source}</p>
      )}
    </article>
  );
}

export default function JobsPage() {
  const [circulars, setCirculars] = useState<JobItem[]>(fallbackJobs);
  const [deshi, setDeshi] = useState<JobItem[]>(fallbackDeshi);
  const [bideshi, setBideshi] = useState<JobItem[]>(fallbackBideshi);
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
      const byCat = new Map<string, JobItem[]>();
      for (const row of data as { category: string; data: unknown }[]) {
        const items = asJobArray(row.data);
        if (items.length === 0) continue;
        byCat.set(row.category, [...(byCat.get(row.category) ?? []), ...items]);
      }
      const liveJobs = byCat.get("jobs");
      const liveRemote = byCat.get("remoteJobs");
      if (!liveJobs && !liveRemote) return;
      if (liveJobs) setCirculars(liveJobs);
      if (liveRemote) {
        // org-এ "বিদেশি রিমোট" লেখা থাকলে বিদেশি, নইলে দেশি
        setDeshi(liveRemote.filter((j) => !(j.org ?? "").includes("বিদেশি")));
        setBideshi(liveRemote.filter((j) => (j.org ?? "").includes("বিদেশি")));
      }
      setUsingLive(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const active = circulars.filter((j) => !isExpired(j)).sort(byDeadline);
  const activeDeshi = deshi.filter((j) => !isExpired(j));
  const activeBideshi = bideshi.filter((j) => !isExpired(j));

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        চাকরির বিজ্ঞপ্তি
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        এই মাসের যাচাই করা সরকারি-বেসরকারি চাকরির বিজ্ঞপ্তি — শুধু অফিসিয়াল
        নোটিশ থেকে নেওয়া। ডেডলাইন পেরিয়ে গেলেই কার্ডটা এখান থেকে অটো সরে যায়।
        নিচে আছে দেশি ও বিদেশি রিমোট জব।
      </p>
      <p className="mt-2 text-sm text-muted">
        {usingLive ? "লাইভ তথ্য (Supabase)" : "অফলাইন তথ্য"} · শেষ যাচাই: ৮
        ডিসেম্বর ২০২৬
      </p>

      <h2 className="mt-10 text-2xl font-bold text-navy">
        📋 চলমান বিজ্ঞপ্তি ({bn(active.length)}টি)
      </h2>
      {active.length === 0 ? (
        <p className="glass mt-4 rounded-[20px] p-6 text-[15px] text-muted">
          এই মুহূর্তে চলমান কোনো বিজ্ঞপ্তি পাওয়া যায়নি — নতুন বিজ্ঞপ্তি এলে
          এখানে দেখা যাবে।
        </p>
      ) : (
        <div className="mt-4 space-y-5">
          {active.map((j, i) => (
            <JobCard key={j.bookmark?.id ?? `${j.title}-${i}`} job={j} />
          ))}
        </div>
      )}

      <h2 className="mt-12 text-2xl font-bold text-navy">💻 রিমোট চাকরি</h2>

      <h3 className="mt-6 text-xl font-bold text-ink">
        🇧🇩 দেশি রিমোট জব ({bn(activeDeshi.length)}টি)
      </h3>
      {activeDeshi.length === 0 ? (
        <p className="glass mt-3 rounded-[20px] p-6 text-[15px] text-muted">
          এখন কোনো দেশি রিমোট জব খোলা নেই।
        </p>
      ) : (
        <div className="mt-3 space-y-5">
          {activeDeshi.map((j, i) => (
            <JobCard key={j.bookmark?.id ?? `d-${i}`} job={j} />
          ))}
        </div>
      )}
      <p className="mt-4 text-sm leading-relaxed text-muted">
        আরও দেশি রিমোট job পেতে <b>Bdjobs</b>-এ গিয়ে &quot;work from home&quot;
        লিখে search করো — সেখানে work-from-home filter আছে।
      </p>

      <h3 className="mt-10 text-xl font-bold text-ink">
        🌍 বিদেশি রিমোট জব ({bn(activeBideshi.length)}টি)
      </h3>
      {activeBideshi.length === 0 ? (
        <p className="glass mt-3 rounded-[20px] p-6 text-[15px] text-muted">
          এখন কোনো বিদেশি রিমোট জব খোলা নেই।
        </p>
      ) : (
        <div className="mt-3 space-y-5">
          {activeBideshi.map((j, i) => (
            <JobCard key={j.bookmark?.id ?? `b-${i}`} job={j} />
          ))}
        </div>
      )}
    </div>
  );
}
