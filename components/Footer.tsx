import Link from "next/link";
import SocialIcons from "@/components/SocialIcons";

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
        <Link
          href="/cv-maker"
          className="block text-[15px] leading-[1.9] text-muted hover:text-navy"
        >
          CV Maker
        </Link>
        <Link
          href="/result"
          className="block text-[15px] leading-[1.9] text-muted hover:text-navy"
        >
          Result Checker
        </Link>
        <Link
          href="/job-exam"
          className="block text-[15px] leading-[1.9] text-muted hover:text-navy"
        >
          Job Exam Prep
        </Link>
      </div>
      <div>
        <h4 className="mb-3 text-[16.5px] font-bold">তথ্য</h4>
        <Link
          href="/jobs"
          className="block text-[15px] leading-[1.9] text-muted hover:text-navy"
        >
          চাকরি
        </Link>
        <Link
          href="/scholarships"
          className="block text-[15px] leading-[1.9] text-muted hover:text-navy"
        >
          স্কলারশিপ
        </Link>
        <Link
          href="/admission"
          className="block text-[15px] leading-[1.9] text-muted hover:text-navy"
        >
          ভর্তি তথ্য
        </Link>
        <Link
          href="/courses"
          className="block text-[15px] leading-[1.9] text-muted hover:text-navy"
        >
          ফ্রি কোর্স
        </Link>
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
          <Link href="/contact" className="hover:text-navy">
            যোগাযোগ
          </Link>
          {" · "}
          <Link href="/about" className="hover:text-navy">
            About
          </Link>
          {" · "}
          <Link href="/login" className="hover:text-navy">
            লগইন
          </Link>
          {" · "}
          <Link href="/privacy" className="hover:text-navy">
            Privacy
          </Link>
          {" · "}
          <Link href="/terms" className="hover:text-navy">
            Terms
          </Link>
        </p>
        <div className="mt-3">
          <SocialIcons size={38} />
        </div>
      </div>
    </footer>
  );
}
