import { createClient } from "@supabase/supabase-js";

// Supabase project "student-tools" (org: AutoJukti) — same project the live
// static site uses. These are PUBLIC values by design: the publishable key
// is already embedded in the live site's source code, and Row Level Security
// (RLS) is what protects the data — never a secret key.
// Prefer env vars; the public defaults below keep `npm run dev` working
// out of the box with zero setup.
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  "https://lpmulscoglychlyyhyal.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "sb_publishable_BRKaI8iv92OcD3RkgUYJVg_vlGx0zgS";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tables the live site reads/writes (see MIGRATION_PLAN.md for the full list).
export type ContentCategory =
  | "jobs"
  | "remoteJobs"
  | "scholarships"
  | "foreignScholarships"
  | "courses"
  | "books"
  | "admissionRules";
