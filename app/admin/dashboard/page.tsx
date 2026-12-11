"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

// ডাটাবেস ড্যাশবোর্ড — খোলা পেজ (Emon-এর নির্দেশ: "admin dashboard খুলা রাখ")।
// কোনো লগইন বা মালিক-যাচাই নেই; যে কেউ এলে সরাসরি তথ্য দেখে।
// পুরোনো সাইটের admin/dashboard.html-এর হুবহু অনুকরণ: একই টেবিল, একই
// স্ট্যাট কার্ড, একই লেবেল — শুধু নতুন সাইটের ডিজাইনে (নেভি/নীল, গ্লাস কার্ড)।
// রোল নম্বর কখনো দেখানো বা লগ করা হয় না — অ্যাক্টিভিটিতে শুধু কাজের ধরন
// (detail.type) দেখানো হয়, detail-এর ভেতরের তথ্য নয়।

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
function bn(n: number | string): string {
  return String(n).replace(/[0-9]/g, (d) => BN_DIGITS[+d]);
}
function dhakaDay(d: string | number | Date): string {
  return new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
}
function dayStartISO(dayKey: string): string {
  return new Date(dayKey + "T00:00:00+06:00").toISOString();
}
function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "এইমাত্র";
  const m = Math.floor(s / 60);
  if (m < 60) return bn(m) + " মিনিট আগে";
  const h = Math.floor(m / 60);
  if (h < 24) return bn(h) + " ঘণ্টা আগে";
  return bn(Math.floor(h / 24)) + " দিন আগে";
}
function initial(email: string | null | undefined): string {
  const e = (email || "?").trim();
  return e ? e[0].toUpperCase() : "?";
}

const ACTION_BN: Record<string, string> = {
  login: "লগইন",
  logout: "লগআউট",
  cv_submit: "CV জমা",
  bookmark_add: "বুকমার্ক যোগ",
  bookmark_remove: "বুকমার্ক সরানো",
  exam_start: "পরীক্ষা শুরু",
  exam_submit: "পরীক্ষা জমা",
  result_check: "রেজাল্ট চেক",
  deadline_reminder_signup: "রিমাইন্ডার সাইনআপ",
  download: "ডাউনলোড",
};
function detailType(detail: unknown): string {
  if (detail && typeof detail === "object" && "type" in detail) {
    const t = (detail as { type?: unknown }).type;
    return typeof t === "string" ? t : "";
  }
  return "";
}
function actionLabel(action: string | null | undefined, detail: unknown): string {
  const a = action || "";
  if (ACTION_BN[a]) {
    if (a === "download") {
      const t = detailType(detail);
      return t ? "ডাউনলোড: " + t : "ডাউনলোড";
    }
    if (a === "result_check") {
      const t = detailType(detail);
      return t ? "রেজাল্ট চেক (" + t + ")" : "রেজাল্ট চেক";
    }
    return ACTION_BN[a];
  }
  if (a.indexOf("download") === 0) return "ডাউনলোড";
  return a || "—";
}

type DayInfo = { key: string; label: string };
type ActivityRow = {
  email?: string | null;
  action?: string | null;
  detail?: unknown;
  created_at?: string | null;
};
type CvRow = {
  name?: string | null;
  email?: string | null;
  category?: string | null;
  created_at?: string | null;
};
type FeedbackRow = {
  name?: string | null;
  email?: string | null;
  message?: string | null;
  created_at?: string | null;
};
type ErrorRow = {
  target_type?: string | null;
  target_id?: string | null;
  message?: string | null;
  status?: string | null;
  created_at?: string | null;
};

type DashData = {
  users: number | null;
  logins: number | null;
  cvs: number | null;
  acts: number | null;
  rems: number | null;
  errs: number | null;
  fb: number | null;
  pend: number | null;
  days: DayInfo[];
  actWeek: number[];
  logWeek: number[];
  cvWeek: number[];
  newUsersToday: number;
  loginsWeek: number;
  todayLog: number;
  todayCv: number;
  todayAct: number;
  actByType: [string, number][];
  cvByCat: [string, number][];
  recentCv: CvRow[];
  recentFb: FeedbackRow[];
  recentErr: ErrorRow[];
  contentByCat: [string, number][];
  lastVerified: string;
  updatedAt: string;
};

