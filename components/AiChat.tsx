"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import { asset } from "@/lib/asset";
import Link from "next/link";
import { books, courses, jobs, scholarships } from "@/lib/site-data";

// Webhook URL শুধু কোডে থাকে — UI-তে কখনোই দেখানো হয় না।
const WEBHOOK_URL =
  "https://n8n-f2ty.srv1670697.hstgr.cloud/webhook/ai-assistant-v2";
const TIMEOUT_MS = 10_000;

const SUPPORT_MSG =
  "এই তথ্যটা আমার কাছে নেই — সাপোর্ট টিমের সাথে কথা বলো (autojukti@gmail.com)";

const JOKE_REFUSAL =
  "আমি জোকস বলতে পারি না — তবে পড়াশোনা, চাকরি বা স্কলারশিপ নিয়ে সাহায্য করতে পারি। কী জানতে চাও?";

const GREETING =
  "আসসালামু আলাইকুম! আমি Student Tools-এর AI সহকারী। চাকরি, স্কলারশিপ, CGPA, কোর্স বা রেজাল্ট নিয়ে প্রশ্ন করো।";

interface ChatMsg {
  role: "user" | "bot";
  text: string;
}

const isJokeRequest = (q: string) =>
  /(জোক|জোকস|joke|হাসাও|হাসির গল্প|মজার গল্প)/i.test(q);

// সাইটের আসল তথ্য দিয়েই উত্তর — কিছুই বানানো হয় না।
function localAnswer(question: string): string {
  const q = question.toLowerCase();

  if (isJokeRequest(q)) return JOKE_REFUSAL;

  if (/(cgpa|সিজিপিএ|জিপিএ|gpa)/.test(q)) {
    return "CGPA Calculator পেজে ডিপ্লোমা CGPA হিসাব করা যায় — প্রতি সেমিস্টারের GPA বসালেই BTEB Probidhan-এর ওজন অনুযায়ী CGPA বের হয় (2022 Regulation: ৫/৫/১০/১০/২০/২০/২০/১০, 2016 Probidhan: ৫/৫/৫/১০/১৫/২০/২৫/১৫)।";
  }

  if (/(চাকরি|job|বিজ্ঞপ্তি|সার্কুলার|bdjobs|ব্যাংক)/.test(q)) {
    const circulars = jobs.filter((j) => !j.portalTag);
    const sample = circulars
      .slice(0, 3)
      .map((j) => `${j.org ?? ""} — ${j.title}`)
      .join("; ");
    return `এই মুহূর্তে সাইটে ${circulars.length}টি যাচাই করা চাকরির বিজ্ঞপ্তি আছে — যেমন ${sample}। চাকরির তথ্য প্রতি সপ্তাহে সোমবার হালনাগাদ হয়। সব বিজ্ঞপ্তি দেখতে চাকরির পেজে যাও।`;
  }

  if (/(স্কলারশিপ|scholarship|বৃত্তি|উপবৃত্তি)/.test(q)) {
    const foreign = scholarships.filter((s) => s.name);
    const names = foreign
      .map((s) => `${s.name} (${s.place ?? ""})`)
      .join(", ");
    return `সাইটে ${foreign.length}টি বিদেশি স্কলারশিপের তথ্য আছে — ${names}। এছাড়া দেশি উপবৃত্তির তথ্যও আছে। বিস্তারিত দেখতে স্কলারশিপের পেজে যাও।`;
  }

  if (/(কোর্স|course|শিখতে|ফ্রি ক্লাস)/.test(q)) {
    const sample = courses
      .slice(0, 4)
      .map((c) => c.title)
      .join(", ");
    return `সাইটে ${courses.length}টি ফ্রি অনলাইন কোর্সের তালিকা আছে — যেমন ${sample}। সব কোর্স দেখতে কোর্সের পেজে যাও।`;
  }

  if (/(রেজাল্ট|result|রোল)/.test(q)) {
    return "রেজাল্ট চেকারে ডিপ্লোমা, SSC/HSC আর BSc রেজাল্ট দেখা যায় — রোল নম্বর আর রেজিস্ট্রেশন নম্বর লাগে। রোল নম্বর কখনোই সংরক্ষণ করা হয় না। রেজাল্টের পেজে গিয়ে দেখো।";
  }

  if (/(বই|book|পাঠ্যবই)/.test(q)) {
    return `সাইটে ${books.length}টি বইয়ের তালিকা আছে — NCTB-র পাঠ্যবইসহ। বইয়ের পেজে গিয়ে দেখো।`;
  }

  if (/(যোগাযোগ|contact|ইমেইল|email|সাপোর্ট|support)/.test(q)) {
    return "আমাদের সাথে যোগাযোগ করতে ইমেইল করো — autojukti@gmail.com। অথবা যোগাযোগের পেজ থেকে মতামত পাঠাতে পারো।";
  }

  if (/(সিভি|cv|সিভি মেকার)/.test(q)) {
    return "CV Maker দিয়ে ফ্রিতে নিজের CV বানাতে পারো, আর সেই CV দিয়ে চাকরি খুঁজতেও পারো। CV Maker পেজে গিয়ে দেখো।";
  }

  if (/(পরীক্ষা|mcq|মডেল টেস্ট|প্রস্তুতি|bcs|বিসিএস)/.test(q)) {
    return "জব পরীক্ষার প্রস্তুতি পেজে MCQ পরীক্ষা দেওয়া যায় — BCS, ব্যাংক, প্রাইমারি শিক্ষক আর NTRCA-র আগের প্রশ্নের ধাঁচে, মোট ৩৬০টি প্রশ্ন।";
  }

  if (/(কী কী আছে|কি কি আছে|কী করতে পার|সাহায্য|help|হেল্প)/.test(q)) {
    return "আমি চাকরির বিজ্ঞপ্তি, স্কলারশিপ, CGPA হিসাব, ফ্রি কোর্স, বই, রেজাল্ট আর জব পরীক্ষার প্রস্তুতি নিয়ে সাহায্য করতে পারি। যেকোনো একটা বিষয়ে প্রশ্ন করো।";
  }

  return SUPPORT_MSG;
}

