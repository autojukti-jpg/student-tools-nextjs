"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KIND_LABEL, TOOLS, searchSite } from "@/components/Header";
import type { SearchHit } from "@/components/Header";

// সাইটটি GitHub Pages-এ /student-tools-nextjs basePath-এর নিচে চলে
// (dev-এও basePath প্রযোজ্য), তাই exam-data.json-এর পথে prefix লাগে।
const EXAM_DATA_URL = "/student-tools-nextjs/exam-data.json";

// exam-data.json-এ topic-গুলো ইংরেজিতে থাকে — পাশে বাংলা নাম দেখানোর জন্য।
const TOPIC_BN: Record<string, string> = {
  Bangla: "বাংলা",
  English: "ইংরেজি",
  Math: "গণিত",
  "Bangladesh Affairs": "বাংলাদেশ বিষয়াবলি",
  "International Affairs": "আন্তর্জাতিক বিষয়াবলি",
  "General Science": "সাধারণ বিজ্ঞান",
  ICT: "তথ্য ও যোগাযোগ প্রযুক্তি",
  "Mental Ability": "মানসিক দক্ষতা",
};

const POPULAR = ["CGPA", "চাকরি", "স্কলারশিপ", "রেজাল্ট", "BCS"];

interface TopicCount {
  topic: string;
  label: string;
  count: number;
}

const bnNum = (n: number) => n.toLocaleString("bn-BD");

