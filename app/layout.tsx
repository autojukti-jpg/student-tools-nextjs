import type { Metadata } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AiChat from "@/components/AiChat";
import ScrollReveal from "@/components/ScrollReveal";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Student Tools — বাংলাদেশি শিক্ষার্থীদের ফ্রি টুল",
  description:
    "চাকরির বিজ্ঞপ্তি, স্কলারশিপ, CGPA ক্যালকুলেটর, CV Maker, রেজাল্ট চেকার আর জব পরীক্ষার প্রস্তুতি — বাংলাদেশি শিক্ষার্থীদের জন্য সব এক জায়গায়, সম্পূর্ণ ফ্রি।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <body
        className={`${hindSiliguri.variable} ${inter.variable} font-bangla antialiased`}
      >
        {/* Lavender gradient blobs (design preview) */}
        <div
          className="blob"
          style={{
            width: 420,
            height: 420,
            background: "#9db4f5",
            top: -120,
            left: -100,
          }}
        />
        <div
          className="blob"
          style={{
            width: 380,
            height: 380,
            background: "#c3b8f5",
            top: "30%",
            right: -140,
          }}
        />
        <div
          className="blob"
          style={{
            width: 300,
            height: 300,
            background: "#a8d8f0",
            bottom: -80,
            left: "30%",
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-6">
          <Header />
          <main>{children}</main>
          <Footer />
        </div>
        <p className="relative z-10 pb-8 text-center text-[13.5px] text-[#7a84a8]">
          Student Tools — Next.js সংস্করণ (পরীক্ষামূলক)। লাইভ সাইট এখনো পুরোনো
          সংস্করণেই চলছে।
        </p>
        <AiChat />
        <ScrollReveal />
      </body>
    </html>
  );
}
