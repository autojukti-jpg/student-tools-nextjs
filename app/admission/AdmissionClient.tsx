"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { admission as admissionRaw } from "@/lib/site-data";
import {
  ELIGIBILITY_RULES,
  ELIGIBILITY_UNIVERSITIES,
  type EligibilityGroup,
  type EligibilityRule,
} from "@/lib/eligibility-rules";

/* ---------- Bangla সংখ্যা ---------- */

const bn = (n: number, digits = 0) =>
  n.toLocaleString("bn-BD", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

/* ---------- ভর্তি পরীক্ষার কার্ডের ডেটা (lib/site-data.ts থেকে) ---------- */

interface AdmissionItem {
  cat: string;
  name: string;
  dates: string | null;
  end: string | null;
  time: string | null;
  hname: string | null;
  hdate: string | null;
  url: string;
  catLabel: string;
  daysLabel: string;
  title: string;
  en: string;
  dateHtml: string;
  detail: string | null;
  visitText: string;
  visitUrl: string;
}

function asAdmissionItem(v: unknown): AdmissionItem | null {
  if (typeof v !== "object" || v === null) return null;
  const o = v as Record<string, unknown>;
  if (typeof o.title !== "string" || typeof o.url !== "string") return null;
  return {
    cat: typeof o.cat === "string" ? o.cat : "gen",
    name: typeof o.name === "string" ? o.name : "",
    dates: typeof o.dates === "string" ? o.dates : null,
    end: typeof o.end === "string" ? o.end : null,
    time: typeof o.time === "string" ? o.time : null,
    hname: typeof o.hname === "string" ? o.hname : null,
    hdate: typeof o.hdate === "string" ? o.hdate : null,
    url: o.url as string,
    catLabel: typeof o.catLabel === "string" ? o.catLabel : "",
    daysLabel: typeof o.daysLabel === "string" ? o.daysLabel : "",
    title: o.title as string,
    en: typeof o.en === "string" ? o.en : "",
    dateHtml: typeof o.dateHtml === "string" ? o.dateHtml : "",
    detail: typeof o.detail === "string" ? o.detail : null,
    visitText:
      typeof o.visitText === "string"
        ? o.visitText
        : "University visit করতে এখানে ক্লিক করো →",
    visitUrl: typeof o.visitUrl === "string" ? o.visitUrl : (o.url as string),
  };
}

const ADMISSION: AdmissionItem[] = (admissionRaw as unknown[])
  .map(asAdmissionItem)
  .filter((x): x is AdmissionItem => x !== null);

/* ---------- তারিখের হিসাব (পুরোনো সাইটের initAdm/admUpcoming-এর মতো) ---------- */

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const parseDate = (s: string) => {
  const p = s.split("-");
  return new Date(+p[0], +p[1] - 1, +p[2]);
};

function upcomingDate(a: AdmissionItem, today: Date): Date | null {
  if (!a.dates) return null;
  for (const part of a.dates.split(",")) {
    if (!part) continue;
    const d = parseDate(part);
    if (d >= today) return d;
  }
  return null;
}

/** কার্ডের দিনের চিপ — পুরোনো সাইটের মতো: "পরীক্ষা শেষ" / "আজ পরীক্ষা!" / "আর X দিন বাকি" */
function daysChip(a: AdmissionItem, now: Date): { text: string; done: boolean } {
  if (!a.dates) return { text: a.daysLabel, done: false };
  const today = dayStart(now);
  const end = a.end ? parseDate(a.end) : null;
  const up = upcomingDate(a, today);
  if (!up && end && today > end) return { text: "পরীক্ষা শেষ", done: true };
  const target = up ?? end;
  if (!target) return { text: a.daysLabel, done: false };
  const diff = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return { text: "আজ পরীক্ষা!", done: false };
  return { text: `আর ${bn(diff)} দিন বাকি`, done: false };
}

/** সবচেয়ে কাছের পরীক্ষা — end তারিখ অনুযায়ী প্রথম কার্ড (পুরোনো সাইটের hero লজিক) */
function nearestExam(now: Date): { item: AdmissionItem; target: Date } | null {
  const today = dayStart(now);
  for (const a of ADMISSION) {
    if (!a.dates || !a.end) continue;
    if (parseDate(a.end) < today) continue;
    const up = upcomingDate(a, today) ?? parseDate(a.end);
    const tp = (a.time ?? "10:00").split(":");
    const target = new Date(
      up.getFullYear(),
      up.getMonth(),
      up.getDate(),
      +tp[0],
      +tp[1] || 0,
      0,
    );
    return { item: a, target };
  }
  return null;
}

/* ---------- যোগ্যতা যাচাই ---------- */

/** ডেটার বিশ্ববিদ্যালয়ের নাম (ইংরেজি) → পুরোনো সাইটে দেখানো বাংলা নাম */
const UNI_BN: Record<string, string> = {
  "Dhaka University": "ঢাকা বিশ্ববিদ্যালয়",
  "Rajshahi University": "রাজশাহী বিশ্ববিদ্যালয়",
  "Chittagong University": "চট্টগ্রাম বিশ্ববিদ্যালয়",
  "Jahangirnagar University": "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়",
  BUET: "বুয়েট",
  "Medical (MBBS)": "মেডিকেল (MBBS)",
  "GST Cluster": "GST গুচ্ছ",
  "Agriculture Cluster (ACAS)": "কৃষি গুচ্ছ",
};

const GROUP_BN: Record<EligibilityGroup, string> = {
  Science: "বিজ্ঞান",
  Arts: "মানবিক",
  Commerce: "ব্যবসায় শিক্ষা",
  All: "সব বিভাগ",
};

const GROUP_OPTIONS: { value: EligibilityGroup; label: string }[] = [
  { value: "Science", label: "বিজ্ঞান" },
  { value: "Arts", label: "মানবিক" },
  { value: "Commerce", label: "ব্যবসায় শিক্ষা" },
];

/**
 * যোগ্যতার সিদ্ধান্ত — পুরোনো সাইটের checkElig-এর হুবহু নিয়ম:
 * গ্রুপ মিলতে হবে (row.group "All" হলে সব গ্রুপের জন্য খোলা),
 * SSC >= min_ssc, HSC >= min_hsc, আর SSC+HSC >= min_total।
 */
function checkRule(
  rule: EligibilityRule,
  ssc: number,
  hsc: number,
  group: EligibilityGroup,
): { ok: boolean; groupOk: boolean } {
  const groupOk = rule.group === "All" || rule.group === group;
  const ok =
    groupOk && ssc >= rule.min_ssc && hsc >= rule.min_hsc && ssc + hsc >= rule.min_total;
  return { ok, groupOk };
}

const fmtGpa = (n: number) => bn(n, 2);

function RuleRequirements({ rule }: { rule: EligibilityRule }) {
  return (
    <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
      <div className="rounded-xl bg-white/60 px-2 py-2.5">
        <dt className="text-[13px] font-semibold text-muted">SSC ন্যূনতম</dt>
        <dd className="mt-0.5 text-lg font-bold text-navy">
          {fmtGpa(rule.min_ssc)}
        </dd>
      </div>
      <div className="rounded-xl bg-white/60 px-2 py-2.5">
        <dt className="text-[13px] font-semibold text-muted">HSC ন্যূনতম</dt>
        <dd className="mt-0.5 text-lg font-bold text-navy">
          {fmtGpa(rule.min_hsc)}
        </dd>
      </div>
      <div className="rounded-xl bg-white/60 px-2 py-2.5">
        <dt className="text-[13px] font-semibold text-muted">মোট ন্যূনতম</dt>
        <dd className="mt-0.5 text-lg font-bold text-navy">
          {fmtGpa(rule.min_total)}
        </dd>
      </div>
    </dl>
  );
}

function VerdictBadge({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-block rounded-full bg-green-600 px-3.5 py-1.5 text-sm font-bold text-white">
      ✓ আবেদন করা যাবে
    </span>
  ) : (
    <span className="inline-block rounded-full bg-red-600 px-3.5 py-1.5 text-sm font-bold text-white">
      ✗ যোগ্যতা মিলছে না
    </span>
  );
}

/* ---------- FAQ (পুরোনো admission পেজের ৫টি প্রশ্ন, হুবহু) ---------- */

const FAQS = [
  {
    q: "এখানে কয়টি বিশ্ববিদ্যালয়ের ভর্তি তথ্য আছে?",
    a: "১৯টি বিশ্ববিদ্যালয়ের ভর্তি তথ্য আছে — পরীক্ষার তারিখ অনুযায়ী সাজানো।",
  },
  {
    q: "GPA যোগ্যতা যাচাই কীভাবে করব?",
    a: "GPA এলিজিবিলিটি চেকারে নিজের GPA বসালে দেখাবে কোন বিশ্ববিদ্যালয়ে আবেদন করা যাবে। ৮টি বিশ্ববিদ্যালয়ের আসল ২০২৫-২৬ নিয়ম দেওয়া আছে।",
  },
  {
    q: "ভর্তি পরীক্ষার তারিখ কোথায় পাব?",
    a: "প্রতিটা বিশ্ববিদ্যালয়ের কার্ডে পরীক্ষার তারিখ, কত দিন বাকি আছে আর অফিসিয়াল লিংক দেওয়া আছে।",
  },
  {
    q: "তথ্যগুলো কি যাচাই করা?",
    a: "হ্যাঁ, তথ্য অফিসিয়াল সোর্স থেকে নেওয়া হয়। কোথাও ভুল থাকলে “ভুল জানান” বাটনে জানানো যায়।",
  },
  {
    q: "আবেদন কি এখান থেকে করা যায়?",
    a: "না, আবেদন করতে হয় বিশ্ববিদ্যালয়ের অফিসিয়াল ওয়েবসাইটে। এখানে শুধু তথ্য আর লিংক দেওয়া হয়।",
  },
];

const FILTERS = [
  { value: "all", label: "সবগুলো" },
  { value: "eng", label: "⚙️ ইঞ্জিনিয়ারিং" },
  { value: "med", label: "🩺 মেডিকেল" },
  { value: "gen", label: "🎓 সাধারণ" },
  { value: "cluster", label: "🧩 গুচ্ছ" },
];

const EXAM_NAMES = [
  "SSC পরীক্ষা",
  "HSC পরীক্ষা",
  "বিশ্ববিদ্যালয় ভর্তি পরীক্ষা",
  "মেডিকেল ভর্তি পরীক্ষা",
  "অন্য পরীক্ষা",
];

export default function AdmissionClient() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  /* --- ভর্তি কার্ড: খোঁজা + ফিল্টার --- */
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ADMISSION.filter(
      (a) =>
        (filter === "all" || a.cat === filter) &&
        (!q || a.name.toLowerCase().includes(q)),
    );
  }, [query, filter]);

  /* --- নিজের পরীক্ষার কাউন্টডাউন --- */
  const [cdName, setCdName] = useState(EXAM_NAMES[0]);
  const [cdDate, setCdDate] = useState("");
  const [custom, setCustom] = useState<{ name: string; date: string; end: Date } | null>(null);

  /* --- যোগ্যতা যাচাই --- */
  const [uni, setUni] = useState(ELIGIBILITY_UNIVERSITIES[0]);
  const units = useMemo(
    () => ELIGIBILITY_RULES.filter((r) => r.university === uni),
    [uni],
  );
  const [unitIdx, setUnitIdx] = useState(0);
  const selectedRule = units[Math.min(unitIdx, Math.max(0, units.length - 1))];
  const [ssc, setSsc] = useState("");
  const [hsc, setHsc] = useState("");
  const [group, setGroup] = useState<EligibilityGroup>("Science");
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");

  const parsed = useMemo(() => {
    const s = parseFloat(ssc);
    const h = parseFloat(hsc);
    if (ssc.trim() === "" || hsc.trim() === "" || Number.isNaN(s) || Number.isNaN(h))
      return null;
    return { ssc: s, hsc: h };
  }, [ssc, hsc]);

  const onCheck = () => {
    if (!parsed) {
      setError("SSC আর HSC — দুইটার GPA-ই লিখো।");
      setChecked(false);
      return;
    }
    if (parsed.ssc < 0 || parsed.ssc > 5 || parsed.hsc < 0 || parsed.hsc > 5) {
      setError("GPA ০ থেকে ৫.০০-এর মধ্যে লিখো।");
      setChecked(false);
      return;
    }
    setError("");
    setChecked(true);
  };

  const hero = useMemo(() => nearestExam(now), [now]);
  const heroLeft = hero ? Math.max(0, Math.floor((hero.target.getTime() - now.getTime()) / 1000)) : 0;

  const customLeft = custom
    ? Math.max(0, Math.floor((custom.end.getTime() - now.getTime()) / 1000))
    : 0;

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>

      {/* ---------- হিরো: সবচেয়ে কাছের পরীক্ষা ---------- */}
      <section className="glass mt-4 rounded-[20px] p-6 sm:p-8">
        <span className="inline-block rounded-full bg-navy px-3.5 py-1.5 text-sm font-bold text-white">
          🎓 ২০২৬–২৭ শিক্ষাবর্ষ · ভর্তি পরীক্ষা
        </span>
        <h1 className="mt-4 text-[clamp(28px,5vw,42px)] font-bold leading-tight">
          সব বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষার তারিখ — এক পেজে
        </h1>
        <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
          কোন বিশ্ববিদ্যালয়ের পরীক্ষা কবে — নিচে তারিখ অনুযায়ী সাজানো, কাছের
          পরীক্ষা সবার আগে। কার্ডের বাটনে ক্লিক করলেই সেই বিশ্ববিদ্যালয়ের
          অফিসিয়াল সাইটে যাওয়া যাবে।
        </p>

        {hero ? (
          <div className="mt-6 rounded-[16px] bg-white/60 p-5">
            <p className="text-sm font-bold text-muted">⏳ সবচেয়ে কাছের পরীক্ষা</p>
            <p className="mt-1 text-xl font-bold text-navy">
              {hero.item.hname ?? hero.item.title}
            </p>
            <p className="mt-1 text-[15px] font-semibold text-ink">
              📅 {hero.item.hdate ?? ""}
            </p>
            <div className="mt-4 flex gap-2.5" role="timer" aria-label="সবচেয়ে কাছের পরীক্ষা পর্যন্ত কাউন্টডাউন">
              {[
                { v: Math.floor(heroLeft / 86400), l: "দিন" },
                { v: Math.floor((heroLeft % 86400) / 3600), l: "ঘণ্টা" },
                { v: Math.floor((heroLeft % 3600) / 60), l: "মিনিট" },
                { v: heroLeft % 60, l: "সেকেন্ড" },
              ].map((b) => (
                <div
                  key={b.l}
                  className="flex min-w-[64px] flex-col items-center rounded-xl bg-navy px-3 py-2.5 text-white"
                >
                  <b className="text-xl leading-none">{bn(b.v)}</b>
                  <span className="mt-1 text-xs">{b.l}</span>
                </div>
              ))}
            </div>
            <a
              href={hero.item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-block rounded-full bg-navy px-5 py-2.5 text-[15px] font-bold text-white"
            >
              University visit করতে এখানে ক্লিক করো →
            </a>
          </div>
        ) : (
          <p className="mt-6 rounded-[16px] bg-white/60 p-5 text-[15px] font-semibold text-muted">
            এই শিক্ষাবর্ষের সব ভর্তি পরীক্ষা শেষ হয়ে গেছে — পরের শিক্ষাবর্ষের
            তারিখ এলে এখানে আপডেট করা হবে।
          </p>
        )}
      </section>

      {/* ---------- নিজের পরীক্ষার কাউন্টডাউন ---------- */}
      <section className="glass mt-6 rounded-[20px] p-6">
        <h2 className="text-2xl font-bold text-navy">🎯 নিজের পরীক্ষার কাউন্টডাউন</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          SSC, HSC বা ভর্তি পরীক্ষা — বোর্ড/বিশ্ববিদ্যালয়ের নোটিশে দেওয়া
          তারিখটা বসাও, তারপর এই পেজ খুললেই দেখবে আর কত দিন-ঘণ্টা বাকি।
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="cdExamName" className="mb-1.5 block text-sm font-bold text-navy">
              পরীক্ষার নাম
            </label>
            <select
              id="cdExamName"
              value={cdName}
              onChange={(e) => setCdName(e.target.value)}
              className="w-full rounded-xl border border-navy/20 bg-white/80 px-3.5 py-2.5 text-[15px] font-semibold text-ink"
            >
              {EXAM_NAMES.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cdExamDate" className="mb-1.5 block text-sm font-bold text-navy">
              পরীক্ষার তারিখ
            </label>
            <input
              id="cdExamDate"
              type="date"
              value={cdDate}
              onChange={(e) => setCdDate(e.target.value)}
              className="w-full rounded-xl border border-navy/20 bg-white/80 px-3.5 py-2.5 text-[15px] font-semibold text-ink"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (!cdDate) return;
              const parts = cdDate.split("-");
              setCustom({
                name: cdName,
                date: `তারিখ: ${bn(+parts[2])}/${bn(+parts[1])}/${bn(+parts[0])} (সকাল ৯টা ধরে)`,
                end: new Date(`${cdDate}T09:00:00+06:00`),
              });
            }}
            className="rounded-full bg-navy px-5 py-2.5 text-[15px] font-bold text-white"
          >
            কাউন্টডাউন শুরু করো
          </button>
        </div>
        {custom && (
          <div className="mt-4 rounded-[16px] bg-white/60 p-5">
            <p className="text-lg font-bold text-navy">🎯 {custom.name}</p>
            <p className="mt-1 text-sm font-semibold text-muted">{custom.date}</p>
            {custom.end.getTime() - now.getTime() <= 0 ? (
              <p className="mt-3 text-xl font-bold text-navy">শেষ!</p>
            ) : (
              <>
                <p className="mt-3 text-2xl font-bold text-navy">
                  {bn(Math.floor(customLeft / 86400))}{" "}
                  <small className="text-base font-semibold">দিন বাকি</small>
                </p>
                <p className="mt-1 text-[15px] font-semibold text-muted">
                  {bn(Math.floor((customLeft % 86400) / 3600))} ঘণ্টা{" "}
                  {bn(Math.floor((customLeft % 3600) / 60))} মিনিট{" "}
                  {bn(customLeft % 60)} সেকেন্ড
                </p>
              </>
            )}
          </div>
        )}
      </section>

      {/* ---------- ১৯ বিশ্ববিদ্যালয়ের কার্ড ---------- */}
      <section className="mt-10">
        <h2 className="text-2xl font-bold text-navy">
          🏛️ বিশ্ববিদ্যালয় ভর্তি পরীক্ষা ২০২৬–২৭ — তারিখ ও অফিসিয়াল লিংক
        </h2>
        <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-muted">
          মোট ১৯টি বিশ্ববিদ্যালয় ও গুচ্ছ — পরীক্ষার তারিখ অনুযায়ী সাজানো,
          কাছের পরীক্ষা সবার আগে। প্রতিটা কার্ডে শুধু পরীক্ষার তারিখ আর
          বিশ্ববিদ্যালয়ের অফিসিয়াল সাইটে যাওয়ার বাটন।
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="glass flex flex-1 items-center gap-2 rounded-full px-4 py-2.5">
            <span aria-hidden="true">🔍</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="বিশ্ববিদ্যালয়ের নাম লিখে খোঁজো — যেমন: বুয়েট, ঢাকা, মেডিকেল…"
              aria-label="বিশ্ববিদ্যালয় খোঁজো"
              className="w-full bg-transparent text-[15px] font-semibold text-ink outline-none placeholder:text-muted"
            />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="ক্যাটাগরি ফিল্টার">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={
                  filter === f.value
                    ? "rounded-full bg-navy px-4 py-2 text-sm font-bold text-white"
                    : "glass rounded-full px-4 py-2 text-sm font-bold text-navy"
                }
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="glass mt-5 rounded-[20px] p-6 text-[15px] font-semibold text-muted">
            কোনো বিশ্ববিদ্যালয় পাওয়া যায়নি — অন্য নামে খুঁজে দেখো, অথবা
            “সবগুলো” ফিল্টার চাপো।
          </p>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((a) => {
              const chip = daysChip(a, now);
              const tentative = a.dateHtml.includes("সম্ভাব্য");
              const dateText = a.dateHtml.replace(/<[^>]*>/g, "").trim();
              return (
                <article
                  key={a.title}
                  className={`glass rounded-[20px] p-6 ${chip.done ? "opacity-70" : ""}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#e7edff] px-3 py-1 text-[13px] font-bold text-navy">
                      {a.catLabel}
                    </span>
                    <span
                      className={
                        chip.done
                          ? "rounded-full bg-gray-200 px-3 py-1 text-[13px] font-bold text-gray-600"
                          : "rounded-full bg-navy px-3 py-1 text-[13px] font-bold text-white"
                      }
                    >
                      {chip.text}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[19px] font-bold leading-snug text-ink">
                    {a.title}
                    <span className="mt-0.5 block text-[13px] font-semibold text-muted">
                      {a.en}
                    </span>
                  </h3>
                  <p className="mt-2 text-[15px] font-bold text-navy">
                    {dateText}{" "}
                    {tentative && (
                      <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                        সম্ভাব্য
                      </span>
                    )}
                  </p>
                  {a.detail && (
                    <p className="mt-2 text-sm leading-relaxed text-muted">{a.detail}</p>
                  )}
                  <a
                    href={a.visitUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block rounded-full bg-navy px-5 py-2.5 text-[15px] font-bold text-white"
                  >
                    {a.visitText}
                  </a>
                </article>
              );
            })}
          </div>
        )}
        <p className="mt-5 text-sm leading-relaxed text-muted">
          তারিখ অফিসিয়াল সার্কুলার অনুযায়ী — পরিবর্তন হলে বিশ্ববিদ্যালয়ের
          নিজের সাইটই চূড়ান্ত।
          <br />
          শেষ যাচাই: ৮ ডিসেম্বর ২০২৬ · ২০২৬–২৭ শিক্ষাবর্ষ
        </p>
      </section>

      {/* ---------- GPA যোগ্যতা যাচাই ---------- */}
      <section id="sec-eligibility" className="glass mt-10 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-navy">
          🎓 ভর্তি যোগ্যতা যাচাই — SSC + HSC GPA
        </h2>
        <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-muted">
          বিশ্ববিদ্যালয় আর ইউনিট বেছে নাও, SSC আর HSC GPA + গ্রুপ বসাও —
          আবেদনের যোগ্যতা আছে কি না, সেটা দেখাবে।{" "}
          <b className="text-ink">
            তথ্য ২০২৫-২৬ সেশনের অফিসিয়াল সার্কুলার থেকে নেওয়া
          </b>{" "}
          — চূড়ান্ত সিদ্ধান্তের আগে সংশ্লিষ্ট বিশ্ববিদ্যালয়ের অফিসিয়াল
          সার্কুলার দেখো।
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <div className="lg:col-span-1">
            <label htmlFor="eligUni" className="mb-1.5 block text-sm font-bold text-navy">
              বিশ্ববিদ্যালয় / গুচ্ছ
            </label>
            <select
              id="eligUni"
              value={uni}
              onChange={(e) => {
                setUni(e.target.value);
                setUnitIdx(0);
                setChecked(false);
              }}
              className="w-full rounded-xl border border-navy/20 bg-white/80 px-3.5 py-2.5 text-[15px] font-semibold text-ink"
            >
              {ELIGIBILITY_UNIVERSITIES.map((u) => (
                <option key={u} value={u}>
                  {UNI_BN[u] ?? u}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-1">
            <label htmlFor="eligUnit" className="mb-1.5 block text-sm font-bold text-navy">
              ইউনিট
            </label>
            <select
              id="eligUnit"
              value={unitIdx}
              onChange={(e) => {
                setUnitIdx(Number(e.target.value));
                setChecked(false);
              }}
              className="w-full rounded-xl border border-navy/20 bg-white/80 px-3.5 py-2.5 text-[15px] font-semibold text-ink"
            >
              {units.map((r, i) => (
                <option key={`${r.unit}-${r.group}`} value={i}>
                  {r.unit}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="eligSsc" className="mb-1.5 block text-sm font-bold text-navy">
              SSC GPA (৫.০০-এর মধ্যে)
            </label>
            <input
              id="eligSsc"
              type="number"
              min="0"
              max="5"
              step="0.01"
              placeholder="5.00"
              inputMode="decimal"
              value={ssc}
              onChange={(e) => {
                setSsc(e.target.value);
                setChecked(false);
              }}
              className="w-full rounded-xl border border-navy/20 bg-white/80 px-3.5 py-2.5 text-[15px] font-semibold text-ink"
            />
          </div>
          <div>
            <label htmlFor="eligHsc" className="mb-1.5 block text-sm font-bold text-navy">
              HSC GPA (৫.০০-এর মধ্যে)
            </label>
            <input
              id="eligHsc"
              type="number"
              min="0"
              max="5"
              step="0.01"
              placeholder="5.00"
              inputMode="decimal"
              value={hsc}
              onChange={(e) => {
                setHsc(e.target.value);
                setChecked(false);
              }}
              className="w-full rounded-xl border border-navy/20 bg-white/80 px-3.5 py-2.5 text-[15px] font-semibold text-ink"
            />
          </div>
          <div>
            <label htmlFor="eligGroup" className="mb-1.5 block text-sm font-bold text-navy">
              গ্রুপ
            </label>
            <select
              id="eligGroup"
              value={group}
              onChange={(e) => {
                setGroup(e.target.value as EligibilityGroup);
                setChecked(false);
              }}
              className="w-full rounded-xl border border-navy/20 bg-white/80 px-3.5 py-2.5 text-[15px] font-semibold text-ink"
            >
              {GROUP_OPTIONS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={onCheck}
          className="mt-4 w-full rounded-full bg-navy px-5 py-3 text-[15px] font-bold text-white sm:w-auto"
        >
          যোগ্যতা দেখো
        </button>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[15px] font-bold text-red-800">
            {error}
          </p>
        )}

        {checked && parsed && selectedRule && (
          <div className="mt-5 rounded-[16px] bg-white/60 p-5">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-lg font-bold text-ink">
                {UNI_BN[selectedRule.university] ?? selectedRule.university} —{" "}
                {selectedRule.unit}
              </h3>
              <VerdictBadge
                ok={checkRule(selectedRule, parsed.ssc, parsed.hsc, group).ok}
              />
            </div>
            {(() => {
              const { ok, groupOk } = checkRule(
                selectedRule,
                parsed.ssc,
                parsed.hsc,
                group,
              );
              return ok ? (
                <p className="mt-3 text-[15px] leading-relaxed text-ink">
                  তোমার GPA (SSC {fmtGpa(parsed.ssc)}, HSC {fmtGpa(parsed.hsc)})
                  এই ইউনিটের ন্যূনতম যোগ্যতা পূরণ করে।
                </p>
              ) : (
                <p className="mt-3 text-[15px] leading-relaxed text-ink">
                  দরকার: SSC {fmtGpa(selectedRule.min_ssc)} + HSC{" "}
                  {fmtGpa(selectedRule.min_hsc)}
                  {selectedRule.group !== "All"
                    ? ` (${GROUP_BN[selectedRule.group]} গ্রুপ)`
                    : ""}{" "}
                  + মোট {fmtGpa(selectedRule.min_total)}। তোমার: SSC{" "}
                  {fmtGpa(parsed.ssc)}, HSC {fmtGpa(parsed.hsc)}
                  {parsed.ssc + parsed.hsc < selectedRule.min_total
                    ? ` (মোট ${fmtGpa(parsed.ssc + parsed.hsc)})`
                    : ""}
                  {!groupOk &&
                    ` — এই ইউনিটটি ${GROUP_BN[selectedRule.group]} বিভাগের শিক্ষার্থীদের জন্য।`}
                </p>
              );
            })()}
            <RuleRequirements rule={selectedRule} />
            {selectedRule.group !== "All" && (
              <p className="mt-3 text-sm font-semibold text-muted">
                প্রযোজ্য গ্রুপ: {GROUP_BN[selectedRule.group]}
              </p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {selectedRule.notes}
            </p>
            <p className="mt-2 text-[13px] text-muted">
              সেশন: {selectedRule.session} · সূত্র:{" "}
              <a
                href={selectedRule.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-accent underline"
              >
                অফিসিয়াল সাইট
              </a>
            </p>
          </div>
        )}

        {/* ---------- সব নিয়ম এক নজরে (৩২টি ইউনিট) ---------- */}
        <h3 className="mt-10 text-xl font-bold text-navy">
          📋 সব নিয়ম এক নজরে — {bn(ELIGIBILITY_RULES.length)}টি ইউনিট
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          ৮টি বিশ্ববিদ্যালয়/গুচ্ছের আসল ২০২৫-২৬ নিয়ম। উপরে GPA বসিয়ে
          “যোগ্যতা দেখো” চাপলে প্রতিটা ইউনিটের পাশে তোমার যোগ্যতার ফলাফলও
          দেখাবে।
        </p>
        <div className="mt-5 space-y-6">
          {ELIGIBILITY_UNIVERSITIES.map((u) => {
            const rows = ELIGIBILITY_RULES.filter((r) => r.university === u);
            return (
              <div key={u}>
                <h4 className="text-lg font-bold text-navy">
                  {UNI_BN[u] ?? u}{" "}
                  <span className="text-sm font-semibold text-muted">({u})</span>
                </h4>
                <div className="mt-3 space-y-3">
                  {rows.map((r) => {
                    const verdict =
                      checked && parsed
                        ? checkRule(r, parsed.ssc, parsed.hsc, group)
                        : null;
                    return (
                      <div
                        key={`${r.unit}-${r.group}`}
                        className="rounded-[16px] bg-white/60 p-4"
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <b className="text-[15px] text-ink">{r.unit}</b>
                          <span className="rounded-full bg-[#e7edff] px-2.5 py-0.5 text-xs font-bold text-navy">
                            {GROUP_BN[r.group]}
                          </span>
                          {verdict && <VerdictBadge ok={verdict.ok} />}
                        </div>
                        <RuleRequirements rule={r} />
                        <p className="mt-3 text-sm leading-relaxed text-muted">
                          {r.notes}
                        </p>
                        <p className="mt-2 text-[13px] text-muted">
                          সেশন: {r.session} · সূত্র:{" "}
                          <a
                            href={r.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-accent underline"
                          >
                            অফিসিয়াল সাইট
                          </a>
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------- সাধারণ প্রশ্ন ---------- */}
      <section className="glass mt-10 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-navy">সাধারণ প্রশ্ন</h2>
        <div className="mt-5 space-y-5">
          {FAQS.map((f) => (
            <div key={f.q}>
              <h3 className="text-[16.5px] font-bold text-ink">{f.q}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-muted">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
