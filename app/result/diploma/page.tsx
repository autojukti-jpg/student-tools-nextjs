"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BTEB_API,
  BTEB_NOT_FOUND,
  RES_BAD_RESPONSE,
  RES_NET_ERR,
  btnPrimaryCls,
  digitsOnly,
  fmtBnDate,
  hasValue,
  inputCls,
  isObj,
  labelCls,
  str,
  ErrorBox,
  LoadingBox,
  OfficialLink,
  PrintButton,
  PrintStyles,
  PrivacyNote,
} from "@/lib/result-shared";

/*
 * ডিপ্লোমা রেজাল্ট — BTEB। শুধু রোল নম্বর + কারিকুলাম লাগে,
 * রেজিস্ট্রেশন নম্বর বা Captcha লাগে না।
 * ফ্লো পুরনো ট্যাব-ওয়ালা পাতা থেকে হুবহু নেওয়া।
 */

type BtebResultEntry = {
  gpa?: string | number | null;
  cgpa?: string | number | null;
  date?: string | null;
};

type BtebSemester = {
  semester?: string | number | null;
  status?: string | null;
  results?: BtebResultEntry[];
};

type BtebRecord = {
  roll?: string | number | null;
  curriculumId?: string | number | null;
  regulation?: string | number | null;
  institute?: {
    name?: string;
    nameBn?: string;
    district?: string;
  } | null;
  semesterResults?: BtebSemester[];
  currentFailedSubjects?: Array<
    | string
    | { subName?: string; name?: string; originSemester?: string | number | null }
  >;
};

type Curriculum = { id: string; name: string };

/* পুরনো সাইটে বেক করা কারিকুলাম তালিকা — API থেকে নতুন তালিকা না এলে এটাই থাকে। */
const FALLBACK_CURRICULUMS: Curriculum[] = [
  { id: "15", name: "Diploma in Engineering" },
  { id: "19", name: "Diploma in Textile Engineering" },
  { id: "23", name: "Diploma in Agriculture" },
  { id: "74", name: "Diploma in Fisheries" },
  { id: "20", name: "Diploma in Forestry" },
  { id: "75", name: "Diploma in Medical Technology" },
  { id: "72", name: "Diploma in Livestock" },
];

/*
 * এক রোলে একাধিক রেকর্ড আসতে পারে — যেমন খাতা পুনঃনিরীক্ষণের এন্ট্রি
 * (regulation 0, semester 0, কোনো GPA নেই) + আসল রেকর্ড। আসল রেকর্ডটাই
 * বেছে নাও: আসল GPA/CGPA থাকলে +1000, প্রতিটা GPA-তে +1, regulation
 * 2000-এর বেশি হলে +10; সমান স্কোরে সর্বশেষ activity-র তারিখ জেতে।
 */
function btebPickBestRecord(list: BtebRecord[]): BtebRecord {
  let best: BtebRecord | null = null;
  let bestScore = -1;
  let bestLatest = -1;
  list.forEach((it) => {
    if (!it || typeof it !== "object") return;
    let gpas = 0;
    let latest = 0;
    const sems = Array.isArray(it.semesterResults) ? it.semesterResults : [];
    sems.forEach((s) => {
      if (!s || !Array.isArray(s.results)) return;
      s.results.forEach((r) => {
        if (!r) return;
        if (hasValue(r.gpa) || hasValue(r.cgpa)) gpas++;
        if (r.date) {
          const t = Date.parse(r.date);
          if (!Number.isNaN(t) && t > latest) latest = t;
        }
      });
    });
    let score = (gpas > 0 ? 1000 : 0) + gpas;
    if (it.regulation != null && parseInt(String(it.regulation), 10) > 2000)
      score += 10;
    if (score > bestScore || (score === bestScore && latest > bestLatest)) {
      best = it;
      bestScore = score;
      bestLatest = latest;
    }
  });
  return best ?? list[0];
}

const btebRegulation = (it: BtebRecord): string => {
  const r = parseInt(String(it.regulation ?? ""), 10);
  return !Number.isNaN(r) && r > 2000 ? String(r) : "";
};

const btebHasGpa = (sem: BtebSemester): boolean =>
  Array.isArray(sem.results) &&
  sem.results.some((r) => r && (hasValue(r.gpa) || hasValue(r.cgpa)));

