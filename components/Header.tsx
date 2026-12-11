import Link from "next/link";

const NAV = [
  { label: "হোম", href: "/" },
  { label: "সিজিপিএ", href: "/cgpa-calculator" },
  { label: "চাকরি", href: "/#tools" },
  { label: "স্কলারশিপ", href: "/#tools" },
  { label: "রেজাল্ট", href: "/#tools" },
];

export default function Header() {
  return (
    <header className="flex items-center justify-between py-[22px]">
      <Link
        href="/"
        className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-[0.02em]"
      >
        <span className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-navy text-[19px] text-white">
          S
        </span>
        Student Tools
      </Link>
      <nav className="hidden gap-[26px] text-[15.5px] font-semibold md:flex">
        {NAV.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="text-[#2a3352] hover:text-navy"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Link
        href="/#tools"
        className="inline-block rounded-full bg-navy px-[26px] py-3 text-[15.5px] font-bold text-white"
      >
        লগইন
      </Link>
    </header>
  );
}
