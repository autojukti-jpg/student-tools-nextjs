"use client";

import { useRef, useState } from "react";
import Link from "next/link";

// পুরনো সাইটের (github-pages-deploy/student-tools/index.html) CV Analyzer
// ফ্লো — Basic বিশ্লেষণ পুরোপুরি ক্লায়েন্ট-সাইড, বিস্তারিত রিপোর্ট
// webhook-এ { text } পাঠিয়ে আনা হয়। এই URL শুধু কোডে থাকে,
// UI-তে কখনো দেখানো হয় না।
const CV_ANALYZER_URL =
  "https://n8n-f2ty.srv1670697.hstgr.cloud/webhook/cv-analyzer";

const bn = (n: number) => n.toLocaleString("bn-BD");

interface BasicResult {
  score: number;
  words: number;
  issues: string[];
  weak: string[];
  tips: string[];
}

const hasAny = (lower: string, ...keys: string[]) =>
  keys.some((k) => lower.includes(k));

// পুরনো সাইটের analyzeCV() লজিকের হুবহু প্রতিলিপি।
function analyzeCV(t: string): BasicResult {
  const lower = t.toLowerCase();
  const words = t ? t.split(/\s+/).filter(Boolean).length : 0;
  const issues: string[] = [];
  const weak: string[] = [];
  const tips: string[] = [];
  let score = 100;

  const hasEmail = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(t);
  const hasPhone = /(01[3-9]\d{8}|\+?8801[3-9]\d{8})/.test(t.replace(/[\s-]/g, ""));
  if (!hasEmail) {
    issues.push("ইমেইল ঠিকানা পাওয়া যায়নি। CV-র উপরে নামের নিচেই ইমেইল লেখা জরুরি — না হলে নিয়োগকারী তোমাকে ডাকতে পারবে না।");
    score -= 15;
  }
  if (!hasPhone) {
    issues.push("ফোন নম্বর পাওয়া যায়নি। সচল মোবাইল নম্বর (01XXXXXXXXX) যোগ করো।");
    score -= 10;
  }

  const hasEdu = hasAny(lower, "শিক্ষা", "education", "ssc", "hsc", "b.sc", "bsc", "বিএসসি", "diploma", "ডিপ্লোমা", "degree", "ডিগ্রি", "honours", "অনার্স", "masters", "মাস্টার্স", "বিএ ", "এমএ ");
  const hasSkills = hasAny(lower, "skill", "স্কিল", "দক্ষতা", "ms word", "excel", "computer", "কম্পিউটার", "typing", "টাইপিং");
  const hasExp = hasAny(lower, "experience", "অভিজ্ঞতা", "work experience", "কাজের অভিজ্ঞতা");
  const hasObj = hasAny(lower, "objective", "উদ্দেশ্য", "career objective", "লক্ষ্য", "profile", "প্রোফাইল", "summary", "সারাংশ");
  if (!hasEdu) {
    issues.push("শিক্ষাগত যোগ্যতার অংশ পাওয়া যায়নি। SSC থেকে সর্বশেষ ডিগ্রি পর্যন্ত পরীক্ষার নাম, বছর আর প্রতিষ্ঠান লেখো।");
    score -= 15;
  }
  if (!hasSkills) {
    weak.push("স্কিলের অংশ নেই। তুমি কী কী পারো — যেমন MS Word, Excel, টাইপিং — আলাদা করে লেখো।");
    score -= 10;
  }
  if (!hasExp) {
    weak.push("কাজের অভিজ্ঞতা নেই। নতুন হলে সমস্যা নেই — প্রজেক্ট, কোর্সের কাজ, ভলান্টিয়ার কাজ বা ইন্টার্নশিপ থাকলে সেটা লেখো।");
    score -= 5;
  }
  if (!hasObj) {
    tips.push("শুরুতে ২–৩ লাইনের ক্যারিয়ার লক্ষ্য যোগ করলে CV-টা আরও পরিষ্কার দেখাবে।");
  }

  if (words < 50) {
    issues.push(`CV খুব ছোট (${bn(words)} শব্দ)। এত কম লেখায় তোমার সম্পর্কে কিছুই বোঝা যায় না — শিক্ষা, স্কিল আর যোগাযোগের তথ্য পূর্ণ করো।`);
    score -= 10;
  } else if (words < 120) {
    weak.push(`CV একটু ছোট (${bn(words)} শব্দ)। স্কিল আর শিক্ষার বিস্তারিত যোগ করলে আরও ভালো হবে।`);
    score -= 5;
  } else if (words > 800) {
    weak.push(`CV অনেক লম্বা (${bn(words)} শব্দ)। ১–২ পাতায় রাখার চেষ্টা করো — অপ্রয়োজনীয় লাইন বাদ দাও।`);
    score -= 5;
  }

  if (!/\d/.test(t)) {
    tips.push("ফলাফলে সংখ্যা যোগ করো — যেমন “৩০ জন শিক্ষার্থীকে পড়িয়েছি” বা “টাইপিং গতি ৩০ শব্দ/মিনিট”। সংখ্যা থাকলে CV বিশ্বাসযোগ্য হয়।");
  }
  if (/(\b\w+\b)([ \t]+\1\b){2,}/i.test(t)) {
    tips.push("একই শব্দ পরপর কয়েকবার এসেছে — একবার চোখ বুলিয়ে দেখো, কোথাও ভুল করে একই লাইন দুবার লেখা হয়নি তো।");
  }
  if (words > 0 && t.indexOf("\n") === -1 && words > 150) {
    tips.push("সব লেখা একটানা প্যারাগ্রাফে আছে — শিক্ষা, স্কিল, অভিজ্ঞতা আলাদা শিরোনামে ভাগ করলে পড়তে সহজ হবে।");
  }

  if (score < 0) score = 0;
  return { score, words, issues, weak, tips };
}