async function countRows(
  table: string,
  eq?: { col: string; val: string },
): Promise<number | null> {
  let q = supabase.from(table).select("*", { count: "exact", head: true });
  if (eq) q = q.eq(eq.col, eq.val);
  const { count, error } = await q;
  return error ? null : (count ?? 0);
}

function dayCounts(rows: { created_at?: string | null }[], days: DayInfo[]): number[] {
  const m: Record<string, number> = {};
  days.forEach((d) => {
    m[d.key] = 0;
  });
  rows.forEach((r) => {
    if (!r.created_at) return;
    const k = dhakaDay(r.created_at);
    if (m[k] !== undefined) m[k]++;
  });
  return days.map((d) => m[d.key]);
}

function groupCount(
  rows: Record<string, unknown>[],
  key: string,
): [string, number][] {
  const m: Record<string, number> = {};
  rows.forEach((r) => {
    const k = String(r[key] ?? "অন্যান্য");
    m[k] = (m[k] || 0) + 1;
  });
  return Object.keys(m)
    .map((k) => [k, m[k]] as [string, number])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
}

async function fetchDash(): Promise<{
  data: DashData | null;
  activity: ActivityRow[];
}> {
  const todayKey = dhakaDay(new Date());
  const days: DayInfo[] = [];
  for (let i = 6; i >= 0; i--) {
    const dk = dhakaDay(Date.now() - i * 86400000);
    const parts = dk.split("-");
    days.push({ key: dk, label: bn(+parts[2]) + "/" + bn(+parts[1]) });
  }
  const weekAgoISO = dayStartISO(days[0].key);

  const res = await Promise.all([
    countRows("profiles"),
    countRows("logins"),
    countRows("cv_submissions"),
    countRows("user_activity"),
    countRows("deadline_subscriptions"),
    countRows("feedback"),
    countRows("error_reports", { col: "status", val: "new" }),
    countRows("pending_content", { col: "status", val: "pending" }),
    supabase.from("profiles").select("created_at").gte("created_at", weekAgoISO).limit(1000),
    supabase.from("user_activity").select("created_at").gte("created_at", weekAgoISO).limit(1000),
    supabase.from("logins").select("created_at").gte("created_at", weekAgoISO).limit(1000),
    supabase.from("cv_submissions").select("created_at").gte("created_at", weekAgoISO).limit(1000),
    supabase.from("user_activity").select("action").limit(1000),
    supabase.from("cv_submissions").select("category").limit(500),
    supabase
      .from("user_activity")
      .select("email,action,detail,created_at")
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("cv_submissions")
      .select("name,email,category,created_at")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("feedback")
      .select("name,email,message,created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("error_reports")
      .select("target_type,target_id,message,status,created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("content_items").select("category").limit(1000),
    supabase.from("site_meta").select("value").eq("key", "last_verified").maybeSingle(),
  ]);

  const [users, logins, cvs, acts, rems, fb, errs, pend] = res.slice(0, 8) as (number | null)[];
  const newUsers = res[8];
  const actRows = res[9];
  const logRows = res[10];
  const cvRows = res[11];
  const actTypes = res[12];
  const cvCats = res[13];
  const recentAct = res[14];
  const recentCv = res[15];
  const recentFb = res[16];
  const recentErr = res[17];
  const contentCats = res[18];
  const meta = res[19];

  const actWeek = actRows.error ? days.map(() => 0) : dayCounts((actRows.data ?? []) as { created_at?: string | null }[], days);
  const logWeek = logRows.error ? days.map(() => 0) : dayCounts((logRows.data ?? []) as { created_at?: string | null }[], days);
  const cvWeek = cvRows.error ? days.map(() => 0) : dayCounts((cvRows.data ?? []) as { created_at?: string | null }[], days);
  const newUsersToday = newUsers.error
    ? 0
    : ((newUsers.data ?? []) as { created_at?: string | null }[]).filter(
        (r) => r.created_at && dhakaDay(r.created_at) === todayKey,
      ).length;
  const actByType = actTypes.error
    ? []
    : groupCount((actTypes.data ?? []) as Record<string, unknown>[], "action").map(
        ([k, v]) => [actionLabel(k, null), v] as [string, number],
      );
  const cvByCat = cvCats.error
    ? []
    : groupCount((cvCats.data ?? []) as Record<string, unknown>[], "category");
  const contentByCat = contentCats.error
    ? []
    : groupCount((contentCats.data ?? []) as Record<string, unknown>[], "category");
  const lastVerified =
    !meta.error && meta.data ? String((meta.data as { value?: unknown }).value ?? "") : "";

  return {
    data: {
      users,
      logins,
      cvs,
      acts,
      rems,
      errs,
      fb,
      pend,
      days,
      actWeek,
      logWeek,
      cvWeek,
      newUsersToday,
      loginsWeek: logWeek.reduce((a, b) => a + b, 0),
      todayLog: logWeek[6],
      todayCv: cvWeek[6],
      todayAct: actWeek[6],
      actByType,
      cvByCat,
      recentCv: (recentCv.error ? [] : (recentCv.data ?? [])) as CvRow[],
      recentFb: (recentFb.error ? [] : (recentFb.data ?? [])) as FeedbackRow[],
      recentErr: (recentErr.error ? [] : (recentErr.data ?? [])) as ErrorRow[],
      contentByCat,
      lastVerified,
      updatedAt: new Date().toLocaleTimeString("bn-BD", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
    activity: (recentAct.error ? [] : (recentAct.data ?? [])) as ActivityRow[],
  };
}

/* ---------- ছোট UI অংশ ---------- */

function StatCard({
  label,
  num,
  sub,
  subGray,
}: {
  label: string;
  num: number | null;
  sub: string;
  subGray?: boolean;
}) {
  return (
    <div className="glass rounded-[16px] p-5">
      <div className="text-[14px] text-muted">{label}</div>
      <div className="my-1 text-[34px] font-extrabold leading-none text-navy">
        {num == null ? "—" : bn(num)}
      </div>
      <div className={`text-[13px] font-bold ${subGray ? "text-muted" : "text-emerald-600"}`}>
        {sub}
      </div>
    </div>
  );
}

function BarChart({ days, values }: { days: DayInfo[]; values: number[] }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end gap-2 sm:gap-3" style={{ height: 190 }}>
      {days.map((d, i) => (
        <div key={d.key} className="flex flex-1 flex-col items-center justify-end gap-1 self-stretch">
          <span className="text-[13px] font-bold text-navy">{bn(values[i])}</span>
          <div
            className="w-full max-w-[44px] rounded-t-[6px] bg-accent"
            style={{ height: Math.max((values[i] / max) * 130, values[i] > 0 ? 6 : 2) }}
          />
          <span className="text-[12px] text-muted">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function GroupedBarChart({
  days,
  s1,
  s2,
}: {
  days: DayInfo[];
  s1: number[];
  s2: number[];
}) {
  const max = Math.max(...s1, ...s2, 1);
  return (
    <div className="flex items-end gap-2 sm:gap-3" style={{ height: 190 }}>
      {days.map((d, i) => (
        <div key={d.key} className="flex flex-1 flex-col items-center justify-end gap-1 self-stretch">
          <div className="flex flex-1 items-end justify-center gap-1">
            <div
              className="w-[18px] rounded-t-[5px] bg-accent sm:w-[22px]"
              style={{ height: Math.max((s1[i] / max) * 130, s1[i] > 0 ? 6 : 2) }}
              title={`লগইন: ${s1[i]}`}
            />
            <div
              className="w-[18px] rounded-t-[5px] sm:w-[22px]"
              style={{
                height: Math.max((s2[i] / max) * 130, s2[i] > 0 ? 6 : 2),
                background: "#f2b705",
              }}
              title={`CV জমা: ${s2[i]}`}
            />
          </div>
          <span className="text-[12px] text-muted">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function HBars({
  items,
  color,
}: {
  items: [string, number][];
  color?: string;
}) {
  if (!items.length)
    return <p className="py-6 text-center text-[14px] text-muted">এখনো তথ্য নেই</p>;
  const max = items[0][1] || 1;
  return (
    <div>
      {items.map(([label, n]) => (
        <div key={label} className="my-2.5">
          <div className="mb-1 flex justify-between text-[14px]">
            <span>{label}</span>
            <b>{bn(n)}</b>
          </div>
          <div className="h-[10px] overflow-hidden rounded-full bg-navy/10">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.round((n / max) * 100)}%`,
                background: color ?? "#2E6BFF",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function RowLine({
  pic,
  picBg,
  title,
  sub,
  right,
}: {
  pic: string;
  picBg?: string;
  title: string;
  sub: string;
  right: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-navy/10 py-2.5 last:border-b-0">
      <div
        className="flex h-10 w-10 flex-none items-center justify-center rounded-full text-[17px] font-extrabold"
        style={{ background: picBg ?? "#e0e7ff", color: "#173B70" }}
      >
        {pic}
      </div>
      <div className="min-w-0 flex-1">
        <b className="block truncate text-[15px]">{title}</b>
        <span className="block truncate text-[13px] text-muted">{sub}</span>
      </div>
      <div className="whitespace-nowrap text-[13px] text-muted">{right}</div>
    </div>
  );
}

/* ---------- মূল পেজ ---------- */

type Tab = "all" | "login" | "cv" | "dl";

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashData | null>(null);
  const [activity, setActivity] = useState<ActivityRow[]>([]);
  const [tab, setTab] = useState<Tab>("all");
  const [loading, setLoading] = useState(false);
  const [loadErr, setLoadErr] = useState("");

  const load = useCallback(async (isRefresh: boolean) => {
    if (!isRefresh) setLoading(true);
    setLoadErr("");
    try {
      const { data: d, activity: a } = await fetchDash();
      setData(d);
      setActivity(a);
    } catch {
      setLoadErr("তথ্য আনতে সমস্যা হয়েছে — আবার চেষ্টা করো।");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  // অটো রিফ্রেশ: ৬০ সেকেন্ড পর পর, শুধু ট্যাব খোলা থাকলে
  useEffect(() => {
    const t = setInterval(() => {
      if (!document.hidden) load(true);
    }, 60000);
    return () => clearInterval(t);
  }, [load]);

  const filtered =
    tab === "all"
      ? activity
      : activity.filter((r) => {
          const a = r.action || "";
          if (tab === "login") return a === "login" || a === "logout";
          if (tab === "cv") return a === "cv_submit";
          if (tab === "dl") return a.indexOf("download") === 0;
          return true;
        });
  const shown = filtered.slice(0, 12);

  const tabs: { id: Tab; label: string }[] = [
    { id: "all", label: "সব" },
    { id: "login", label: "লগইন" },
    { id: "cv", label: "CV জমা" },
    { id: "dl", label: "ডাউনলোড" },
  ];

  return (
    <section className="mx-auto max-w-[1080px] py-6">
      {/* উপরের বার */}
      <div className="glass flex flex-wrap items-center gap-3 rounded-[16px] p-5">
        <div className="flex h-[52px] w-[52px] flex-none items-center justify-center rounded-full bg-navy text-xl font-extrabold text-white">
          ST
        </div>
        <div>
          <h1 className="text-[22px] font-bold">📊 ডাটাবেস ড্যাশবোর্ড</h1>
          <p className="text-[14px] text-muted">
            Student Tools
            {data ? ` · আপডেট: ${data.updatedAt} · অটো আপডেট ৬০ সেকেন্ড পর পর` : ""}
          </p>
        </div>
        <div className="flex-1" />
        <button
          onClick={() => load(true)}
          className="rounded-[10px] bg-navy/10 px-4 py-2.5 text-[14px] font-bold text-navy"
        >
          ↻ রিফ্রেশ
        </button>
        <Link
          href="/admin"
          className="rounded-[10px] bg-navy/10 px-4 py-2.5 text-[14px] font-bold text-navy"
        >
          অ্যাডমিন
        </Link>
        <Link
          href="/"
          className="rounded-[10px] bg-navy/10 px-4 py-2.5 text-[14px] font-bold text-navy"
        >
          ← মূল সাইট
        </Link>
      </div>

      {loading && !data && (
        <p className="mt-8 text-center text-[15px] text-muted">লোড হচ্ছে…</p>
      )}
      {loadErr && (
        <p className="mt-4 rounded-[12px] bg-red-50 px-4 py-3 text-center text-[14.5px] text-red-700">
          {loadErr}
        </p>
      )}
      {data && (
        <>
          {/* স্ট্যাট কার্ড — সারি ১ */}
              <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard
                  label="👥 মোট ইউজার"
                  num={data.users}
                  sub={`আজ নতুন: ${bn(data.newUsersToday)} জন`}
                />
                <StatCard
                  label="🔑 মোট লগইন"
                  num={data.logins}
                  sub={`গত ৭ দিনে: ${bn(data.loginsWeek)} বার · আজ: ${bn(data.todayLog)} বার`}
                />
                <StatCard
                  label="📄 CV জমা"
                  num={data.cvs}
                  sub={`আজ: ${bn(data.todayCv)} টি`}
                />
                <StatCard
                  label="⚡ মোট অ্যাক্টিভিটি"
                  num={data.acts}
                  sub={`আজ: ${bn(data.todayAct)} টি`}
                />
              </div>
              {/* স্ট্যাট কার্ড — সারি ২ */}
              <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard
                  label="🔔 রিমাইন্ডার সাইনআপ"
                  num={data.rems}
                  sub="ডেডলাইন মনে করিয়ে দেবে"
                  subGray
                />
                <StatCard
                  label="⚠️ নতুন ভুল রিপোর্ট"
                  num={data.errs}
                  sub="দেখা হয়নি এমন"
                  subGray
                />
                <StatCard
                  label="💬 ফিডব্যাক"
                  num={data.fb}
                  sub="মোট মেসেজ"
                  subGray
                />
                <StatCard
                  label="⏳ Pending বিজ্ঞপ্তি"
                  num={data.pend}
                  sub="Approve-এর অপেক্ষায়"
                  subGray
                />
              </div>

              {/* চার্ট */}
              <div className="mt-3 grid gap-3 lg:grid-cols-2">
                <div className="glass rounded-[16px] p-5">
                  <h2 className="text-[17px] font-bold">📊 গত ৭ দিনের অ্যাক্টিভিটি</h2>
                  <p className="mb-3 text-[13px] text-muted">
                    প্রতিদিন ইউজাররা কত কাজ করেছে
                  </p>
                  <BarChart days={data.days} values={data.actWeek} />
                </div>
                <div className="glass rounded-[16px] p-5">
                  <h2 className="text-[17px] font-bold">📈 গত ৭ দিনের লগইন ও CV</h2>
                  <p className="mb-3 text-[13px] text-muted">
                    <span className="mr-3">
                      <i className="mr-1 inline-block h-1 w-3 rounded-full bg-accent align-middle" />
                      লগইন
                    </span>
                    <span>
                      <i
                        className="mr-1 inline-block h-1 w-3 rounded-full align-middle"
                        style={{ background: "#f2b705" }}
                      />
                      CV জমা
                    </span>
                  </p>
                  <GroupedBarChart days={data.days} s1={data.logWeek} s2={data.cvWeek} />
                </div>
              </div>

              {/* ভাগাভাগি */}
              <div className="mt-3 grid gap-3 lg:grid-cols-2">
                <div className="glass rounded-[16px] p-5">
                  <h2 className="text-[17px] font-bold">🧩 অ্যাক্টিভিটি ধরন অনুযায়ী</h2>
                  <p className="mb-3 text-[13px] text-muted">কোন কাজ সবচেয়ে বেশি হচ্ছে</p>
                  <HBars items={data.actByType} />
                </div>
                <div className="glass rounded-[16px] p-5">
                  <h2 className="text-[17px] font-bold">📄 CV কোন ক্যাটাগরিতে</h2>
                  <p className="mb-3 text-[13px] text-muted">জব খোঁজার ধরন</p>
                  <HBars items={data.cvByCat} color="#f2b705" />
                </div>
              </div>

              {/* সাম্প্রতিক অ্যাক্টিভিটি + ট্যাব */}
              <div className="glass mt-3 rounded-[16px] p-5">
                <h2 className="text-[17px] font-bold">🕒 সাম্প্রতিক অ্যাক্টিভিটি</h2>
                <p className="mb-3 text-[13px] text-muted">ইউজাররা শেষ কী কী করলো</p>
                <div className="mb-3 flex flex-wrap gap-2">
                  {tabs.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className={`rounded-full border-[1.5px] px-4 py-1.5 text-[14px] font-bold ${
                        tab === t.id
                          ? "border-navy bg-navy text-white"
                          : "border-navy/20 bg-white/70 text-navy"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                {shown.length ? (
                  shown.map((r, i) => (
                    <RowLine
                      key={`${r.created_at}-${i}`}
                      pic={initial(r.email)}
                      picBg={
                        r.action === "login"
                          ? "#dcfce7"
                          : r.action === "cv_submit"
                            ? "#fef3c7"
                            : "#e0e7ff"
                      }
                      title={r.email || "অজানা ইউজার"}
                      sub={actionLabel(r.action, r.detail)}
                      right={timeAgo(r.created_at)}
                    />
                  ))
                ) : (
                  <p className="py-6 text-center text-[14px] text-muted">
                    এখনো কোনো অ্যাক্টিভিটি নেই
                  </p>
                )}
              </div>

              {/* সাম্প্রতিক CV + ফিডব্যাক/ভুল রিপোর্ট */}
              <div className="mt-3 grid gap-3 lg:grid-cols-2">
                <div className="glass rounded-[16px] p-5">
                  <h2 className="text-[17px] font-bold">📄 সাম্প্রতিক CV জমা</h2>
                  <p className="mb-3 text-[13px] text-muted">সর্বশেষ ৮টি</p>
                  {data.recentCv.length ? (
                    data.recentCv.map((r, i) => (
                      <RowLine
                        key={`${r.created_at}-${i}`}
                        pic={initial(r.name || r.email)}
                        picBg="#fef3c7"
                        title={r.name || "নাম নেই"}
                        sub={`${r.email || ""} · ${r.category || ""}`}
                        right={timeAgo(r.created_at)}
                      />
                    ))
                  ) : (
                    <p className="py-6 text-center text-[14px] text-muted">
                      এখনো কোনো CV জমা হয়নি
                    </p>
                  )}
                </div>
                <div className="glass rounded-[16px] p-5">
                  <h2 className="text-[17px] font-bold">💬 ফিডব্যাক</h2>
                  <p className="mb-3 text-[13px] text-muted">সর্বশেষ ৫টি মেসেজ</p>
                  {data.recentFb.length ? (
                    data.recentFb.map((r, i) => (
                      <RowLine
                        key={`${r.created_at}-${i}`}
                        pic="💬"
                        picBg="#dcfce7"
                        title={r.name || r.email || "ফিডব্যাক"}
                        sub={(r.message || "").slice(0, 80)}
                        right={timeAgo(r.created_at)}
                      />
                    ))
                  ) : (
                    <p className="py-6 text-center text-[14px] text-muted">
                      এখনো কোনো ফিডব্যাক নেই
                    </p>
                  )}
                </div>
              </div>

              <div className="glass mt-3 rounded-[16px] p-5">
                <h2 className="text-[17px] font-bold">⚠️ ভুল রিপোর্ট</h2>
                <p className="mb-3 text-[13px] text-muted">সর্বশেষ ৫টি রিপোর্ট</p>
                {data.recentErr.length ? (
                  data.recentErr.map((r, i) => (
                    <RowLine
                      key={`${r.created_at}-${i}`}
                      pic="⚠️"
                      title={`ভুল রিপোর্ট: ${r.target_id || ""}`}
                      sub={`${(r.message || "").slice(0, 80)} · ${r.status || ""}`}
                      right={timeAgo(r.created_at)}
                    />
                  ))
                ) : (
                  <p className="py-6 text-center text-[14px] text-muted">
                    এখনো কোনো ভুল রিপোর্ট নেই
                  </p>
                )}
              </div>

              {/* সাইটের কনটেন্ট */}
              {data.contentByCat.length > 0 && (
                <div className="glass mt-3 rounded-[16px] p-5">
                  <h2 className="text-[17px] font-bold">📚 সাইটের কনটেন্ট</h2>
                  <p className="mb-3 text-[13px] text-muted">
                    ক্যাটাগরি অনুযায়ী মোট আইটেম
                  </p>
                  <div>
                    {data.contentByCat.map(([cat, n]) => (
                      <span
                        key={cat}
                        className="mr-2 mb-2 inline-block rounded-full bg-navy/10 px-3 py-1.5 text-[14px]"
                      >
                        {cat}: <b className="text-accent">{bn(n)}</b>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="mt-5 text-center text-[13px] text-muted">
                {data.lastVerified ? `শেষ যাচাই: ${data.lastVerified} · ` : ""}
                তথ্য: Supabase ডাটাবেস থেকে সরাসরি
              </p>
            </>
          )}
    </section>
  );
}
