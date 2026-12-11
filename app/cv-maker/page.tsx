"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

// পুরনো সাইটের (github-pages-deploy/student-tools/index.html) CV ফ্লো-র
// হুবহু পেলোড আকৃতি — webhook-এর সাথে সামঞ্জস্য রাখার জন্য।
// এই URL-গুলো শুধু কোডে থাকে, UI-তে কখনো দেখানো হয় না।
const CV_SUBMIT_URL =
  "https://n8n-f2ty.srv1670697.hstgr.cloud/webhook/cv-submit";

const CATEGORIES = [
  "IT & Software",
  "Marketing & Media",
  "Accounts & Finance",
  "Design & Creative",
  "Admin & Office Support",
  "Sales & Customer Service",
  "Education & Training",
  "Garments & Textile",
  "Bank & NGO",
  "Government",
  "Engineering",
  "Data Entry & BPO",
] as const;

interface EduEntry {
  degree: string;
  institution: string;
  year: string;
}
interface ExpEntry {
  role: string;
  org: string;
  period: string;
  desc: string;
}
interface JobSuggestion {
  title?: string;
  name?: string;
  company?: string;
  location?: string;
  source?: string;
  url?: string;
  link?: string;
}

const bn = (n: number) => n.toLocaleString("bn-BD");

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const inputCls =
  "w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-accent";
const labelCls = "mb-1 block text-sm font-bold text-navy";