export default function CvAnalyzerPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<BasicResult | null>(null);
  const [detailed, setDetailed] = useState<string | null>(null);
  const [detailedLoading, setDetailedLoading] = useState(false);
  const [detailedError, setDetailedError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const runBasic = () => {
    if (!text.trim()) {
      setResult(null);
      return;
    }
    setResult(analyzeCV(text));
  };

  const onFile = (f: File | undefined) => {
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => setText(String(rd.result || ""));
    rd.readAsText(f);
  };

  const runDetailed = async () => {
    const t = text.trim();
    if (!t) {
      setDetailedError("আগে উপরে CV-র লেখা বসাও, তারপর বিস্তারিত বিশ্লেষণ চাও।");
      return;
    }
    setDetailed(null);
    setDetailedError(null);
    setDetailedLoading(true);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 120000);
    try {
      const res = await fetch(CV_ANALYZER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: t }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j: unknown = await res.json();
      const ans =
        j && typeof j === "object"
          ? (j as Record<string, unknown>).answer ||
            (j as Record<string, unknown>).report ||
            (j as Record<string, unknown>).text ||
            (j as Record<string, unknown>).reply ||
            (j as Record<string, unknown>).message
          : null;
      if (ans && String(ans).trim()) {
        setDetailed(String(ans));
      } else {
        setDetailedError("বিস্তারিত বিশ্লেষণ থেকে কোনো উত্তর আসেনি — আবার চেষ্টা করো।");
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setDetailedError("অনেক সময় লেগে গেছে — সার্ভার থেকে উত্তর আসেনি। একটু পরে আবার চেষ্টা করো।");
      } else {
        setDetailedError("বিস্তারিত বিশ্লেষণ করা যায়নি — একটু পরে আবার চেষ্টা করো।");
      }
    } finally {
      clearTimeout(timer);
      setDetailedLoading(false);
    }
  };

  const verdict =
    result === null
      ? null
      : result.score >= 80
        ? { label: "খুব ভালো", cls: "bg-green-100 text-green-800", note: "CV-টা মোটামুটি গোছানো — নিচের পরামর্শগুলো মেনে চললে আরও ভালো হবে।" }
        : result.score >= 60
          ? { label: "মোটামুটি", cls: "bg-amber-100 text-amber-800", note: "কিছু গুরুত্বপূর্ণ জিনিস বাকি আছে — নিচের ভুলগুলো ঠিক করো।" }
          : { label: "অনেক কিছু বাকি", cls: "bg-red-100 text-red-800", note: "নিচের ভুলগুলো ঠিক না করলে এই CV দিয়ে ডাক পাওয়া কঠিন হবে।" };

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        AI CV Analyzer — <span className="text-navy">CV যাচাই করো</span>
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        তোমার CV-র লেখা এখানে বসাও — ভুল, দুর্বলতা আর কী ভালো করা যায়, সব
        দেখিয়ে দেব। Basic বিশ্লেষণ সম্পূর্ণ ফ্রি।
      </p>

      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">তোমার CV</h2>
        <p className="mt-1 text-sm text-muted">
          নিচে CV-র লেখা পেস্ট করো, অথবা .txt ফাইল আপলোড করো। (PDF সরাসরি
          পড়া যায় না এখনো — লেখা কপি করে বসালেই হবে।)
        </p>
        <textarea
          className="mt-4 w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-accent"
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"এখানে তোমার CV-র লেখা পেস্ট করো…\n\nযেমন:\nনাম: রহিম উদ্দিন\nইমেইল: rahim@example.com\nশিক্ষা: SSC, HSC, BSc…\nস্কিল: MS Word, Excel…"}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-full border border-navy/20 bg-white/75 px-5 py-2.5 font-bold text-navy"
          >
            📁 .txt ফাইল আপলোড করো
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".txt"
            hidden
            onChange={(e) => {
              onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={runBasic}
            className="rounded-full bg-accent px-6 py-2.5 font-bold text-white shadow-lg shadow-accent/30"
          >
            🔍 বিশ্লেষণ করো (Basic — ফ্রি)
          </button>
          <button
            type="button"
            onClick={() => {
              setText("");
              setResult(null);
              setDetailed(null);
              setDetailedError(null);
            }}
            className="rounded-full border border-navy/20 bg-white/75 px-5 py-2.5 font-bold text-navy"
          >
            মুছে ফেলো
          </button>
        </div>
      </div>

      {result && verdict && (
        <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-navy">Basic বিশ্লেষণের ফলাফল</h2>
          <p className="mt-3 text-[17px]">
            স্কোর: <b className="text-[26px] text-navy">{bn(result.score)}</b> / ১০০ · মোট শব্দ: {bn(result.words)}টি
          </p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-navy/10">
            <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${result.score}%` }} />
          </div>
          <p className="mt-3">
            <span className={`rounded-full px-3 py-1 text-sm font-bold ${verdict.cls}`}>{verdict.label}</span>
            <span className="ml-2 text-[15px] text-muted">{verdict.note}</span>
          </p>

          <h3 className="mt-6 font-bold text-navy">❌ ভুল</h3>
          {result.issues.length ? (
            <ul className="mt-2 space-y-2">
              {result.issues.map((x, i) => (
                <li key={i} className="rounded-xl bg-red-50 px-4 py-2.5 text-[15px] leading-relaxed">
                  <span className="mr-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">ভুল</span>
                  {x}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">বড় কোনো ভুল পাওয়া যায়নি।</p>
          )}

          <h3 className="mt-6 font-bold text-navy">⚠️ দুর্বলতা</h3>
          {result.weak.length ? (
            <ul className="mt-2 space-y-2">
              {result.weak.map((x, i) => (
                <li key={i} className="rounded-xl bg-amber-50 px-4 py-2.5 text-[15px] leading-relaxed">
                  <span className="mr-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">দুর্বল</span>
                  {x}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">কোনো বড় দুর্বলতা চোখে পড়েনি।</p>
          )}

          <h3 className="mt-6 font-bold text-navy">💡 উন্নতির পরামর্শ</h3>
          {result.tips.length ? (
            <ul className="mt-2 space-y-2">
              {result.tips.map((x, i) => (
                <li key={i} className="rounded-xl bg-blue-50 px-4 py-2.5 text-[15px] leading-relaxed">
                  <span className="mr-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-700">পরামর্শ</span>
                  {x}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">আপাতত আর কোনো পরামর্শ নেই — CV-টা ভালো আছে।</p>
          )}

          <p className="mt-5 text-sm text-muted">
            এটা Basic (ফ্রি) বিশ্লেষণ — শুধু CV-র লেখার গঠন দেখে বলা হয়েছে।
            বিস্তারিত AI রিপোর্টের জন্য নিচের Premium অংশটা দেখো।
          </p>
        </div>
      )}

      {/* বিস্তারিত রিপোর্ট — পুরনো সাইটে এটা Premium হিসেবে চিহ্নিত */}
      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">🔒 Detailed Report (Premium)</h2>
        <p className="mt-1 text-[15px] text-muted">
          পুরো CV-র বিস্তারিত AI রিপোর্ট — প্রতিটা লাইনে মন্তব্য, চাকরির
          বিজ্ঞপ্তির সাথে মিল, আর সাজানো সাজেশন।
        </p>
        <p className="mt-3">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800">
            Premium — শীঘ্রই আসছে
          </span>
        </p>
        <button
          type="button"
          onClick={runDetailed}
          disabled={detailedLoading}
          className="mt-4 rounded-full bg-navy px-6 py-3 font-bold text-white disabled:opacity-60"
        >
          {detailedLoading ? "বিশ্লেষণ চলছে…" : "✨ বিস্তারিত AI বিশ্লেষণ চাই"}
        </button>
        {detailedLoading && (
          <p className="mt-3 rounded-xl bg-blue-50 px-4 py-3 text-[15px] font-semibold text-navy">
            বিশ্লেষণ চলছে — একটু সময় লাগতে পারে (৩০–৯০ সেকেন্ড)
          </p>
        )}
        {detailedError && (
          <p className="mt-3 rounded-xl bg-red-100 px-4 py-3 text-[15px] font-semibold text-red-800">
            {detailedError}
          </p>
        )}
        {detailed && (
          <div className="mt-4 whitespace-pre-line rounded-xl border border-navy/10 bg-white/80 p-5 text-[15px] leading-relaxed">
            {detailed}
          </div>
        )}
      </div>
    </div>
  );
}
