"use client";

import { useState } from "react";
import Link from "next/link";
import {
  NU_API,
  RES_BAD_RESPONSE,
  RES_NET_ERR,
  btnPrimaryCls,
  digitsOnly,
  inputCls,
  labelCls,
  ErrorBox,
  LoadingBox,
  OfficialLink,
  PrintButton,
  PrintStyles,
  PrivacyNote,
} from "@/lib/result-shared";

/*
 * BSc রেজাল্ট — জাতীয় বিশ্ববিদ্যালয় (NU Honours)। বর্ষ, সাল,
 * রোল আর রেজিস্ট্রেশন নম্বর লাগে; Captcha লাগে না।
 * ফ্লো পুরনো ট্যাব-ওয়ালা পাতা থেকে হুবহু নেওয়া।
 *
 * পুরনো সাইটের nu-result ফ্লোতে কোনো Captcha বা CSRF ধাপ নেই — শুধু
 * GET ?action=result&examYear=&year=&roll=&reg= । এখানেও তাই।
 */

type NuTable = string[][];

const NU_EXAM_YEARS: { value: string; label: string }[] = [
  { value: "1", label: "অনার্স ১ম বর্ষ" },
  { value: "2", label: "অনার্স ২য় বর্ষ" },
  { value: "3", label: "অনার্স ৩য় বর্ষ" },
  { value: "4", label: "অনার্স ৪র্থ বর্ষ" },
  { value: "consolidated", label: "Consolidated Result" },
];

/* প্রথম সারিতে কোনো সংখ্যা না থাকলে সেটা হেডার সারি। */
const nuIsHeaderRow = (row: unknown[]): boolean => {
  if (!Array.isArray(row) || row.length < 2) return false;
  let numeric = 0;
  row.forEach((c) => {
    const s = String(c === null || c === undefined ? "" : c).trim();
    if (s !== "" && !Number.isNaN(parseFloat(s)) && /^[\d.,:%/-]+$/.test(s))
      numeric++;
  });
  return numeric === 0;
};

function NuResult({ table, roll }: { table: NuTable; roll: string }) {
  return (
    <div id="result-print-area">
      <div className="overflow-x-auto rounded-xl border border-navy/10 bg-white/80 p-4">
        <table className="w-full border-collapse text-[15px]">
          <tbody>
            {table.map((row, i) => {
              if (!Array.isArray(row)) return null;
              const isHeader = i === 0 && nuIsHeaderRow(row);
              return (
                <tr key={i} className="border-b border-navy/5">
                  {row.map((c, j) =>
                    isHeader ? (
                      <th
                        key={j}
                        className="px-2 py-2 text-left font-bold text-navy"
                      >
                        {c === null || c === undefined ? "" : String(c)}
                      </th>
                    ) : (
                      <td key={j} className="px-2 py-2">
                        {c === null || c === undefined ? "" : String(c)}
                      </td>
                    ),
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-muted">
        রোল {roll} — ফলাফল জাতীয় বিশ্ববিদ্যালয়ের অফিসিয়াল রেজাল্ট সিস্টেম
        থেকে নেওয়া
      </p>
    </div>
  );
}

function NuForm() {
  const [examYear, setExamYear] = useState("1");
  const [year, setYear] = useState("");
  const [roll, setRoll] = useState("");
  const [reg, setReg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [table, setTable] = useState<NuTable | null>(null);
  const [shownRoll, setShownRoll] = useState("");

  const check = async () => {
    const cleanYear = digitsOnly(year);
    const cleanRoll = digitsOnly(roll);
    const cleanReg = digitsOnly(reg);
    if (!cleanYear || !cleanRoll || !cleanReg) {
      setError("সব ঘর পূরণ করো — পরীক্ষার সাল, রোল আর রেজিস্ট্রেশন নম্বর লাগবে");
      setTable(null);
      return;
    }
    setLoading(true);
    setError("");
    setTable(null);
    try {
      const url =
        `${NU_API}?action=result&examYear=${encodeURIComponent(examYear)}` +
        `&year=${encodeURIComponent(cleanYear)}` +
        `&roll=${encodeURIComponent(cleanRoll)}` +
        `&reg=${encodeURIComponent(cleanReg)}`;
      const res = await fetch(url);
      const j: unknown = await res.json().catch(() => null);
      if (!j || typeof j !== "object") {
        setError(RES_BAD_RESPONSE);
        return;
      }
      const obj = j as { success?: boolean; error?: string; table?: unknown };
      if (obj.success && Array.isArray(obj.table) && obj.table.length) {
        setTable(obj.table as NuTable);
        setShownRoll(cleanRoll);
        return;
      }
      setError(
        obj.error
          ? String(obj.error)
          : "ফলাফল পাওয়া যায়নি — তথ্যগুলো মিলিয়ে আবার চেষ্টা করো",
      );
    } catch {
      setError(RES_NET_ERR);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3 className="text-[20px] font-bold text-navy">BSc Result — NU Honours</h3>
      <p className="mt-1 text-[15px] text-muted">
        জাতীয় বিশ্ববিদ্যালয়ের অনার্স রেজাল্ট — বর্ষ, সাল, রোল আর রেজিস্ট্রেশন
        নম্বর দাও
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelCls}>পরীক্ষার বর্ষ *</span>
          <select
            value={examYear}
            onChange={(e) => setExamYear(e.target.value)}
            className={inputCls}
          >
            {NU_EXAM_YEARS.map((y) => (
              <option key={y.value} value={y.value}>
                {y.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>পরীক্ষার সাল *</span>
          <input
            type="text"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="যেমন: 2024"
            inputMode="numeric"
            autoComplete="off"
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Roll Number *</span>
          <input
            type="text"
            value={roll}
            onChange={(e) => setRoll(e.target.value)}
            placeholder="তোমার রোল নম্বর লেখো"
            inputMode="numeric"
            autoComplete="off"
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Registration Number *</span>
          <input
            type="text"
            value={reg}
            onChange={(e) => setReg(e.target.value)}
            placeholder="তোমার রেজিস্ট্রেশন নম্বর লেখো"
            inputMode="numeric"
            autoComplete="off"
            className={inputCls}
          />
        </label>
      </div>
      <button
        type="button"
        onClick={check}
        disabled={loading}
        className={`${btnPrimaryCls} mt-5`}
      >
        {loading ? "Result আসছে…" : "View Result"}
      </button>
      {loading && <LoadingBox />}
      {!loading && error && <ErrorBox msg={error} />}
      {!loading && table && (
        <>
          <div className="mt-6">
            <NuResult table={table} roll={shownRoll} />
          </div>
          <PrintButton />
        </>
      )}
      {(!table || error) && (
        <OfficialLink
          href="https://www.nu.ac.bd/results/"
          label="জাতীয় বিশ্ববিদ্যালয়ের অফিসিয়াল রেজাল্ট সাইটে দেখো"
        />
      )}
      <PrivacyNote />
    </div>
  );
}

export default function BscResultPage() {
  return (
    <div className="pb-10 pt-10">
      <PrintStyles />
      <Link href="/result" className="text-sm font-bold text-accent">
        ← সব রেজাল্ট
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        BSc রেজাল্ট
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        জাতীয় বিশ্ববিদ্যালয়ের BSc (অনার্স) রেজাল্ট — বর্ষ, সাল, রোল আর
        রেজিস্ট্রেশন নম্বর লাগবে; Captcha লাগে না।
      </p>
      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <NuForm />
      </div>
    </div>
  );
}
