# Campusmate deployment plan

This document records historical Phase 0 release planning. The current assignment calls for local demonstration only. Follow the [sprint execution status](SPRINT-EXECUTION-STATUS.md).

**Readiness**. The credential-free isolated Next.js build passed and the local HTTP checks passed. Production release is gated by institutional publication, clean-checkout map degradation, auth/rules parity and provider checks. Vercel supports the Next.js App Router; select the root project and the supported Node 24 runtime if available. firebase.json currently defines RTDB rules and emulators, without a Firebase Hosting target. [Vercel Next.js docs](https://vercel.com/docs/frameworks/full-stack/nextjs)

## Environment and platform

| Area | Decision or required evidence |
| --- | --- |
| Vercel root | Link the active root and approved repo after Phase 1. Retain normal Next.js build and start behavior. Scope Preview and Production independently and control automatic deployment so a baseline push does not publish before approval. |
| Public Firebase config | Set seven NEXT_PUBLIC_FIREBASE_* values as listed in architecture. Validate project ID, Auth domain and RTDB URL are aligned with target. Public variables enter the client build and changes require rebuild. |
| Firebase Auth | Verify email/password and Google provider enablement. Add approved preview/stable domains and configure OAuth redirect/authDomain when appropriate. Verify email action links, logout, cookie security and two approved demo accounts. |
| Server Gemini | Set GEMINI_API_KEY in server secret scope and GEMINI_MODEL if overriding the source default. Configure endpoint/model availability and quota in AI Studio. Keep AI unavailable where no approved data/age/audience policy exists. |
| Weather/InPulse | Configure campus coordinates and timezone if overriding defaults. Validate HTTPS InPulse link and public attribution. Protect upstream request budget and avoid unnecessary live smoke calls. |
| Emulator / operator | Keep emulator host flags, Firebase CLI authorization and service accounts out of Vercel. The Web SDK/Next server does not need role-provisioning credentials at runtime. |
| Assets and files | Use six curated synthetic PDFs and approved media/data only. Restore map image-independent routing UI and cover the excluded landing hero. Keep source PDFs, real photos, storage, legacy app, env files and backups out of the upload. |
| Monitoring | Audit read/error volume, authentication action limits, RTDB utilization, Weather stale rate, AI 429/502/503 and rollout errors without retaining identity details or raw prompts. |

Firebase Spark is quota-limited, including 100 simultaneous RTDB connections. Cloud Storage for Firebase requires Blaze. Preserve links/sample PDFs and avoid enabling billing. Confirm current project plan/quota and email behavior before any live test. [Firebase pricing](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) · [RTDB limits](https://firebase.google.com/docs/database/usage/limits) · [Cloud Storage requirement](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024) · [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin)

Gemini limits are project and model-specific. Check active quota/project audience terms and privacy implications of using unpaid service. Restrict use to approved participants and use synthetic non-personal content for demonstrations. Open-Meteo free access is non-commercial with attribution and rate limits. Include source/license and indicate normalization when appropriate. [Gemini rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) · [Gemini terms](https://ai.google.dev/gemini-api/terms) · [Open-Meteo terms](https://open-meteo.com/en/terms) · [Open-Meteo licence](https://open-meteo.com/en/license)

## Approved release checklist

- [ ] Verify authenticated GitHub metadata, access, repository visibility and current branch tip. Review publication scope for code, dataset, docs and screenshots.
- [ ] Package approved data and check clean-checkout floor, campus master plan, hero and PDF behavior. Confirm no personal records or restricted geometry/photos in public artifacts.
- [ ] Resolve role/status policy, resource visibility, role-provisioning reproducibility and narrow-screen overflow. Verify clean CI and test coverage against approved branches.
- [ ] Confirm provider, Firebase project/quota and applied RTDB rules. Prepare versioned rules rollback and approved backup strategy before any future mutations.
- [ ] Configure scoped Vercel settings and domains after owner approval. Keep production and preview data distinct, use synthetic demo accounts and allowlisted domains.
- [ ] Deploy approved preview. Execute protected routes, sign-in, Google, reset/verify, two-account CRUD, PDF preview, navigation, weather, assistant and mobile checks.
- [ ] Rehearse using sanitized demo fixtures. Include team contribution and release evidence in submission. Obtain owner approval before the production release.
- [ ] Verify resulting URL, chosen commit, secure domain, configured provider and demo access. Preserve rollback to the last approved Vercel deployment and last reviewed rules version. [Vercel environments](https://vercel.com/docs/deployments/environments)