export default function CvMakerPage() {
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [objective, setObjective] = useState("");
  const [category, setCategory] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [languages, setLanguages] = useState("");
  const [training, setTraining] = useState("");
  const [education, setEducation] = useState<EduEntry[]>([
    { degree: "", institution: "", year: "" },
  ]);
  const [experience, setExperience] = useState<ExpEntry[]>([
    { role: "", org: "", period: "", desc: "" },
  ]);

  const [status, setStatus] = useState<{ kind: "ok" | "err" | "warn"; text: string } | null>(null);
  const [jobs, setJobs] = useState<JobSuggestion[] | null>(null);
  const [jobSearching, setJobSearching] = useState(false);
  const lastSentAt = useRef(0);
  const lastPayload = useRef("");

  const skills = useMemo(
    () =>
      skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [skillsText],
  );

  const eduPayload = useMemo(
    () =>
      education
        .filter((e) => e.degree || e.institution)
        .map((e) => ({
          role: e.degree,
          org: e.institution,
          from: e.year,
          to: "",
          desc: "",
        })),
    [education],
  );
  const expPayload = useMemo(
    () =>
      experience
        .filter((e) => e.role || e.org || e.desc)
        .map((e) => ({
          role: e.role,
          org: e.org,
          from: e.period,
          to: "",
          desc: e.desc,
        })),
    [experience],
  );

  // পুরনো সাইটের buildPayload()-এর হুবহু আকৃতি।
  const buildPayload = () => ({
    source: "cv-maker-page",
    sentAt: new Date().toISOString(),
    personal: {
      name,
      title,
      email,
      phone,
      address,
      linkedin: "",
      dateOfBirth: "",
    },
    summary: objective,
    desiredCategory: category,
    skills,
    languages,
    training,
    experience: expPayload,
    education: eduPayload,
    template: "modern",
    accent: "blue",
  });

  const updateEdu = (i: number, key: keyof EduEntry, value: string) => {
    setEducation((prev) =>
      prev.map((e, idx) => (idx === i ? { ...e, [key]: value } : e)),
    );
  };
  const updateExp = (i: number, key: keyof ExpEntry, value: string) => {
    setExperience((prev) =>
      prev.map((e, idx) => (idx === i ? { ...e, [key]: value } : e)),
    );
  };

  const buildCvHtml = () => {
    const eduHtml = eduPayload.length
      ? eduPayload
          .map(
            (e) =>
              `<div style="margin-bottom:8px"><strong>${esc(e.role)}</strong>${e.org ? ` — ${esc(e.org)}` : ""}${e.from ? ` (${esc(e.from)})` : ""}</div>`,
          )
          .join("")
      : "<p>—</p>";
    const expHtml = expPayload.length
      ? expPayload
          .map(
            (e) =>
              `<div style="margin-bottom:10px"><strong>${esc(e.role)}</strong>${e.org ? ` — ${esc(e.org)}` : ""}${e.from ? ` (${esc(e.from)})` : ""}${e.desc ? `<br>${esc(e.desc)}` : ""}</div>`,
          )
          .join("")
      : "<p>—</p>";
    return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><title>CV — ${esc(name || "আমার CV")}</title><style>body{font-family:'Hind Siliguri',sans-serif;color:#141b33;max-width:760px;margin:32px auto;padding:0 20px;line-height:1.6}h1{color:#173b70;margin-bottom:2px}h2{color:#173b70;border-bottom:2px solid #2e6bff;padding-bottom:4px;margin-top:28px}.contact{color:#4a5578}.skills li{display:inline-block;background:#e6e9f8;border-radius:999px;padding:3px 12px;margin:0 6px 6px 0;list-style:none}.skills{padding:0}</style></head><body><h1>${esc(name || "আমার CV")}</h1>${title ? `<p><strong>${esc(title)}</strong></p>` : ""}<p class="contact">${[email, phone, address].filter(Boolean).map(esc).join(" · ")}</p>${objective ? `<h2>ক্যারিয়ার লক্ষ্য</h2><p>${esc(objective)}</p>` : ""}<h2>শিক্ষা</h2>${eduHtml}<h2>অভিজ্ঞতা</h2>${expHtml}${skills.length ? `<h2>দক্ষতা</h2><ul class="skills">${skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}${languages ? `<h2>ভাষা</h2><p>${esc(languages)}</p>` : ""}${training ? `<h2>প্রশিক্ষণ ও সার্টিফিকেট</h2><p>${esc(training)}</p>` : ""}${category ? `<p><strong>খুঁজছি:</strong> ${esc(category)}</p>` : ""}</body></html>`;
  };

  const downloadCv = () => {
    if (!name.trim()) {
      setStatus({ kind: "warn", text: "ডাউনলোডের আগে অন্তত নামটা লেখো।" });
      return;
    }
    const blob = new Blob([buildCvHtml()], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CV-${name.trim().replace(/\s+/g, "-")}.html`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus({ kind: "ok", text: "CV ডাউনলোড হচ্ছে — ফাইলটি ব্রাউজারে খুলে প্রিন্টও করতে পারবে।" });
  };

  const findJobs = async () => {
    if (!name.trim()) {
      setStatus({ kind: "warn", text: "আগে ফর্মে অন্তত নামটা লেখো, তারপর জব খোঁজো।" });
      return;
    }
    const payload = buildPayload();
    const payloadJson = JSON.stringify(payload);
    const nowMs = Date.now();
    if (lastPayload.current === payloadJson && nowMs - lastSentAt.current < 120000) {
      setStatus({ kind: "warn", text: "এই একই CV একটু আগেই পাঠানো হয়েছে — আবার পাঠাতে হবে না।" });
      return;
    }
    if (nowMs - lastSentAt.current < 15000) {
      setStatus({ kind: "warn", text: "একটু ধীরে — কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করো।" });
      return;
    }
    lastSentAt.current = nowMs;
    setJobSearching(true);
    setStatus(null);
    setJobs(null);
    try {
      const res = await fetch(CV_SUBMIT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payloadJson,
      });
      const text = await res.text();
      let data: unknown = null;
      try {
        data = JSON.parse(text);
      } catch {
        /* plain text response is fine */
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      lastPayload.current = payloadJson;

      // Supabase-এ CV-টা রাখা — পুরনো সাইটের cv_submissions ইনসার্টের মতোই।
      // (নতুন সাইটে এখনো লগইন নেই, তাই user_id null থাকে।)
      try {
        const jobList = extractJobs(data);
        const jobsText = jobList
          .map((j) => j.title || j.name || "")
          .filter(Boolean)
          .join("; ");
        await supabase.from("cv_submissions").insert({
            user_id: null,
            email: email || null,
            name: name || "",
            phone: phone || "",
            education: eduPayload
              .map((e) => [e.role, e.org, e.from].filter(Boolean).join(" — "))
              .join(", "),
            skills: skills.join(", "),
            category: category || "",
            jobs_text: jobsText,
          });
      } catch {
        /* Supabase ব্যর্থ হলে জব খোঁজা আটকায় না */
      }

      const found = extractJobs(data);
      if (found.length) {
        setJobs(found);
        setStatus({
          kind: "ok",
          text: `CV পৌঁছেছে — ${bn(found.length)}টা জব মিলেছে। নিচের কার্ড থেকে আসল জবের পেজে যেতে পারবে।`,
        });
      } else {
        setStatus({
          kind: "ok",
          text: "CV পাঠানো হয়েছে। জব মেলানো হচ্ছে — মিলে গেলে এখানেই দেখাবে।",
        });
      }
    } catch {
      setStatus({ kind: "err", text: "পাঠানো যায়নি। একটু পরে আবার চেষ্টা করো।" });
    } finally {
      setJobSearching(false);
    }
  };

  const filledCount = [
    name,
    title,
    email,
    phone,
    address,
    objective,
    eduPayload.length > 0,
    skills.length >= 3,
    category,
  ].filter(Boolean).length;
  const progress = Math.round((filledCount / 9) * 100);

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        CV Maker — <span className="text-navy">নিজের CV বানাও</span>
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        ফর্মে তথ্য বসাও — নিচে লাইভ প্রিভিউ দেখতে পাবে। ডাউনলোড করে রাখো, আর
        এক ক্লিকে এই CV দিয়েই জব খুঁজে নাও।
      </p>

      {/* প্রগ্রেস */}
      <div className="glass mt-6 rounded-[20px] p-4">
        <div className="flex items-center justify-between text-sm font-bold text-navy">
          <span>CV সম্পূর্ণ হয়েছে</span>
          <span>{bn(progress)}%</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-navy/10">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* ফর্ম */}
        <div className="glass rounded-[20px] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-navy">তোমার তথ্য</h2>
          <div className="mt-5 space-y-4">
            <div>
              <label className={labelCls} htmlFor="cv-name">নাম *</label>
              <input id="cv-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: রহিম উদ্দিন" />
            </div>
            <div>
              <label className={labelCls} htmlFor="cv-title">পদবি / কী কাজ খুঁজছো</label>
              <input id="cv-title" className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="যেমন: ডাটা এন্ট্রি অপারেটর" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="cv-phone">ফোন</label>
                <input id="cv-phone" className={inputCls} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" />
              </div>
              <div>
                <label className={labelCls} htmlFor="cv-email">ইমেইল</label>
                <input id="cv-email" className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className={labelCls} htmlFor="cv-address">ঠিকানা</label>
              <input id="cv-address" className={inputCls} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="যেমন: ঢাকা, বাংলাদেশ" />
            </div>
            <div>
              <label className={labelCls} htmlFor="cv-objective">ক্যারিয়ার লক্ষ্য</label>
              <textarea id="cv-objective" className={inputCls} rows={3} value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="২–৩ লাইনে নিজের সম্পর্কে লেখো…" />
            </div>
            <div>
              <label className={labelCls} htmlFor="cv-category">পছন্দের চাকরির ক্যাটাগরি</label>
              <select id="cv-category" className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">— বেছে নাও —</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="cv-skills">দক্ষতা (কমা দিয়ে আলাদা করে লেখো)</label>
              <input id="cv-skills" className={inputCls} value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="যেমন: MS Word, Excel, টাইপিং, Facebook Marketing" />
              <p className="mt-1 text-xs text-muted">অন্তত ২–৩টা স্কিল লিখলে জবের সাজেশন ভালো মিলবে।</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="cv-lang">ভাষা</label>
              <input id="cv-lang" className={inputCls} value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="যেমন: বাংলা, ইংরেজি" />
            </div>
            <div>
              <label className={labelCls} htmlFor="cv-training">প্রশিক্ষণ ও সার্টিফিকেট</label>
              <input id="cv-training" className={inputCls} value={training} onChange={(e) => setTraining(e.target.value)} placeholder="যেমন: কম্পিউটার কোর্স, ৬ মাস" />
            </div>

            {/* শিক্ষা */}
            <div>
              <span className={labelCls}>শিক্ষা</span>
              {education.map((e, i) => (
                <div key={i} className="mt-2 grid gap-2 rounded-xl border border-navy/10 bg-white/60 p-3 sm:grid-cols-[1fr_1fr_110px]">
                  <input className={inputCls} value={e.degree} onChange={(ev) => updateEdu(i, "degree", ev.target.value)} placeholder="ডিগ্রি — যেমন: SSC, HSC, BSc" aria-label="ডিগ্রি" />
                  <input className={inputCls} value={e.institution} onChange={(ev) => updateEdu(i, "institution", ev.target.value)} placeholder="প্রতিষ্ঠান" aria-label="প্রতিষ্ঠান" />
                  <input className={inputCls} value={e.year} onChange={(ev) => updateEdu(i, "year", ev.target.value)} placeholder="বছর" aria-label="বছর" />
                </div>
              ))}
              <button type="button" onClick={() => setEducation((p) => [...p, { degree: "", institution: "", year: "" }])} className="mt-2 rounded-full border border-navy/20 bg-white/75 px-4 py-1.5 text-sm font-bold text-navy">
                + আরেকটা শিক্ষা যোগ করো
              </button>
            </div>

            {/* অভিজ্ঞতা */}
            <div>
              <span className={labelCls}>অভিজ্ঞতা (ঐচ্ছিক)</span>
              {experience.map((e, i) => (
                <div key={i} className="mt-2 space-y-2 rounded-xl border border-navy/10 bg-white/60 p-3">
                  <div className="grid gap-2 sm:grid-cols-[1fr_1fr_130px]">
                    <input className={inputCls} value={e.role} onChange={(ev) => updateExp(i, "role", ev.target.value)} placeholder="পদ — যেমন: সেলস এক্সিকিউটিভ" aria-label="পদ" />
                    <input className={inputCls} value={e.org} onChange={(ev) => updateExp(i, "org", ev.target.value)} placeholder="প্রতিষ্ঠান" aria-label="প্রতিষ্ঠান" />
                    <input className={inputCls} value={e.period} onChange={(ev) => updateExp(i, "period", ev.target.value)} placeholder="সময়কাল" aria-label="সময়কাল" />
                  </div>
                  <input className={inputCls} value={e.desc} onChange={(ev) => updateExp(i, "desc", ev.target.value)} placeholder="কাজের সংক্ষিপ্ত বর্ণনা" aria-label="কাজের বর্ণনা" />
                </div>
              ))}
              <button type="button" onClick={() => setExperience((p) => [...p, { role: "", org: "", period: "", desc: "" }])} className="mt-2 rounded-full border border-navy/20 bg-white/75 px-4 py-1.5 text-sm font-bold text-navy">
                + আরেকটা অভিজ্ঞতা যোগ করো
              </button>
            </div>
          </div>

          {status && (
            <p className={`mt-5 rounded-xl px-4 py-3 text-[15px] font-semibold ${status.kind === "ok" ? "bg-green-100 text-green-800" : status.kind === "warn" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"}`}>
              {status.text}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={downloadCv} className="rounded-full bg-accent px-6 py-3 font-bold text-white shadow-lg shadow-accent/30">
              ⬇ CV ডাউনলোড
            </button>
            <button type="button" onClick={() => window.print()} className="rounded-full border border-navy/20 bg-white/75 px-6 py-3 font-bold text-navy">
              🖨 প্রিন্ট করো
            </button>
            <button type="button" onClick={findJobs} disabled={jobSearching} className="rounded-full bg-navy px-6 py-3 font-bold text-white disabled:opacity-60">
              {jobSearching ? "CV পাঠিয়ে জব খোঁজা হচ্ছে…" : "এই CV দিয়ে জব খুঁজুন"}
            </button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            জব খুঁজলে তোমার CV-র তথ্য জব মেলানোর জন্য পাঠানো হবে — ব্যক্তিগত
            তথ্য অন্য কোথাও শেয়ার করা হয় না।
          </p>
        </div>

        {/* লাইভ প্রিভিউ */}
        <div>
          <div className="glass rounded-[20px] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-navy">লাইভ প্রিভিউ</h2>
            <div id="cv-preview" className="mt-5 rounded-xl border border-navy/10 bg-white p-6 text-[15px] leading-relaxed">
              <h3 className="text-2xl font-extrabold text-navy">{name || "তোমার নাম"}</h3>
              {title && <p className="font-bold text-accent">{title}</p>}
              <p className="mt-1 text-muted">{[email, phone, address].filter(Boolean).join(" · ") || "যোগাযোগের তথ্য এখানে দেখাবে"}</p>
              <hr className="my-4 border-navy/15" />
              <h4 className="font-bold text-navy">ক্যারিয়ার লক্ষ্য</h4>
              <p className="mt-1 whitespace-pre-line">{objective || "নিজের সম্পর্কে ২–৩ লাইন লেখো…"}</p>
              <h4 className="mt-5 font-bold text-navy">শিক্ষা</h4>
              {eduPayload.length ? (
                eduPayload.map((e, i) => (
                  <p key={i} className="mt-1">
                    <strong>{e.role}</strong>
                    {e.org ? ` — ${e.org}` : ""}
                    {e.from ? ` (${e.from})` : ""}
                  </p>
                ))
              ) : (
                <p className="mt-1 text-muted">শিক্ষার তথ্য এখানে দেখাবে…</p>
              )}
              <h4 className="mt-5 font-bold text-navy">অভিজ্ঞতা</h4>
              {expPayload.length ? (
                expPayload.map((e, i) => (
                  <p key={i} className="mt-1">
                    <strong>{e.role}</strong>
                    {e.org ? ` — ${e.org}` : ""}
                    {e.from ? ` (${e.from})` : ""}
                    {e.desc ? <><br />{e.desc}</> : null}
                  </p>
                ))
              ) : (
                <p className="mt-1 text-muted">কাজের অভিজ্ঞতা এখানে দেখাবে…</p>
              )}
              <h4 className="mt-5 font-bold text-navy">দক্ষতা</h4>
              {skills.length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span key={s} className="rounded-full bg-lavender-1 px-3 py-1 text-sm font-semibold text-navy">{s}</span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-muted">স্কিল এখানে দেখাবে…</p>
              )}
              {languages && (
                <>
                  <h4 className="mt-5 font-bold text-navy">ভাষা</h4>
                  <p className="mt-1">{languages}</p>
                </>
              )}
              {training && (
                <>
                  <h4 className="mt-5 font-bold text-navy">প্রশিক্ষণ ও সার্টিফিকেট</h4>
                  <p className="mt-1">{training}</p>
                </>
              )}
              {category && (
                <p className="mt-5 text-sm text-muted">
                  <strong className="text-navy">খুঁজছি:</strong> {category}
                </p>
              )}
            </div>
          </div>

          {/* জব সাজেশন */}
          {jobs && jobs.length > 0 && (
            <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
              <h2 className="text-xl font-bold text-navy">তোমার জন্য জব</h2>
              <div className="mt-4 space-y-3">
                {jobs.map((j, i) => {
                  const url = (j.url || j.link || "").trim();
                  return (
                    <div key={i} className="rounded-xl border border-navy/10 bg-white/80 p-4">
                      <h3 className="font-bold text-ink">
                        {j.title || j.name || "জব"}
                        {j.source && (
                          <span className="ml-2 rounded-full bg-lavender-1 px-2.5 py-0.5 text-xs font-bold text-navy">{j.source}</span>
                        )}
                      </h3>
                      {[j.company, j.location].filter(Boolean).length > 0 && (
                        <p className="mt-1 text-sm text-muted">{[j.company, j.location].filter(Boolean).join(" · ")}</p>
                      )}
                      {url && (
                        <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-bold text-accent">
                          আসল জবটি দেখো ও আবেদন করো →
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* প্রিন্টের সময় শুধু CV প্রিভিউটাই ছাপা হবে */}
      <style>{`@media print { body * { visibility: hidden; } #cv-preview, #cv-preview * { visibility: visible; } #cv-preview { position: absolute; inset: 0; border: none; } }`}</style>
    </div>
  );
}

// Webhook-এর উত্তর থেকে জবের তালিকা বের করা — উত্তর যেভাবেই আসুক না কেন।
function extractJobs(data: unknown): JobSuggestion[] {
  if (Array.isArray(data)) return data as JobSuggestion[];
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.jobs)) return obj.jobs as JobSuggestion[];
    if (Array.isArray(obj.links)) return obj.links as JobSuggestion[];
    if (Array.isArray(obj.results)) return obj.results as JobSuggestion[];
  }
  return [];
}
