# Student Tools — Next.js version

Free Bangla website for Bangladeshi students — jobs, scholarships, CGPA
calculator, CV Maker, result checkers, job exam prep — rebuilt in
**Next.js 16 + TypeScript + Tailwind CSS v4 + Supabase**.

> Parallel build. The live site (plain static HTML on GitHub Pages) stays
> live and untouched until this version is complete, tested, and switched
> over. Target repo: https://github.com/autojukti-jpg/student-tools-nextjs
> — all new-site code goes there, never into the old `student-tools` repo.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000

```bash
npm run build   # production build check
npm start       # run the production build
```

## Supabase

Uses the **existing** Supabase project `student-tools`
(`https://lpmulscoglychlyyhyal.supabase.co`). Only the **public**
publishable (anon) key is used — it is public by design and already
embedded in the live site's source; Row Level Security protects the data.
No service_role / secret key anywhere in this repo.

Configuration (optional — public defaults in `lib/supabase.ts` already work):

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://lpmulscoglychlyyhyal.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_BRKaI8iv92OcD3RkgUYJVg_vlGx0zgS
```

## What's built so far

- Homepage (`app/page.tsx`) — hero, live search over the 8 tools, stats,
  "Why Student Tools", footer with AutoJukti social links
- CGPA calculator (`app/cgpa-calculator/page.tsx`) — BTEB Probidhan weights
  (2022: 5/5/10/10/20/20/20/10; 2016: 5/5/5/10/15/20/25/15)
- Design system from the approved lavender glassmorphism preview
  (Hind Siliguri + Inter, navy `#173B70`, blue `#2E6BFF`)
- Supabase client + live "শেষ যাচাই" from `site_meta`

See [MIGRATION_PLAN.md](./MIGRATION_PLAN.md) for everything still to
migrate, in suggested order.

## Deploy

Next.js needs Node.js — GitHub Pages cannot run it. Deploy on Vercel
(free Hobby tier) or Hostinger Business/Unlimited (has Node.js; Premium
does not). See `MIGRATION_PLAN.md` § "Hosting decision".