function DiplomaResult({ item, curriculumName }: { item: BtebRecord; curriculumName: string }) {
  const inst = item.institute && typeof item.institute === "object" ? item.institute : {};
  const instLine = [inst.name || "", inst.nameBn || ""].filter(Boolean).join(" · ");
  const instFull = inst.district
    ? instLine
      ? `${instLine} — ${inst.district}`
      : inst.district
    : instLine;
  const reg = btebRegulation(item);

  const sems = (Array.isArray(item.semesterResults) ? [...item.semesterResults] : []).sort(
    (a, b) => (parseInt(String(a.semester ?? ""), 10) || 0) - (parseInt(String(b.semester ?? ""), 10) || 0),
  );

  let finalCgpa: string | number | null = null;
  sems.forEach((sem) => {
    if (!sem || !Array.isArray(sem.results)) return;
    sem.results.forEach((r) => {
      if (r && hasValue(r.cgpa)) finalCgpa = r.cgpa;
    });
  });

  const failed: string[] = (Array.isArray(item.currentFailedSubjects)
    ? item.currentFailedSubjects
    : []
  )
    .map((f) => {
      if (!f) return "";
      const nm = typeof f === "object" ? f.subName || f.name || "" : String(f);
      const os =
        typeof f === "object" && f.originSemester != null
          ? ` (Semester ${f.originSemester})`
          : "";
      return nm ? nm + os : "";
    })
    .filter(Boolean);

  return (
    <div id="result-print-area">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-white/80 px-4 py-3">
          <span className="block text-sm text-muted">Roll</span>
          <b className="text-[17px] text-navy">{str(item.roll)}</b>
        </div>
        {curriculumName && (
          <div className="rounded-xl bg-white/80 px-4 py-3">
            <span className="block text-sm text-muted">Curriculum</span>
            <b className="text-[17px] text-navy">{curriculumName}</b>
          </div>
        )}
        {reg && (
          <div className="rounded-xl bg-white/80 px-4 py-3">
            <span className="block text-sm text-muted">Regulation / Probidhan</span>
            <b className="text-[17px] text-navy">{reg}</b>
          </div>
        )}
        {instFull && (
          <div className="rounded-xl bg-white/80 px-4 py-3">
            <span className="block text-sm text-muted">Institute</span>
            <b className="text-[17px] text-navy">{instFull}</b>
          </div>
        )}
      </div>

      {hasValue(finalCgpa) && (
        <div className="mt-5 rounded-2xl bg-navy px-5 py-4 text-center text-white">
          <span className="block text-sm opacity-80">Final CGPA</span>
          <b className="font-display text-[44px] font-extrabold leading-none">
            {str(finalCgpa)}
          </b>
        </div>
      )}

      {sems.map((sem, i) => {
        if (!sem) return null;
        const semNo = parseInt(String(sem.semester ?? ""), 10);
        if ((Number.isNaN(semNo) || semNo <= 0) && !btebHasGpa(sem)) return null;
        const results = Array.isArray(sem.results) ? sem.results : [];
        let gpa: string | number | null = null;
        results.forEach((r) => {
          if (r && hasValue(r.gpa)) gpa = r.gpa;
        });
        const rows = results
          .map((r) => {
            if (!r) return null;
            const parts: string[] = [];
            if (r.date) parts.push(`তারিখ: ${fmtBnDate(r.date)}`);
            if (hasValue(r.gpa)) parts.push(`GPA: ${str(r.gpa)}`);
            if (hasValue(r.cgpa)) parts.push(`CGPA: ${str(r.cgpa)}`);
            return parts.length ? parts.join(" · ") : null;
          })
          .filter(Boolean);
        return (
          <div key={i} className="mt-4 rounded-xl border border-navy/10 bg-white/80 p-4">
            <h4 className="flex flex-wrap items-center gap-2 text-[16px] font-bold text-navy">
              Semester {str(sem.semester)}
              {hasValue(gpa) ? (
                <span className="rounded-full bg-navy px-3 py-0.5 text-sm font-bold text-white">
                  GPA {str(gpa)}
                </span>
              ) : sem.status ? (
                <span className="rounded-full bg-white px-3 py-0.5 text-sm font-bold text-muted">
                  {sem.status}
                </span>
              ) : null}
            </h4>
            {rows.length > 0 && (
              <ul className="mt-2 space-y-1 text-[15px] text-ink">
                {rows.map((row, j) => (
                  <li key={j}>{row}</li>
                ))}
              </ul>
            )}
          </div>
        );
      })}

      {failed.length > 0 && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h4 className="text-[16px] font-bold text-amber-900">
            ⚠️ Referred / Failed সাবজেক্ট
          </h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-amber-900">
            {failed.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 text-sm text-muted">
        ফলাফল BTEB-র অফিসিয়াল ডেটা থেকে নেওয়া
      </p>
    </div>
  );
}

function DiplomaForm() {
  const [curriculums, setCurriculums] = useState<Curriculum[]>(FALLBACK_CURRICULUMS);
  const [curriculumId, setCurriculumId] = useState("15");
  const [roll, setRoll] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<BtebRecord | null>(null);

  /* API থেকে কারিকুলাম তালিকা আনো — না এলে বেক করা তালিকাই থাকবে। */
  useEffect(() => {
    fetch(`${BTEB_API}?action=curriculums`)
      .then((r) => r.json())
      .then((j: unknown) => {
        let list: unknown = null;
        if (Array.isArray(j)) list = j;
        else if (isObj(j) && Array.isArray(j.data)) list = j.data;
        else if (isObj(j) && Array.isArray(j.curriculums)) list = j.curriculums;
        if (!Array.isArray(list) || !list.length) return;
        const parsed: Curriculum[] = [];
        list.forEach((c) => {
          if (!isObj(c)) return;
          const id = c.id ?? c.curriculumId ?? c.curriculumCode ?? c.code;
          const name = c.name ?? c.curriculumName ?? c.title;
          if (id == null || !name) return;
          if (c.isActive === false) return;
          parsed.push({ id: String(id), name: String(name) });
        });
        if (!parsed.length) return;
        setCurriculums(parsed);
        setCurriculumId((cur) => {
          if (parsed.some((p) => p.id === cur)) return cur;
          const eng = parsed.find((p) => /Diploma in Engineering/i.test(p.name));
          return eng ? eng.id : parsed[0].id;
        });
      })
      .catch(() => {
        /* বেক করা তালিকা থাকবে — কিছু করার নেই */
      });
  }, []);

  const curriculumName =
    curriculums.find((c) => c.id === curriculumId)?.name ?? "";

  const check = async () => {
    const cleanRoll = digitsOnly(roll);
    if (!cleanRoll) {
      setError(BTEB_NOT_FOUND);
      setResult(null);
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const url = `${BTEB_API}?action=result&roll=${encodeURIComponent(
        cleanRoll,
      )}&curriculumId=${encodeURIComponent(curriculumId)}`;
      const res = await fetch(url);
      const j: unknown = await res.json().catch(() => null);
      if (!j || typeof j !== "object") {
        setError(RES_BAD_RESPONSE);
        return;
      }
      const obj = j as { success?: boolean; error?: string; data?: unknown };
      let item: BtebRecord | null = null;
      if (obj.success !== false) {
        if (Array.isArray(obj.data) && obj.data.length)
          item = btebPickBestRecord(obj.data as BtebRecord[]);
        else if (isObj(obj.data)) item = obj.data as BtebRecord;
      }
      if (!item) {
        setError(obj.error ? String(obj.error) : BTEB_NOT_FOUND);
        return;
      }
      setResult(item);
    } catch {
      setError(RES_NET_ERR);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3 className="text-[20px] font-bold text-navy">BTEB Individual Results</h3>
      <p className="mt-1 text-[15px] text-muted">
        ডিপ্লোমা আর পলিটেকনিক রেজাল্ট — রোল নম্বর দিলেই দেখা যাবে
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelCls}>Curriculum / Exam</span>
          <select
            value={curriculumId}
            onChange={(e) => setCurriculumId(e.target.value)}
            className={inputCls}
          >
            {curriculums.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>Roll Number *</span>
          <input
            type="text"
            value={roll}
            onChange={(e) => setRoll(e.target.value)}
            placeholder="যেমন: 921514"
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
      {!loading && result && (
        <>
          <div className="mt-6">
            <DiplomaResult item={result} curriculumName={curriculumName} />
          </div>
          <PrintButton />
        </>
      )}
      {(!result || error) && (
        <OfficialLink
          href="https://result.bteb.gov.bd"
          label="BTEB-র অফিসিয়াল রেজাল্ট সাইটে দেখো"
        />
      )}
      <PrivacyNote />
    </div>
  );
}

export default function DiplomaResultPage() {
  return (
    <div className="pb-10 pt-10">
      <PrintStyles />
      <Link href="/result" className="text-sm font-bold text-accent">
        ← সব রেজাল্ট
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        ডিপ্লোমা রেজাল্ট
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        BTEB-র ডিপ্লোমা আর পলিটেকনিক রেজাল্ট — শুধু রোল নম্বর দিলেই হবে,
        রেজিস্ট্রেশন নম্বর বা Captcha লাগে না।
      </p>
      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <DiplomaForm />
      </div>
    </div>
  );
}
