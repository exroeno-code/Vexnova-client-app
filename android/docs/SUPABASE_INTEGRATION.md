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
| Entity | Planned Table | Ownership / RLS Policy Scope |
|---|---|---|
| Customer Profile | `public.profiles` *(existing)* | Preserve existing schema, grants, and policies |
| Company Team Members | `company_members` | Active member of company (`user_id = auth.uid()`) |
| Team Invitations | `company_invites` | Owner/admin of company; token hashed server-side |
| Projects | `projects` | Company member access via `company_members` |
| Project Milestones | `project_milestones` | Exists in accessible `projects`; approval writes audit timestamp |
| Service Requests | `service_requests` | Company member access |
| Support Tickets | `support_tickets` | Company member access |
| Support Messages | `support_messages` | Exists in accessible `support_tickets` |
| File Attachments | `attachments` + Storage bucket | Scoped to `project` / `request` / `ticket`; signed URLs only |
| Notifications | `notifications` | `user_id = auth.uid()` |
| Alert Preferences | `notification_preferences` | `user_id = auth.uid()` *(never written to `public.profiles`)* |
| Quotes & Line Items | `quotes`, `quote_items` | Accessible company; client may only transition `Pending -> Accepted/Declined` |
| Invoices | `invoices` | Accessible company (read-only amount/status from client) |
| M-Pesa Payments | `mpesa_payments` | Written **exclusively** by server-side Edge Function Daraja callback |
| Project Lead Meetings | `meetings` | Accessible company; status confirmed by delivery lead |
| Service Ratings | `service_ratings` | `user_id = auth.uid()` on resolved ticket or completed milestone |

## 4. M-Pesa Daraja Integration Rule (Server-Side Only)
- Milestone 1 simulates STK Push and receipt downloads strictly on the client preview.
- In production, Android and Web call a **Supabase Edge Function** (e.g., `POST /functions/v1/mpesa-stk-push`) with the user's JWT.
- Consumer key, consumer secret, passkey, and callback verification live strictly in server-side Edge Function secrets—**never** inside Android `BuildConfig`, APK resources, or Vite client bundles.

## 5. Auth & Credential Hygiene
- Match `Vexnova-home`'s **PKCE** auth flow (`Google OAuth` + passwordless email OTP via `signInWithOtp`).
- Review Supabase CAPTCHA/Turnstile, rate limits, and custom SMTP before enabling production email links.
- Supply only public `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` via gitignored `local.properties` / `BuildConfig`.
- **Never** embed a `service_role` key, Turnstile secret, SMTP password, Daraja secret, or database password in client code.
