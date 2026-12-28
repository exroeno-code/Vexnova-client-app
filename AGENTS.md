# VEXNOVA CLIENT — mandatory agent instructions

## Mandatory VEXNOVA skills-first gate

Before any substantive work, task-specific advice, research, design, code change, test, release preparation, or delegation, every agent MUST:

1. Read this complete `AGENTS.md`, the root `README.md`, `android/README.md`, and the relevant architecture/setup docs (including `android/docs/SUPABASE_INTEGRATION.md` when working on backend/auth/data).
2. Inspect the actual project state, relevant web-preview files, Android/Kotlin files, tests, Gradle/npm configuration, and current milestones.
3. Access https://github.com/exroeno-code/Vexnovalabs-A-Skills on current `main`.
4. Read `docs/UNIVERSAL-AGENT-RULE.md`, `docs/AI-SKILLS-POLICY.md`, and the complete `docs/SKILL_INDEX.md`.
5. Read `ai-agent-engineering/vexnova-skill-routing-and-verification/SKILL.md` completely.
6. Search the full index and read all selected mobile, frontend, Kotlin/Android, Supabase, database, authentication, privacy, security, accessibility, testing, and verification skills completely.
7. Inspect and read all relevant supporting references, scripts, schemas, migrations, templates, and licenses.
8. Pass the same mandatory rule and exact selected skills to every delegated agent; verify delegated work independently.
9. Report skills actually used, checks run, and limitations.

If the archive, policy, index, routing skill, or required specialist skill cannot be accessed, stop substantive work and request access or a verified current copy. Never fabricate skill consultation.

## Product boundaries

- This repository is the **customer-facing VEXNOVA CLIENT application**. It is not the internal staff/admin console. Do not add internal administration surfaces here unless explicitly requested.
- Maintain parity between the web preview and native Kotlin Android implementation where features are shared. Clearly distinguish a preview-only demonstration from a production-backed feature.
- Preserve the approved visual system and existing architecture unless asked to change them.
- Keep illustrative sample data clearly labelled. Do not describe simulated flows as production integrations.
- Do not claim features, security guarantees, customer availability, release readiness, or backend behavior without direct evidence.

## Identity, privacy, and Supabase contract

- Read `android/docs/SUPABASE_INTEGRATION.md` before changing authentication, profile, database, or payment integration.
- Preserve the existing `public.profiles` contract: `user_id`, `display_name` (maximum 80 characters), and `created_at`. Do not add avatar or private profile fields to this table or broaden grants/RLS without explicit design approval.
- Enforce owner/company isolation and least-privilege RLS for any future data models. A client-side UI check is not authorization.
- Never place Supabase service-role keys, database passwords, OAuth client secrets, M-Pesa/Daraja secrets, webhook secrets, or privileged credentials in APKs, BuildConfig, browser bundles, source control, or logs. Use approved server-side secret storage and server-side functions.
- M-Pesa and billing flows currently marked as simulated/preview-only must remain so until a separately reviewed and approved production integration exists.
- Avoid collecting, logging, or exposing customer personal data beyond what the feature requires.

## Build and verification

- Inspect both web and Android surfaces before modifying shared functionality.
- Add/update unit and client-invariant tests for behavior changes.
- Run relevant web tests/lint/build and Android Gradle checks when available; report exactly what ran and any environment limitations.
- Review authentication, authorization, data isolation, validation, loading/error states, accessibility, and secret handling for changes that touch them.
- Do not publish a release, modify Supabase production data, or deploy production without explicit approval.

## Repository workflow

Use a focused feature branch, preserve existing behavior and contracts, update README/Android docs for material changes, verify the diff and checks, then merge into the configured default branch (`main`) after user authorization.
