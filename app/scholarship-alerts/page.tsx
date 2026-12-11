"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  scholarships as fallbackLocal,
  foreignScholarships as fallbackForeign,
  type ScholarshipItem,
} from "@/lib/site-data";

// পুরনো সাইটের সাথে একই localStorage চাবি — যাতে আগের প্রোফাইল/সাইনআপ হারায় না
const SA_KEY = "st_alert_profile_v1";
const SA_SIGN_KEY = "st_alert_signups_v1";

const bn = (n: number, digits = 0) =>
  n.toLocaleString("bn-BD", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

const LEVELS = [
  { value: "", label: "লেভেল বেছে নাও" },
  { value: "ssc", label: "SSC" },
  { value: "hsc", label: "HSC" },
  { value: "diploma", label: "Diploma" },
  { value: "degree", label: "Degree / Fazil" },
] as const;

const GROUPS = [
  { value: "", label: "গ্রুপ বেছে নাও" },
  { value: "বিজ্ঞান", label: "বিজ্ঞান" },
  { value: "বাণিজ্য", label: "বাণিজ্য" },
  { value: "মানবিক", label: "মানবিক" },
] as const;

interface Profile {
  level: string;
  gpa: string;
  group: string;
  intLocal: boolean;
  intForeign: boolean;
}

const EMPTY_PROFILE: Profile = {
  level: "",
  gpa: "",
  group: "",
  intLocal: true,
  intForeign: true,
};

function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(SA_KEY);
    if (!raw) return EMPTY_PROFILE;
    const p = JSON.parse(raw) as Partial<Profile>;
    return {
      level: typeof p.level === "string" ? p.level : "",
      gpa: typeof p.gpa === "string" ? p.gpa : "",
      group: typeof p.group === "string" ? p.group : "",
      intLocal: typeof p.intLocal === "boolean" ? p.intLocal : true,
      intForeign: typeof p.intForeign === "boolean" ? p.intForeign : true,
    };
  } catch {
    return EMPTY_PROFILE;
  }
}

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

// দেশি উপবৃত্তি: তথ্যে কারা আবেদন করতে পারবে, সেটা থেকে মিল
// (পুরনো সাইটের saLocalMatch — GPA কখনো ফিল্টার করে না)
function localMatch(s: ScholarshipItem, level: string) {
  let text = "";
  try {
    text += (s.title ?? "") + " " + (s.org ?? "");
    (s.facts ?? []).forEach((f) => {
      text += " " + (f.k ?? "") + " " + (f.v ?? "");
    });
  } catch {
    // ignore
  }
  const t = text.toLowerCase();
  if (!level)
    return { match: true, why: "লেভেল বসালে আরও নিখুঁত মিল পাবে।" };
  if (
    level === "degree" &&
    (t.includes("ডিগ্রি") || t.includes("ফাজিল") || t.includes("degree"))
  )
    return {
      match: true,
      why: "তোমার লেভেল: Degree / Fazil — এই উপবৃত্তি ডিগ্রি ও ফাজিল শিক্ষার্থীদের জন্য।",
    };
  return { match: false, why: "" };
}

interface MatchItem {
  kind: string;
  title: string;
  sub: string;
  why: string;
  url: string | null;
  btn: string;
  view: string | null;
}