async function askWebhook(question: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (data && typeof data === "object") {
      for (const key of ["answer", "text", "reply", "message"]) {
        const v = (data as Record<string, unknown>)[key];
        if (typeof v === "string" && v.trim()) return v.trim();
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export default function AiChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "bot", text: GREETING },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, open]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const question = input.trim();
    if (!question || sending) return;
    setInput("");
    setSending(true);
    setMessages((m) => [...m, { role: "user", text: question }]);

    let reply: string;
    if (isJokeRequest(question)) {
      // জোকের অনুরোধ — ওয়েবহুক না ডেকেই ভদ্রভাবে না বলে দেওয়া হয়।
      reply = JOKE_REFUSAL;
    } else {
      reply = (await askWebhook(question)) ?? localAnswer(question);
    }

    setMessages((m) => [...m, { role: "bot", text: reply }]);
    setSending(false);
  };

  return (
    <>
      {open && (
        <div className="glass fixed bottom-24 right-4 z-50 flex h-[480px] w-[min(92vw,360px)] flex-col overflow-hidden rounded-[20px] sm:right-6">
          <div className="flex items-center gap-3 border-b border-navy/10 bg-white/70 px-4 py-3">
            <Image
              src={asset("/ai-bot-logo.jpg")}
              alt="AI সহকারী"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-bold leading-tight text-navy">
                AI সহকারী
              </p>
              <p className="text-xs text-muted">
                চাকরি · স্কলারশিপ · CGPA · কোর্স
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="চ্যাট বন্ধ করো"
              className="rounded-full px-2 py-1 text-lg font-bold text-muted hover:bg-navy/5"
            >
              ✕
            </button>
          </div>

          <div
            ref={listRef}
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <p
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-relaxed ${
                    m.role === "user"
                      ? "rounded-br-md bg-navy text-white"
                      : "rounded-bl-md bg-white/85 text-ink shadow-sm"
                  }`}
                >
                  {m.text}
                </p>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <p className="rounded-2xl rounded-bl-md bg-white/85 px-3.5 py-2.5 text-[14.5px] text-muted shadow-sm">
                  লিখছি…
                </p>
              </div>
            )}
          </div>

          <form
            onSubmit={send}
            className="flex items-center gap-2 border-t border-navy/10 bg-white/70 px-3 py-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="প্রশ্ন লেখো…"
              aria-label="প্রশ্ন লেখো"
              className="min-w-0 flex-1 rounded-full border border-navy/20 bg-white/90 px-4 py-2.5 text-[15px] text-ink outline-none focus:border-accent"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="shrink-0 rounded-full bg-navy px-4 py-2.5 text-[14px] font-bold text-white disabled:opacity-50"
            >
              পাঠাও
            </button>
          </form>
          <p className="bg-white/70 px-4 pb-2 text-center text-[11.5px] text-muted">
            উত্তর সাইটের যাচাই করা তথ্য থেকেই দেওয়া হয়। আরো জানতে{" "}
            <Link href="/contact" className="font-bold text-accent">
              সাপোর্ট টিম
            </Link>
            ।
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "চ্যাট বন্ধ করো" : "AI সহকারীর সাথে কথা বলো"}
        className="fixed bottom-5 right-4 z-50 h-14 w-14 overflow-hidden rounded-full shadow-lg ring-2 ring-white transition hover:scale-105 sm:right-6"
      >
        <Image
          src={asset("/ai-bot-logo.jpg")}
          alt=""
          width={56}
          height={56}
          className="h-full w-full object-cover"
        />
      </button>
    </>
  );
}
