import type { Metadata } from "next";
import AdmissionClient from "./AdmissionClient";

export const metadata: Metadata = {
  title: "ভর্তি তথ্য | Student Tools",
  description:
    "১৯টি বিশ্ববিদ্যালয়ের ভর্তি পরীক্ষার তারিখ আর অফিসিয়াল লিংক — এক জায়গায়।",
};

/* পুরোনো admission পেজের ৫টি সাধারণ প্রশ্ন — FAQPage স্কিমা */
const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "এখানে কয়টি বিশ্ববিদ্যালয়ের ভর্তি তথ্য আছে?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "১৯টি বিশ্ববিদ্যালয়ের ভর্তি তথ্য আছে — পরীক্ষার তারিখ অনুযায়ী সাজানো।",
      },
    },
    {
      "@type": "Question",
      name: "GPA যোগ্যতা যাচাই কীভাবে করব?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "GPA এলিজিবিলিটি চেকারে নিজের GPA বসালে দেখাবে কোন বিশ্ববিদ্যালয়ে আবেদন করা যাবে। ৮টি বিশ্ববিদ্যালয়ের আসল ২০২৫-২৬ নিয়ম দেওয়া আছে।",
      },
    },
    {
      "@type": "Question",
      name: "ভর্তি পরীক্ষার তারিখ কোথায় পাব?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "প্রতিটা বিশ্ববিদ্যালয়ের কার্ডে পরীক্ষার তারিখ, কত দিন বাকি আছে আর অফিসিয়াল লিংক দেওয়া আছে।",
      },
    },
    {
      "@type": "Question",
      name: "তথ্যগুলো কি যাচাই করা?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "হ্যাঁ, তথ্য অফিসিয়াল সোর্স থেকে নেওয়া হয়। কোথাও ভুল থাকলে “ভুল জানান” বাটনে জানানো যায়।",
      },
    },
    {
      "@type": "Question",
      name: "আবেদন কি এখান থেকে করা যায়?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "না, আবেদন করতে হয় বিশ্ববিদ্যালয়ের অফিসিয়াল ওয়েবসাইটে। এখানে শুধু তথ্য আর লিংক দেওয়া হয়।",
      },
    },
  ],
};

export default function AdmissionPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      <AdmissionClient />
    </>
  );
}
