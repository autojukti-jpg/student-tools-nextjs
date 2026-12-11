import Link from "next/link";

const SOCIALS = [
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
];

export default function Footer() {
  return (
    <footer className="mt-14 flex flex-wrap justify-between gap-[34px] border-t border-navy/15 px-0 py-[34px] pb-11">
      <div>
        <div className="font-display text-[19px] font-extrabold text-ink">
          Student Tools
        </div>
        <p className="mt-1 text-[15px] leading-[1.9] text-muted">
          বাংলাদেশি শিক্ষার্থীদের জন্য
          <br />
          ফ্রি টুল আর সঠিক তথ্য।
        </p>
      </div>
      <div>
        <h4 className="mb-3 text-[16.5px] font-bold">টুল</h4>
        <Link
          href="/cgpa-calculator"
          className="block text-[15px] leading-[1.9] text-muted hover:text-navy"
        >
          CGPA Calculator
        </Link>
        <span className="block text-[15px] leading-[1.9] text-muted">
          CV Maker
        </span>
        <span className="block text-[15px] leading-[1.9] text-muted">
          Result Checker
        </span>
        <span className="block text-[15px] leading-[1.9] text-muted">
          Job Exam Prep
        </span>
      </div>
      <div>
        <h4 className="mb-3 text-[16.5px] font-bold">তথ্য</h4>
        <span className="block text-[15px] leading-[1.9] text-muted">
          চাকরি
        </span>
        <span className="block text-[15px] leading-[1.9] text-muted">
          স্কলারশিপ
        </span>
        <span className="block text-[15px] leading-[1.9] text-muted">
          ভর্তি তথ্য
        </span>
        <span className="block text-[15px] leading-[1.9] text-muted">
          ফ্রি কোর্স
        </span>
      </div>
      <div>
        <h4 className="mb-3 text-[16.5px] font-bold">যোগাযোগ</h4>
        <a
          href="mailto:autojukti@gmail.com"
          className="block text-[15px] leading-[1.9] text-muted hover:text-navy"
        >
          autojukti@gmail.com
        </a>
        <p className="text-[15px] leading-[1.9] text-muted">
          About · Privacy · Terms
        </p>
        <div className="mt-3 flex gap-2.5">
          {SOCIALS.map((s) => (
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
    </footer>
  );
}
