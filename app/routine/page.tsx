"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "st_routine_v1";

const DAYS = [
  "শনিবার",
  "রবিবার",
  "সোমবার",
  "মঙ্গলবার",
  "বুধবার",
  "বৃহস্পতিবার",
  "শুক্রবার",
] as const;

type Day = (typeof DAYS)[number];

interface RoutineRow {
  id: string;
  day: Day;
  subject: string;
  start: string;
  end: string;
}

function isRoutineRow(v: unknown): v is RoutineRow {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.day === "string" &&
    (DAYS as readonly string[]).includes(o.day) &&
    typeof o.subject === "string" &&
    typeof o.start === "string" &&
    typeof o.end === "string"
  );
}

function newRow(): RoutineRow {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    day: "শনিবার",
    subject: "",
    start: "",
    end: "",
  };
}

export default function RoutinePage() {
  const [rows, setRows] = useState<RoutineRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  // মাউন্টে localStorage থেকে রুটিন লোড করো।
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setRows(parsed.filter(isRoutineRow));
        }
      }
    } catch {
      // ভাঙা ডেটা থাকলে খালি রুটিন দিয়ে শুরু করো।
    }
    setLoaded(true);
  }, []);

  // যেকোনো পরিবর্তন হলেই localStorage-এ সংরক্ষণ করো।
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
    } catch {
      // স্টোরেজ ভরে গেলে চুপচাপ এড়িয়ে যাও — পেজে কিছু ভাঙবে না।
    }
  }, [rows, loaded]);

  // দেখানোর সময় দিনের ক্রমে (শনি → শুক্র), তারপর শুরুর সময়ে সাজাও।
  const sortedRows = useMemo(
    () =>
      [...rows].sort((a, b) => {
        const d = DAYS.indexOf(a.day) - DAYS.indexOf(b.day);
        if (d !== 0) return d;
        return a.start.localeCompare(b.start);
      }),
    [rows],
  );

  const updateRow = (id: string, patch: Partial<RoutineRow>) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    );
  };

  const deleteRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="pb-10 pt-10">
      {/* প্রিন্টের সময় সাইটের হেডার/ফুটার লুকাও — layout.tsx ছোঁয়া হয়নি। */}
      <style>{`@media print {
  header, footer { display: none !important; }
  body { background: #fff !important; }
}`}</style>

      <Link
        href="/"
        className="text-sm font-bold text-accent print:hidden"
      >
        ← হোমে ফিরে যাও
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        ক্লাস রুটিন
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted print:hidden">
        নিজের সাপ্তাহিক ক্লাস রুটিন বানাও — দিন, বিষয় আর সময় বসাও। রুটিন
        তোমার ব্রাউজারেই সংরক্ষিত থাকবে, আর প্রিন্ট বাটনে চাপ দিলে পরিষ্কার
        কপি ছাপা যাবে।
      </p>

      <div className="mt-8 flex flex-wrap gap-3 print:hidden">
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, newRow()])}
          className="rounded-full bg-navy px-5 py-2.5 text-[15px] font-bold text-white"
        >
          + নতুন ক্লাস যোগ করো
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          disabled={rows.length === 0}
          className="rounded-full border border-navy/20 bg-white/75 px-5 py-2.5 text-[15px] font-bold text-navy disabled:opacity-40"
        >
          🖨️ প্রিন্ট করো
        </button>
        {rows.length > 0 && (
          <button
            type="button"
            onClick={() => setRows([])}
            className="rounded-full border border-navy/20 bg-white/75 px-5 py-2.5 text-[15px] font-bold text-navy"
          >
            সব মুছে ফেলো
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="glass mt-6 rounded-[20px] p-8 text-center">
          <p className="text-[18px] font-bold">এখনো কোনো ক্লাস যোগ করা হয়নি</p>
          <p className="mt-2 text-[16px] leading-relaxed text-muted">
            উপরের “নতুন ক্লাস যোগ করো” বাটনে চাপ দিয়ে তোমার সাপ্তাহিক রুটিন
            বানানো শুরু করো।
          </p>
        </div>
      ) : (
        <div className="glass mt-6 overflow-x-auto rounded-[20px] print:border-0 print:shadow-none">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-navy/15">
                <th className="px-4 py-3 text-[14px] font-bold text-muted">
                  দিন
                </th>
                <th className="px-4 py-3 text-[14px] font-bold text-muted">
                  বিষয়
                </th>
                <th className="px-4 py-3 text-[14px] font-bold text-muted">
                  শুরু
                </th>
                <th className="px-4 py-3 text-[14px] font-bold text-muted">
                  শেষ
                </th>
                <th className="px-4 py-3 print:hidden" aria-label="মুছুন" />
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-navy/10 last:border-0"
                >
                  <td className="px-4 py-3">
                    <select
                      value={row.day}
                      onChange={(e) =>
                        updateRow(row.id, { day: e.target.value as Day })
                      }
                      aria-label="দিন"
                      className="rounded-xl border border-navy/20 bg-white/85 px-3 py-2 text-[15px] font-semibold text-ink outline-none focus:border-accent print:border-0 print:bg-transparent print:px-0"
                    >
                      {DAYS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={row.subject}
                      onChange={(e) =>
                        updateRow(row.id, { subject: e.target.value })
                      }
                      placeholder="যেমন: গণিত"
                      aria-label="বিষয়"
                      className="w-full min-w-[140px] rounded-xl border border-navy/20 bg-white/85 px-3 py-2 text-[15px] text-ink outline-none focus:border-accent print:border-0 print:bg-transparent print:px-0"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="time"
                      value={row.start}
                      onChange={(e) =>
                        updateRow(row.id, { start: e.target.value })
                      }
                      aria-label="শুরুর সময়"
                      className="rounded-xl border border-navy/20 bg-white/85 px-3 py-2 text-[15px] text-ink outline-none focus:border-accent print:border-0 print:bg-transparent print:px-0"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="time"
                      value={row.end}
                      onChange={(e) =>
                        updateRow(row.id, { end: e.target.value })
                      }
                      aria-label="শেষের সময়"
                      className="rounded-xl border border-navy/20 bg-white/85 px-3 py-2 text-[15px] text-ink outline-none focus:border-accent print:border-0 print:bg-transparent print:px-0"
                    />
                  </td>
                  <td className="px-4 py-3 text-right print:hidden">
                    <button
                      type="button"
                      onClick={() => deleteRow(row.id)}
                      aria-label="এই ক্লাস মুছে ফেলো"
                      className="rounded-full border border-navy/20 bg-white/75 px-3.5 py-1.5 text-[13px] font-bold text-navy"
                    >
                      ✕ মুছুন
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 text-sm leading-relaxed text-muted print:hidden">
        রুটিন শুধু এই ব্রাউজারে সংরক্ষিত হয় — অন্য ডিভাইস বা ব্রাউজারে দেখা
        যাবে না। প্রিন্ট করলে শুধু রুটিনের টেবিলটাই ছাপা হবে।
      </p>
    </div>
  );
}
