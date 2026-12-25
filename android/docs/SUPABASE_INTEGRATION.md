# Supabase Integration Plan (Milestone 2)

Verified against the existing **VEXNOVA LABS** Supabase migrations inside `exroeno-code/Vexnova-home` (`drizzle/migrations/0000_create_private_profiles.sql` and `0001_profiles_display_name_update_only.sql`).

## 1. Exact Existing `public.profiles` Contract (DO NOT ALTER)
```sql
CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_display_name_length CHECK (char_length(display_name) <= 80)
);
```
Column-level grants & RLS enforced on `public.profiles`:
- `ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;`
- `REVOKE ALL ON public.profiles FROM anon;`
- `GRANT SELECT (user_id, display_name) ON public.profiles TO authenticated;` *(do NOT select `created_at`)*
- `GRANT INSERT (user_id, display_name) ON public.profiles TO authenticated;`
- `GRANT UPDATE (display_name) ON public.profiles TO authenticated;` *(do NOT update `user_id` or `created_at`)*
- Owner policies: `user_id = (select auth.uid())` for `SELECT`, `INSERT`, and `UPDATE`.

## 2. Normalization Rules (`src/lib/profile.ts` / `SampleRepositories.kt`)
- Strip control characters (`charCode < 32 || charCode === 127`).
- Collapse consecutive whitespace and trim edges.
- Enforce `char_length(display_name) <= 80`.

## 3. Planned Future Tables (All RLS-Isolated by `auth.uid()`)
| Entity | Planned Table | Ownership / RLS Policy Scope |
|---|---|---|
| Customer Profile | `public.profiles` *(existing)* | Preserve existing schema, grants, and policies |
| Projects | `projects` | `customer_id = auth.uid()` |
| Project Milestones | `project_milestones` | Exists in `projects` owned by `auth.uid()` |
| Service Requests | `service_requests` | `customer_id = auth.uid()` |
| Support Tickets | `support_tickets` | `customer_id = auth.uid()` |
| Support Messages | `support_messages` | Exists in `support_tickets` owned by `auth.uid()` |
| Notifications | `notifications` | `user_id = auth.uid()` |
| Documents | `documents` + Storage bucket | Signed URLs restricted to owning customer project |

## 4. Auth & Credential Hygiene
- Match `Vexnova-home`'s **PKCE** auth flow (`Google OAuth` + passwordless email OTP via `signInWithOtp`).
- Review Supabase CAPTCHA/Turnstile, rate limits, and custom SMTP before enabling production email links.
- Supply only public `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (or legacy anon key) via gitignored `local.properties` / `BuildConfig`.
- **Never** embed a `service_role` key, Turnstile secret, SMTP password, or database password in client code.