export default function ScholarshipAlertsPage() {
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [local, setLocal] = useState<ScholarshipItem[]>(fallbackLocal);
  const [foreign, setForeign] = useState<ScholarshipItem[]>(fallbackForeign);
  const [email, setEmail] = useState("");
  const [signupMsg, setSignupMsg] = useState("");
  const [signupBusy, setSignupBusy] = useState(false);
  const mounted = useRef(false);

  // সেভ করা প্রোফাইল লোড করো
  useEffect(() => {
    setProfile(loadProfile());
    setProfileLoaded(true);
  }, []);

  // প্রোফাইল বদলালেই localStorage-এ সেভ করো
  useEffect(() => {
    if (!profileLoaded) return;
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    try {
      localStorage.setItem(SA_KEY, JSON.stringify(profile));
    } catch {
      // storage ভরা থাকলে চুপচাপ এড়িয়ে যাও
    }
  }, [profile, profileLoaded]);

  // Supabase থেকে স্কলারশিপ ডেটা — না পেলে লোকাল ফলব্যাক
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
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // লাইভ মিল — প্রোফাইল বদলালেই আবার হিসাব হয়
  const { matches, expiredCount } = useMemo(() => {
    const items: MatchItem[] = [];
    let expired = 0;
    const now = Date.now();
    if (profile.intLocal) {
      for (const s of local) {
        const dl = s.deadline ? new Date(s.deadline).getTime() : NaN;
        if (!Number.isNaN(dl) && dl < now) {
          expired++;
          continue;
        }
        const m = localMatch(s, profile.level);
        if (!m.match) continue;
        const dlText = s.deadline
          ? ` · ডেডলাইন: ${new Date(s.deadline).toLocaleDateString("bn-BD", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}`
          : "";
        items.push({
          kind: "দেশি উপবৃত্তি",
          title: s.title ?? "উপবৃত্তি",
          sub: (s.org ?? "") + dlText,
          why: m.why,
          url: null,
          btn: "স্কলারশিপ পেজে দেখো",
          view: "/scholarships",
        });
      }
    }
    if (profile.intForeign) {
      for (const f of foreign) {
        let note =
          "উচ্চশিক্ষার স্কলারশিপ — যোগ্যতা আর ডেডলাইন অফিসিয়াল সাইটে দেখে নাও।";
        if (profile.level === "ssc")
          note =
            "SSC-র পর সরাসরি নয় — HSC/ডিগ্রির পর আবেদনের সুযোগ থাকে। " + note;
        items.push({
          kind: "বিদেশি স্কলারশিপ",
          title: f.name ?? f.title ?? "স্কলারশিপ",
          sub: (f.place ?? "") + " · " + note,
          why: "",
          url: f.url ?? null,
          btn: "অফিসিয়াল সাইট →",
          view: null,
        });
      }
    }
    return { matches: items, expiredCount: expired };
  }, [profile, local, foreign]);

  async function handleSignup() {
    const em = email.trim();
    if (!em || !em.includes("@") || !em.includes(".")) {
      setSignupMsg("সঠিক ইমেইল ঠিকানা দাও — যেমন: you@example.com");
      return;
    }
    const gpaNum = profile.gpa.trim() ? parseFloat(profile.gpa) : null;
    // পুরনো সাইটের সাথে একই payload কলাম
    const payload = {
      email: em,
      level: profile.level || null,
      gpa: gpaNum !== null && !Number.isNaN(gpaNum) ? gpaNum : null,
      group: profile.group || null,
      interests: [
        profile.intLocal ? "local" : null,
        profile.intForeign ? "foreign" : null,
      ].filter(Boolean),
    };
    setSignupBusy(true);
    setSignupMsg("সাইনআপ হচ্ছে…");
    const localFallback = () => {
      try {
        const arr = JSON.parse(
          localStorage.getItem(SA_SIGN_KEY) || "[]",
        ) as unknown[];
        arr.push({ ...payload, date: new Date().toISOString() });
        localStorage.setItem(SA_SIGN_KEY, JSON.stringify(arr));
      } catch {
        // storage ভরা থাকলে চুপচাপ এড়িয়ে যাও
      }
      setSignupMsg(
        "সাইনআপটা এই ব্রাউজারে জমা রাখলাম — ইমেইল অ্যালার্ট চালু হলে তোমাকে জানানো হবে।",
      );
      setSignupBusy(false);
    };
    try {
      const { error } = await supabase
        .from("scholarship_alerts")
        .insert(payload);
      if (error) {
        localFallback();
      } else {
        setSignupMsg("সাইনআপ হয়েছে! নতুন স্কলারশিপ এলে ইমেইলে খবর পাবে।");
        setSignupBusy(false);
      }
    } catch {
      localFallback();
    }
  }

  const inputCls =
    "w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-accent";

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        স্কলারশিপ অ্যালার্ট
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        তোমার লেভেল, GPA আর পছন্দ বসাও — নিচে সাথে সাথে দেখাবে কোন
        স্কলারশিপ তোমার সাথে মিলে। নতুন স্কলারশিপ এলে ইমেইলে খবর পেতে
        সাইনআপ করে রাখো।
      </p>

      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">🎓 তোমার প্রোফাইল</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-muted">
              লেভেল
            </span>
            <select
              value={profile.level}
              onChange={(e) =>
                setProfile({ ...profile, level: e.target.value })
              }
              className={inputCls}
            >
              {LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-muted">
              GPA (যেমন ৪.৫০)
            </span>
            <input
              type="number"
              min={0}
              max={5}
              step={0.01}
              inputMode="decimal"
              value={profile.gpa}
              onChange={(e) => {
                const v = e.target.value;
                if (v !== "" && (Number(v) < 0 || Number(v) > 5)) return;
                setProfile({ ...profile, gpa: v });
              }}
              placeholder="যেমন ৪.৫০"
              className={inputCls}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-muted">
              গ্রুপ
            </span>
            <select
              value={profile.group}
              onChange={(e) =>
                setProfile({ ...profile, group: e.target.value })
              }
              className={inputCls}
            >
              {GROUPS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="block">
            <legend className="mb-1 block text-sm font-semibold text-muted">
              কেমন স্কলারশিপ চাও?
            </legend>
            <div className="flex flex-wrap gap-4 pt-2">
              <label className="flex cursor-pointer items-center gap-2 text-[15px] font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={profile.intLocal}
                  onChange={(e) =>
                    setProfile({ ...profile, intLocal: e.target.checked })
                  }
                  className="h-5 w-5 accent-[#173B70]"
                />
                🇧🇩 দেশি
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-[15px] font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={profile.intForeign}
                  onChange={(e) =>
                    setProfile({ ...profile, intForeign: e.target.checked })
                  }
                  className="h-5 w-5 accent-[#173B70]"
                />
                🌍 বিদেশি
              </label>
            </div>
          </fieldset>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          প্রোফাইলটা এই ব্রাউজারেই সেভ থাকে — আবার এলে আর বসাতে হবে না।
        </p>
      </div>

      <h2 className="mt-10 text-2xl font-bold text-navy">
        ✅ তোমার সাথে মিলেছে ({bn(matches.length)}টি)
      </h2>
      {matches.length === 0 ? (
        <p className="glass mt-4 rounded-[20px] p-6 text-[15px] leading-relaxed text-muted">
          তোমার প্রোফাইলের সাথে মিলে এমন চলমান স্কলারশিপ এখন পাওয়া যায়নি।
          {expiredCount > 0 &&
            ` (${bn(expiredCount)}টির ডেডলাইন শেষ হয়ে গেছে।)`}{" "}
          নতুন স্কলারশিপ এলে নিচে ইমেইল সাইনআপ করে রাখো — খবর পাবে।
        </p>
      ) : (
        <>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            GPA-র শর্ত প্রতিটা স্কলারশিপে আলাদা — আবেদনের আগে অফিসিয়াল সাইটে
            মিলিয়ে নিও।
          </p>
          <div className="mt-4 space-y-4">
            {matches.map((m, i) => (
              <div
                key={`${m.kind}-${m.title}-${i}`}
                className="glass flex flex-wrap items-center gap-4 rounded-[20px] p-5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xl">
                  🎓
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] font-bold text-ink">{m.title}</p>
                  <p className="text-sm leading-relaxed text-muted">
                    {m.kind} · {m.sub}
                  </p>
                  {m.why && (
                    <p className="text-sm font-semibold text-green-700">
                      ✓ {m.why}
                    </p>
                  )}
                </div>
                {m.url ? (
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white"
                  >
                    {m.btn}
                  </a>
                ) : (
                  <Link
                    href={m.view ?? "/scholarships"}
                    className="shrink-0 rounded-full bg-navy px-5 py-2.5 text-sm font-bold text-white"
                  >
                    {m.btn}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      <div className="glass mt-10 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">📧 ইমেইলে খবর পাও</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          নতুন স্কলারশিপ এলে তোমার প্রোফাইলের সাথে মিলিয়ে ইমেইলে জানানো
          হবে।
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={`${inputCls} max-w-[320px] flex-1`}
          />
          <button
            type="button"
            onClick={handleSignup}
            disabled={signupBusy}
            className="rounded-full bg-navy px-6 py-2.5 text-[15px] font-bold text-white disabled:opacity-60"
          >
            {signupBusy ? "সাইনআপ হচ্ছে…" : "সাইনআপ করো"}
          </button>
        </div>
        {signupMsg && (
          <p className="mt-3 text-[15px] font-semibold text-navy">
            {signupMsg}
          </p>
        )}
      </div>
    </div>
  );
}
