# Saad Quran Academy

> **"Your Time. Your Pace. Your Quran Journey."**  
> **"Secure Your Dunya & Akhirah."**

An international Online Quran Academy website and Learning Management System built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Supabase (PostgreSQL, Auth, Storage)**.

---

## 1. Environment Variables Setup

Copy `.env.example` to `.env.local` and configure your keys:

- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only, never exposed to client)
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_WHATSAPP_NUMBER`
- Optional integrations (can be enabled later):
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
  - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
  - `RESEND_API_KEY`, `EMAIL_FROM`

---

## 2. Supabase Configuration & SQL Migrations

Run the three SQL migration files in order inside your Supabase Dashboard **SQL Editor**:

1. `supabase/migrations/001_initial_schema.sql` — Creates all 18 tables, indexes, constraints, `updated_at` triggers, and the secure `handle_new_user()` auth trigger.
2. `supabase/migrations/002_rls_policies.sql` — Enables Row Level Security (RLS) on all tables with `SECURITY DEFINER` role helpers.
3. `supabase/migrations/003_seed_courses.sql` — Seeds the 7 Quran & Islamic courses and default academy settings.

In **Supabase Authentication → URL Configuration**, add:
- Site URL: `https://your-domain.com` (or `http://localhost:3000` for local dev)
- Redirect URLs: `https://your-domain.com/reset-password`, `http://localhost:3000/reset-password`

---

## 3. Super Admin Account Setup

Public registration restricts new users to `student` or `parent` roles. To promote an account to `super_admin` or `teacher`:

1. Register a user normally or create one in **Supabase Authentication → Users**.
2. Run in Supabase SQL Editor:
```sql
UPDATE public.profiles
SET role = 'super_admin'
WHERE email = 'admin@saadquranacademy.com';
```

To promote a user to `teacher`:
```sql
UPDATE public.profiles SET role = 'teacher' WHERE email = 'teacher@saadquranacademy.com';
INSERT INTO public.teachers (profile_id, gender, qualifications, languages, specializations, timezone)
SELECT id, 'male', 'Certified Qari & Tajweed Specialist', ARRAY['English','Arabic','Urdu'], ARRAY['Noorani Qaida','Quran with Tajweed'], 'Asia/Kolkata'
FROM public.profiles WHERE email = 'teacher@saadquranacademy.com';
```

---

## 4. Database Relationships

- `profiles.id` → `auth.users(id)` (1:1)
- `guardians.profile_id` → `profiles(id)` (1:1)
- `students.profile_id` → `profiles(id)` (1:1), `students.guardian_id` → `guardians(id)` (N:1)
- `teachers.profile_id` → `profiles(id)` (1:1)
- `enrollments` links `students(id)`, `courses(id)`, and `teachers(id)`
- `schedules` stores weekly recurring rules; `classes` stores individual UTC sessions (`scheduled_start_utc`, `scheduled_end_utc`) with `UNIQUE (teacher_id, scheduled_start_utc)` and `auto_record = false`
- `attendance`, `progress_reports`, and `homework` link `students(id)`, `teachers(id)`, `courses(id)`, and `classes(id)`
- `payments` links `students(id)`, `guardians(id)`, and `enrollments(id)`
- `teacher_leaves` links `teachers(id)`

---

## 5. Deployment (Vercel)

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel**.
3. Add all environment variables from `.env.example` in **Vercel Project Settings → Environment Variables**.
4. Deploy. Configure Razorpay/Stripe webhooks to point to:
   - `https://your-domain.com/api/payments/razorpay/webhook`
   - `https://your-domain.com/api/payments/stripe/webhook`

---

## 6. Production Readiness Checklist

- [x] `tsc --noEmit` passes with zero errors
- [x] `npm run build` succeeds across all 30 static & dynamic routes
- [x] Role-based middleware & server-side `requireRole()` guards on `/student`, `/parent`, `/teacher`, `/admin`
- [x] Public signup cannot self-assign `super_admin` or `teacher`
- [x] Minor safeguarding: parent consent required, `auto_record = false` enforced
- [x] UTC class storage with DST-aware IANA time-zone rendering
- [x] Server-side conflict & teacher-leave checking on class scheduling
- [ ] Configure `.env.local` / Vercel env vars with live Supabase, Resend, Razorpay, and Stripe keys
- [ ] Execute SQL migrations in Supabase SQL Editor and create initial `super_admin` user