function ResultCard({ hit }: { hit: SearchHit }) {
  const inner = (
    <>
      <span className="inline-block rounded-full bg-accent/10 px-2.5 py-1 text-[12px] font-bold text-accent">
        {KIND_LABEL[hit.kind]}
      </span>
      <span className="mt-2 block text-[16px] font-bold leading-snug text-ink">
        {hit.title}
      </span>
      <span className="mt-1 block text-[13.5px] leading-snug text-muted">
        {hit.meta}
      </span>
    </>
  );
  const cls =
    "glass block rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(23,59,112,0.14)]";
  return hit.external ? (
    <a
      href={hit.href}
      target="_blank"
      rel="noopener noreferrer"
      className={cls}
    >
      {inner}
    </a>
  ) : (
    <Link href={hit.href} className={cls}>
      {inner}
    </Link>
  );
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const q = searchParams.get("q") ?? "";
  const query = q.trim();

  const [input, setInput] = useState(q);
  const [topics, setTopics] = useState<TopicCount[]>([]);

  useEffect(() => {
    setInput(q);
  }, [q]);

  // MCQ topic-গুলো exam-data.json থেকে গুনে নাও (প্রশ্নের সংখ্যাসহ)।
  useEffect(() => {
    let alive = true;
    fetch(EXAM_DATA_URL)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: unknown) => {
        if (!alive) return;
        const counts = new Map<string, number>();
        if (Array.isArray(data)) {
          for (const level of data as {
            questions?: { topic?: string }[];
          }[]) {
            for (const item of level.questions ?? []) {
              if (item?.topic) {
                counts.set(item.topic, (counts.get(item.topic) ?? 0) + 1);
              }
            }
          }
        }
        setTopics(
          [...counts.entries()]
            .map(([topic, count]) => ({
              topic,
              label: TOPIC_BN[topic] ?? topic,
              count,
            }))
            .sort((a, b) => b.count - a.count)
        );
      })
      .catch(() => {
        if (alive) setTopics([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const results = useMemo(() => searchSite(query), [query]);

  const topicHits = useMemo(() => {
    if (!query) return [];
    const needle = query.toLowerCase();
    return topics.filter((t) =>
      `${t.topic} ${t.label}`.toLowerCase().includes(needle)
    );
  }, [query, topics]);

  const total =
    results.tools.length +
    results.jobs.length +
    results.scholarships.length +
    results.courses.length +
    results.books.length +
    topicHits.length;

  const sections: { key: string; title: string; hits: SearchHit[] }[] = [
    { key: "tools", title: "টুল", hits: results.tools },
    { key: "jobs", title: "চাকরি", hits: results.jobs },
    { key: "scholarships", title: "স্কলারশিপ", hits: results.scholarships },
    { key: "courses", title: "কোর্স", hits: results.courses },
    { key: "books", title: "বই", hits: results.books },
  ];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = input.trim();
    router.push(
      value ? `/search?q=${encodeURIComponent(value)}` : "/search"
    );
  };

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>

      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        {query ? `“${query}”-এর ফলাফল` : "সাইটে খুঁজুন"}
      </h1>
      <p className="mt-2 text-[15.5px] text-muted">
        চাকরি, স্কলারশিপ, কোর্স, বই, টুল আর জব পরীক্ষার বিষয় — সব এক জায়গায়
        খুঁজে নাও।
      </p>

      <form role="search" onSubmit={submit} className="mt-6 flex gap-2">
        <input
          type="search"
          value={input}
          autoComplete="off"
          onChange={(e) => setInput(e.target.value)}
          placeholder="খুঁজুন — চাকরি, স্কলারশিপ, CGPA…"
          aria-label="সাইটে খুঁজুন"
          className="min-w-0 flex-1 rounded-full border border-white/70 bg-white/80 px-5 py-3 text-[15.5px] font-medium text-ink shadow-[0_6px_18px_rgba(23,59,112,0.08)] outline-none backdrop-blur placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/30"
        />
        <button
          type="submit"
          className="shrink-0 rounded-full bg-navy px-6 py-3 text-[15.5px] font-bold text-white"
        >
          খুঁজুন
        </button>
      </form>

      {/* খোঁজার শব্দ না থাকলে জনপ্রিয় সাজেশন দেখাও */}
      {!query && (
        <>
          <h2 className="mt-10 text-[20px] font-bold">জনপ্রিয় খোঁজা</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {POPULAR.map((term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="glass rounded-full px-4 py-2 text-[15px] font-bold text-navy transition hover:-translate-y-0.5"
              >
                {term}
              </Link>
            ))}
          </div>

          <h2 className="mt-10 text-[20px] font-bold">সব টুল</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="glass block rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(23,59,112,0.14)]"
              >
                <span className="inline-block rounded-full bg-accent/10 px-2.5 py-1 text-[12px] font-bold text-accent">
                  টুল
                </span>
                <span className="mt-2 block text-[16px] font-bold leading-snug text-ink">
                  {t.title}
                </span>
                <span className="mt-1 block text-[13.5px] leading-snug text-muted">
                  {t.desc}
                </span>
              </Link>
            ))}
          </div>
        </>
      )}

      {/* কিছু না মিললে বন্ধুত্বপূর্ণ খালি অবস্থা */}
      {query && total === 0 && (
        <div className="glass mt-10 rounded-2xl p-8 text-center">
          <p className="text-[22px] font-bold">
            “{query}” দিয়ে কিছু পাওয়া যায়নি
          </p>
          <p className="mx-auto mt-2 max-w-[480px] text-[15px] leading-relaxed text-muted">
            বানানটা আরেকবার দেখে নাও, অথবা অন্য কোনো শব্দ দিয়ে চেষ্টা করো —
            যেমন চাকরির নাম, বিশ্ববিদ্যালয়ের নাম বা বিষয়ের নাম।
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {POPULAR.map((term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="glass rounded-full px-4 py-2 text-[15px] font-bold text-navy transition hover:-translate-y-0.5"
              >
                {term}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ফলাফল — বিভাগ অনুযায়ী সাজানো */}
      {query && total > 0 && (
        <>
          <p className="mt-8 text-[15px] font-semibold text-muted">
            মোট {bnNum(total)}টি ফলাফল পাওয়া গেছে
          </p>

          {sections
            .filter((s) => s.hits.length > 0)
            .map((s) => (
              <section key={s.key} className="mt-8">
                <h2 className="text-[20px] font-bold">
                  {s.title}{" "}
                  <span className="text-[15px] font-semibold text-muted">
                    ({bnNum(s.hits.length)})
                  </span>
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {s.hits.map((hit, i) => (
                    <ResultCard
                      key={`${hit.kind}-${hit.href}-${i}`}
                      hit={hit}
                    />
                  ))}
                </div>
              </section>
            ))}

          {topicHits.length > 0 && (
            <section className="mt-8">
              <h2 className="text-[20px] font-bold">
                পরীক্ষার বিষয়{" "}
                <span className="text-[15px] font-semibold text-muted">
                  ({bnNum(topicHits.length)})
                </span>
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {topicHits.map((t) => (
                  <Link
                    key={t.topic}
                    href="/job-exam"
                    className="glass block rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(23,59,112,0.14)]"
                  >
                    <span className="inline-block rounded-full bg-accent/10 px-2.5 py-1 text-[12px] font-bold text-accent">
                      পরীক্ষা
                    </span>
                    <span className="mt-2 block text-[16px] font-bold leading-snug text-ink">
                      {t.label}
                    </span>
                    <span className="mt-1 block text-[13.5px] leading-snug text-muted">
                      {t.topic} · {bnNum(t.count)}টি প্রশ্ন
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="pb-10 pt-10">
          <p className="text-muted">খোঁজা হচ্ছে…</p>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
