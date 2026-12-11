"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

// লাইভ সাইটের মতোই feedback টেবিলে লেখা হয়
// (কলাম: name, email, message)।
export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim() || status === "sending") return;
    setStatus("sending");
    const { error } = await supabase.from("feedback").insert({
      name: name.trim() || null,
      email: email.trim() || null,
      message: message.trim(),
    });
    if (error) {
      setStatus("error");
    } else {
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    }
  };

  return (
    <div className="pb-10 pt-10">
      <Link href="/" className="text-sm font-bold text-accent">
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        যোগাযোগ
      </h1>
      <p className="mt-2 max-w-[680px] text-[17px] leading-[1.6] text-muted">
        কোনো তথ্য ভুল মনে হলে, নতুন কিছু যোগ করতে চাইলে, বা যেকোনো প্রশ্ন
        থাকলে আমাদের জানাও — আমরা উত্তর দেওয়ার চেষ্টা করবো।
      </p>

      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">ইমেইল করো</h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          সরাসরি ইমেইল করতে চাইলে এই ঠিকানায় লেখো —{" "}
          <a
            href="mailto:autojukti@gmail.com"
            className="font-bold text-accent"
          >
            autojukti@gmail.com
          </a>
        </p>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">সোশ্যাল মিডিয়া</h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-muted">
          ফেসবুক, লিংকডইন, ইউটিউব আর ইনস্টাগ্রামেও আমাদের পাবে — ফলো করো,
          আপডেট পাও।
        </p>
        <div className="mt-4 flex gap-2.5">
          {[
            {
              label: "Facebook",
              href: "https://www.facebook.com/atuojukt",
              mark: "f",
            },
            {
              label: "LinkedIn",
              href: "https://www.linkedin.com/company/auto-jukti/",
              mark: "in",
            },
            {
              label: "YouTube",
              href: "https://www.youtube.com/channel/UCU-vUv9KHAl1mlR6BjDjLvQ",
              mark: "▶",
            },
            {
              label: "Instagram",
              href: "https://www.instagram.com/autojukti/",
              mark: "◎",
            },
          ].map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              title={s.label}
              aria-label={s.label}
              className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-navy text-[16px] font-bold leading-none text-white hover:bg-accent"
            >
              {s.mark}
            </a>
          ))}
        </div>
      </div>

      <div className="glass mt-6 rounded-[20px] p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy">মতামত পাঠাও</h2>
        {status === "sent" ? (
          <div className="mt-4 rounded-2xl border border-green-500/30 bg-green-50/80 p-4">
            <p className="text-[16px] font-bold text-green-800">
              ধন্যবাদ! তোমার বার্তা পৌঁছে গেছে।
            </p>
            <p className="mt-1 text-[15px] text-green-800/80">
              আরো কিছু জানাতে চাইলে{" "}
              <a
                href="mailto:autojukti@gmail.com"
                className="font-bold underline"
              >
                autojukti@gmail.com
              </a>
              -এ ইমেইল করতে পারো।
            </p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="mt-3 rounded-full border border-navy/20 bg-white/75 px-5 py-2 text-sm font-bold text-navy"
            >
              আরেকটা বার্তা পাঠাও
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-muted">
                তোমার নাম (ঐচ্ছিক)
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="যেমন: রহিম উদ্দিন"
                className="w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-accent"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-muted">
                ইমেইল (ঐচ্ছিক — উত্তর পেতে চাইলে দাও)
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-accent"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-muted">
                তোমার বার্তা *
              </span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={5}
                placeholder="ভুল তথ্য, নতুন পরামর্শ, বা যেকোনো প্রশ্ন লেখো…"
                className="w-full resize-y rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 text-[16px] text-ink outline-none focus:border-accent"
              />
            </label>
            <button
              type="submit"
              disabled={status === "sending" || !message.trim()}
              className="rounded-full bg-navy px-6 py-2.5 text-[15px] font-bold text-white disabled:opacity-50"
            >
              {status === "sending" ? "পাঠানো হচ্ছে…" : "বার্তা পাঠাও"}
            </button>
            {status === "error" && (
              <div className="rounded-2xl border border-red-400/40 bg-red-50/80 p-4">
                <p className="text-[15px] leading-relaxed text-red-800">
                  বার্তা পাঠানো যায়নি — নেটওয়ার্কে সমস্যা হতে পারে। সরাসরি
                  ইমেইল করো —{" "}
                  <a
                    href="mailto:autojukti@gmail.com"
                    className="font-bold underline"
                  >
                    autojukti@gmail.com
                  </a>
                </p>
              </div>
            )}
          </form>
        )}
      </div>

      <p className="mt-6 text-sm leading-relaxed text-muted">
        তোমার তথ্য কীভাবে সংরক্ষণ করা হয়, জানতে দেখো{" "}
        <Link href="/privacy" className="font-bold text-accent">
          গোপনীয়তা নীতি
        </Link>
        ।
      </p>
    </div>
  );
}
