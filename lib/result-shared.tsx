/*
 * রেজাল্টের তিন পাতার (ডিপ্লোমা / SSC-HSC / BSc) ভাগ করা হেল্পার আর UI —
 * পুরনো ট্যাব-ওয়ালা app/result/page.tsx থেকে হুবহু নেওয়া, যাতে তিন
 * পাতায় একই লজিক থাকে, কোথাও কপি-পেস্ট না হয়।
 *
 * গোপনীয়তা: রোল/রেজিস্ট্রেশন নম্বর কোথাও লগ করা হয় না, কোনো ট্র্যাকিং
 * কলে পাঠানো হয় না — শুধু রেজাল্ট আনার অনুরোধেই API-তে যায়।
 */

export const BTEB_API =
  "https://transcendent-cocada-d4f0a4.netlify.app/api/bteb-result";
export const EBR_API =
  "https://transcendent-cocada-d4f0a4.netlify.app/api/ebr-result";
export const NU_API =
  "https://transcendent-cocada-d4f0a4.netlify.app/api/nu-result";

export const BTEB_NOT_FOUND =
  "এই রোলের ফলাফল পাওয়া যায়নি — রোল আর কারিকুলাম মিলিয়ে আবার চেষ্টা করো";
export const RES_NET_ERR =
  "সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না — ইন্টারনেট সংযোগ ঠিক আছে কিনা দেখে আবার চেষ্টা করো, অথবা নিচের অফিসিয়াল সাইট থেকে সরাসরি রেজাল্ট দেখে নাও।";
export const RES_BAD_RESPONSE =
  "সার্ভার থেকে ঠিকমতো উত্তর আসেনি — অফিসিয়াল সাইট বদলে গিয়ে থাকতে পারে। নিচের অফিসিয়াল সাইট থেকে সরাসরি রেজাল্ট দেখে নাও।";

/* ---------- shared helpers ---------- */

export const digitsOnly = (v: string) => v.replace(/\D/g, "");

export const fmtBnDate = (d: string | null | undefined): string => {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d);
  try {
    return dt.toLocaleDateString("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dt.toDateString();
  }
};

export const hasValue = (v: unknown): v is string | number =>
  v !== null && v !== undefined && v !== "";

export const str = (v: unknown): string =>
  v === null || v === undefined ? "" : String(v);

export const isObj = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);

export const prettyKey = (k: string): string =>
  k.replace(/_/g, " ").replace(/([a-z0-9])([A-Z])/g, "$1 $2");

/* ---------- shared styles ---------- */

export const inputCls =
  "w-full rounded-xl border border-navy/20 bg-white/85 px-3.5 py-2.5 font-display text-[17px] text-ink outline-none focus:border-accent";
export const labelCls = "mb-1 block text-sm font-semibold text-muted";
export const btnPrimaryCls =
  "rounded-full bg-navy px-7 py-3 text-[16px] font-bold text-white transition hover:bg-accent disabled:opacity-60";
export const btnGhostCls =
  "rounded-full border border-navy/20 bg-white/75 px-5 py-2 text-sm font-bold text-navy transition hover:border-accent hover:text-accent";

/* ---------- shared UI bits ---------- */

export function PrivacyNote() {
  return (
    <p className="mt-4 text-sm leading-relaxed text-muted">
      🔒 তোমার রোল / রেজিস্ট্রেশন নম্বর কোথাও সংরক্ষণ করা হয় না — শুধু
      রেজাল্ট আনার জন্য অফিসিয়াল API-তে পাঠানো হয়।
    </p>
  );
}

export function OfficialLink({ href, label }: { href: string; label: string }) {
  return (
    <p className="mt-3">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[15px] font-bold text-accent underline underline-offset-2"
      >
        {label} →
      </a>
    </p>
  );
}

export function ErrorBox({ msg }: { msg: string }) {
  return (
    <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[15px] leading-relaxed text-red-800">
      {msg}
    </div>
  );
}

export function LoadingBox() {
  return (
    <div className="mt-5 rounded-xl border border-navy/10 bg-white/70 px-4 py-3 text-[15px] text-muted">
      ফলাফল আনা হচ্ছে… একটু অপেক্ষা করো
    </div>
  );
}

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={`${btnGhostCls} mt-5`}
    >
      🖨 প্রিন্ট করো / PDF হিসেবে সংরক্ষণ করো
    </button>
  );
}

/* প্রিন্টে শুধু রেজাল্টটাই ছাপা হবে — ফর্ম নয়। */
export function PrintStyles() {
  return (
    <style>{`@media print {
  body * { visibility: hidden; }
  #result-print-area, #result-print-area * { visibility: visible; }
  #result-print-area { position: absolute; left: 0; top: 0; width: 100%; }
}`}</style>
  );
}
