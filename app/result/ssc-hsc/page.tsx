"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  EBR_API,
  RES_BAD_RESPONSE,
  RES_NET_ERR,
  btnGhostCls,
  btnPrimaryCls,
  digitsOnly,
  inputCls,
  isObj,
  labelCls,
  prettyKey,
  ErrorBox,
  LoadingBox,
  OfficialLink,
  PrintButton,
  PrintStyles,
  PrivacyNote,
} from "@/lib/result-shared";

/*
 * SSC / HSC রেজাল্ট — শিক্ষা বোর্ড। রোল + রেজিস্ট্রেশন নম্বর +
 * ছবির Captcha লাগে।
 * ফ্লো পুরনো ট্যাব-ওয়ালা পাতা থেকে হুবহু নেওয়া।
 */

type EbrExam = "ssc" | "hsc";
type EbrData = Record<string, unknown>;

const BOARDS: { value: string; label: string }[] = [
  { value: "dhaka", label: "ঢাকা" },
  { value: "barisal", label: "বরিশাল" },
  { value: "chittagong", label: "চট্টগ্রাম" },
  { value: "comilla", label: "কুমিল্লা" },
  { value: "dinajpur", label: "দিনাজপুর" },
  { value: "jessore", label: "যশোর" },
  { value: "rajshahi", label: "রাজশাহী" },
  { value: "sylhet", label: "সিলেট" },
  { value: "mymensingh", label: "ময়মনসিংহ" },
  { value: "madrasah", label: "মাদ্রাসা" },
  { value: "tec", label: "টেকনিক্যাল" },
];

const EBR_YEARS = ["2024", "2025", "2026"];

/* বোর্ড API যেভাবেই ডেটা দিক, সেভাবেই দেখাও: scalar ঘর key-value,
   প্রথম array-of-objects টেবিল, GPA বড় করে। */
