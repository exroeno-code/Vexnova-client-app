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

## 3. Planned Future Tables (All RLS-Isolated by Company / `auth.uid()`)
| Module | Planned Table(s) | Ownership / RLS Policy Scope |
|---|---|---|
| 01. Identity | `public.profiles` *(existing)* | Preserve existing schema, grants, and policies |
| 02. Project Management | `projects`, `project_milestones`, `project_tasks`, `project_subtasks`, `project_comments`, `project_deliverables` | Accessible company members via `company_members` |
| 03. Service Requests | `service_requests`, `request_drafts` | Company member access; drafts private to creator or company |
| 04. Support Center | `support_tickets` *(with category & priority)*, `support_messages`, `service_ratings` | Company member access |
| 05. Notifications | `notifications`, `notification_preferences` | `user_id = auth.uid()` *(never written to `public.profiles`)* |
| 06. Billing & Finance | `quotes`, `quote_items`, `quote_revisions`, `invoices`, `payments`, `subscriptions`, `mpesa_payments` | Read-only financial totals from client; `mpesa_payments` written exclusively by server-side Edge Function Daraja callback |
| 07. Customer Profile | `organizations`, `organization_settings`, `communication_preferences`, `account_activity`, `user_sessions` | Isolated per company / `user_id = auth.uid()`; avatar stored in private Storage bucket |
| Team & Scheduling | `company_members`, `company_invites`, `meetings`, `attachments` | Company member / owner-scoped RLS + signed Storage URLs |

## 4. M-Pesa Daraja Integration Rule (Server-Side Only)
- Milestone 1 simulates STK Push and receipt downloads strictly on the client preview.
- In production, Android and Web call a **Supabase Edge Function** (e.g., `POST /functions/v1/mpesa-stk-push`) with the user's JWT.
- Consumer key, consumer secret, passkey, and callback verification live strictly in server-side Edge Function secrets—**never** inside Android `BuildConfig`, APK resources, or Vite client bundles.

## 5. Auth & Credential Hygiene
- Match `Vexnova-home`'s **PKCE** auth flow (`Google OAuth` + passwordless email OTP via `signInWithOtp`).
- Review Supabase CAPTCHA/Turnstile, rate limits, and custom SMTP before enabling production email links.
- Supply only public `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` via gitignored `local.properties` / `BuildConfig`.
- **Never** embed a `service_role` key, Turnstile secret, SMTP password, Daraja secret, or database password in client code.