function BoardResult({ data }: { data: EbrData }) {
  let gpaVal: string | null = null;
  let mainRows: Record<string, unknown>[] | null = null;
  let mainTitle = "";
  const extraTables: { title: string; rows: Record<string, unknown>[] }[] = [];
  const info: { label: string; value: string }[] = [];

  Object.keys(data).forEach((k) => {
    const v = data[k];
    if (v === null || v === undefined || v === "") return;
    if (Array.isArray(v)) {
      if (v.length && v.every((x) => isObj(x))) {
        if (!mainRows) {
          mainRows = v as Record<string, unknown>[];
          mainTitle = k;
        } else {
          extraTables.push({ title: k, rows: v as Record<string, unknown>[] });
        }
      } else if (v.length) {
        info.push({ label: prettyKey(k), value: v.join(", ") });
      }
      return;
    }
    if (isObj(v)) {
      Object.keys(v).forEach((k2) => {
        const v2 = v[k2];
        if (v2 !== null && v2 !== undefined && v2 !== "" && typeof v2 !== "object") {
          if (/gpa/i.test(k2) && gpaVal === null) gpaVal = String(v2);
          info.push({ label: prettyKey(k2), value: String(v2) });
        }
      });
      return;
    }
    if (/gpa/i.test(k) && gpaVal === null) gpaVal = String(v);
    info.push({ label: prettyKey(k), value: String(v) });
  });

  const renderTable = (title: string, rows: Record<string, unknown>[]) => {
    const cols: string[] = [];
    rows.forEach((r) => {
      Object.keys(r).forEach((k) => {
        if (
          cols.indexOf(k) < 0 &&
          !isObj(r[k]) &&
          !Array.isArray(r[k])
        )
          cols.push(k);
      });
    });
    if (!cols.length) return null;
    return (
      <div className="mt-4 overflow-x-auto rounded-xl border border-navy/10 bg-white/80 p-4">
        <h4 className="text-[16px] font-bold capitalize text-navy">
          {prettyKey(title)}
        </h4>
        <table className="mt-2 w-full border-collapse text-[15px]">
          <thead>
            <tr>
              {cols.map((c) => (
                <th
                  key={c}
                  className="border-b border-navy/15 px-2 py-2 text-left font-bold text-navy"
                >
                  {prettyKey(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-navy/5">
                {cols.map((c) => (
                  <td key={c} className="px-2 py-2">
                    {r[c] === null || r[c] === undefined ? "" : String(r[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div id="result-print-area">
      {info.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {info.map((f, i) => (
            <div key={i} className="rounded-xl bg-white/80 px-4 py-3">
              <span className="block text-sm capitalize text-muted">{f.label}</span>
              <b className="text-[17px] text-navy">{f.value}</b>
            </div>
          ))}
        </div>
      )}
      {gpaVal !== null && gpaVal !== "" && (
        <div className="mt-5 rounded-2xl bg-navy px-5 py-4 text-center text-white">
          <span className="block text-sm opacity-80">GPA</span>
          <b className="font-display text-[44px] font-extrabold leading-none">
            {gpaVal}
          </b>
        </div>
      )}
      {mainRows && renderTable(mainTitle, mainRows)}
      {extraTables.map((t, i) => (
        <div key={i}>{renderTable(t.title, t.rows)}</div>
      ))}
      <p className="mt-4 text-sm text-muted">
        ফলাফল শিক্ষা বোর্ডের অফিসিয়াল রেজাল্ট সিস্টেম থেকে নেওয়া
      </p>
    </div>
  );
}

function EbrForm() {
  const [exam, setExam] = useState<EbrExam>("ssc");
  const [board, setBoard] = useState("dhaka");
  const [year, setYear] = useState("2025");
  const [roll, setRoll] = useState("");
  const [reg, setReg] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [session, setSession] = useState("");
  const [captchaImg, setCaptchaImg] = useState("");
  const [captchaState, setCaptchaState] = useState<"idle" | "loading" | "error">("idle");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [captchaHint, setCaptchaHint] = useState("");
  const [result, setResult] = useState<EbrData | null>(null);

  const loadCaptcha = useCallback(async (ex: EbrExam) => {
    setCaptchaState("loading");
    setCaptchaImg("");
    try {
      const res = await fetch(
        `${EBR_API}?action=captcha&exam=${encodeURIComponent(ex)}`,
      );
      const j: unknown = await res.json().catch(() => null);
      if (!isObj(j) || !j.success || !j.captchaImage) {
        setCaptchaState("error");
        return;
      }
      setSession(typeof j.session === "string" ? j.session : "");
      let src = String(j.captchaImage);
      if (!src.startsWith("data:")) src = `data:image/jpeg;base64,${src}`;
      setCaptchaImg(src);
      setCaptchaState("idle");
      setCaptcha("");
    } catch {
      setCaptchaState("error");
    }
  }, []);

  /* পরীক্ষা বদলালে নতুন Captcha আনো (পুরনো সাইটের মতো lazy-load)। */
  useEffect(() => {
    loadCaptcha(exam);
  }, [exam, loadCaptcha]);

  const check = async () => {
    const cleanRoll = digitsOnly(roll);
    const cleanReg = digitsOnly(reg);
    const cleanCaptcha = captcha.trim();
    if (!cleanRoll || !cleanReg || !cleanCaptcha) {
      setError("সব ঘর পূরণ করো — রোল, রেজিস্ট্রেশন নম্বর আর ছবির Captcha লেখাটা লিখতে হবে");
      setResult(null);
      return;
    }
    setLoading(true);
    setError("");
    setCaptchaHint("");
    setResult(null);
    try {
      const url =
        `${EBR_API}?action=result&exam=${encodeURIComponent(exam)}` +
        `&year=${encodeURIComponent(year)}` +
        `&board=${encodeURIComponent(board)}` +
        `&roll=${encodeURIComponent(cleanRoll)}` +
        `&reg=${encodeURIComponent(cleanReg)}` +
        `&captcha=${encodeURIComponent(cleanCaptcha)}` +
        `&session=${encodeURIComponent(session)}`;
      const res = await fetch(url);
      const j: unknown = await res.json().catch(() => null);
      if (!j || typeof j !== "object") {
        setError(RES_BAD_RESPONSE);
        return;
      }
      const obj = j as { success?: boolean; error?: string; data?: unknown };
      if (obj.success && isObj(obj.data)) {
        setResult(obj.data);
        return;
      }
      const err = obj.error
        ? String(obj.error)
        : "ফলাফল পাওয়া যায়নি — তথ্যগুলো মিলিয়ে আবার চেষ্টা করো";
      setError(err);
      if (/captcha/i.test(err)) {
        loadCaptcha(exam);
        setCaptchaHint(
          "Captcha মেলেনি — উপরে নতুন Captcha দেওয়া হলো, ছবির লেখাটা দেখে আবার লিখে চেষ্টা করো।",
        );
      }
    } catch {
      setError(RES_NET_ERR);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3 className="text-[20px] font-bold text-navy">
        {exam === "ssc" ? "SSC Result" : "HSC Result"}
      </h3>
      <p className="mt-1 text-[15px] text-muted">
        বোর্ড, সাল, রোল আর রেজিস্ট্রেশন নম্বর দিয়ে তোমার {exam.toUpperCase()}{" "}
        রেজাল্ট দেখো
      </p>

      <div className="mt-5 flex gap-3" role="group" aria-label="পরীক্ষা বেছে নাও">
        {(["ssc", "hsc"] as EbrExam[]).map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => {
              setExam(e);
              setResult(null);
              setError("");
            }}
            className={`rounded-full px-5 py-2.5 text-[15px] font-bold ${
              exam === e
                ? "bg-navy text-white"
                : "border border-navy/20 bg-white/75 text-navy"
            }`}
          >
            {e.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelCls}>Board *</span>
          <select
            value={board}
            onChange={(e) => setBoard(e.target.value)}
            className={inputCls}
          >
            {BOARDS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>Year / সাল *</span>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className={inputCls}
          >
            {EBR_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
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
        <label className="block sm:col-span-2">
          <span className={labelCls}>Captcha *</span>
          <span className="flex flex-wrap items-center gap-3">
            <span className="flex min-h-[52px] min-w-[160px] items-center justify-center overflow-hidden rounded-xl border border-navy/20 bg-white/85">
              {captchaState === "loading" ? (
                <span className="px-3 text-sm text-muted">Captcha আসছে…</span>
              ) : captchaState === "error" ? (
                <span className="px-3 text-sm text-muted">
                  Captcha আনা যায়নি — &quot;নতুন&quot; চাপো
                </span>
              ) : captchaImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="Captcha ছবি" src={captchaImg} className="max-h-[52px]" />
              ) : (
                <span className="px-3 text-sm text-muted">Captcha আসছে…</span>
              )}
            </span>
            <input
              type="text"
              value={captcha}
              onChange={(e) => setCaptcha(e.target.value)}
              placeholder="ছবির লেখাটা লেখো"
              autoComplete="off"
              className={`${inputCls} w-[220px] max-w-full`}
            />
            <button
              type="button"
              onClick={() => loadCaptcha(exam)}
              className={btnGhostCls}
            >
              ↻ নতুন
            </button>
          </span>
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
      {!loading && error && (
        <>
          <ErrorBox msg={error} />
          {captchaHint && (
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              {captchaHint}
            </p>
          )}
        </>
      )}
      {!loading && result && (
        <>
          <div className="mt-6">
            <BoardResult data={result} />
          </div>
          <PrintButton />
        </>
      )}
      {(!result || error) && (
        <OfficialLink
          href="https://eboardresults.com"
          label="শিক্ষা বোর্ডের অফিসিয়াল রেজাল্ট সাইটে দেখো"
        />
      )}
      <PrivacyNote />
    </div>
  );
}

export default function SscHscResultPage() {
  return (
    <div className="pb-10 pt-10">
      <PrintStyles />
      <Link href="/result" className="text-sm font-bold text-accent">
        ← সব রেজাল্ট
      </Link>
      <h1 className="mt-4 text-[clamp(30px,5vw,44px)] font-bold leading-tight">
        SSC / HSC রেজাল্ট
      </h1>
      <p className="mt-2 max-w-[640px] text-[17px] leading-[1.6] text-muted">
        শিক্ষা বোর্ডের SSC আর HSC রেজাল্ট — রোল নম্বর, রেজিস্ট্রেশন নম্বর
        আর ছবির Captcha লাগবে।
      </p>
      <div className="glass mt-8 rounded-[20px] p-6 sm:p-8">
        <EbrForm />
      </div>
    </div>
  );
}
