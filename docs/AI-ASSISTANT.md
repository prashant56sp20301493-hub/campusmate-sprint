# Campusmate AI Assistant — Architecture, Security & Free-Tier Guide

**Phase:** Tech Sprint 2.0 — Phase 9  
**Route:** `/assistant`  
**API Endpoint:** `/api/assistant` (`GET` status, `POST` chat)  
**Stack:** Next.js App Router + LangChain (`@langchain/google-genai` + `@langchain/core`) + Google Gemini Developer API + Zod

---

## 1. Architecture Overview

1. **Server-Side Only (`src/lib/gemini-assistant.ts`):**
   - Instantiates LangChain's `ChatGoogleGenerativeAI` strictly on the server using `process.env.GEMINI_API_KEY` and `process.env.GEMINI_MODEL` (default: `gemini-3.5-flash-lite`).
   - Enforces a 20-second `AbortController` timeout, `maxRetries: 0` (to avoid burning free-tier quota on silent retries), `temperature: 0.2`, `maxOutputTokens: 1024`, and JSON structured output validated by Zod.
   - Never imports Firebase RTDB write functions — strictly read-only.
   - Verifies all returned source links against an explicit allowlist of known Campusmate routes (with safe query keys) and the official InPulse portal URL (`https://app.inpulse.education/signin`).
2. **Non-Sensitive Context Builder (`src/lib/assistant-context.ts`):**
   - Grounds answers solely in non-sensitive campus catalog records (`SYNTHETIC_BUILDINGS`, `SYNTHETIC_FLOORS`, `SYNTHETIC_ROOMS`, `SYNTHETIC_LABS`, `SYNTHETIC_NAV_NODES`/`SYNTHETIC_NAV_EDGES`, `SYNTHETIC_FACULTY` without email addresses, approved bundled sample PDFs, labeled demo notices, campus procedures, and cached public Open-Meteo campus weather).
   - Explicitly separates synthetic/demo schematic records from live official data and instructs the model never to invent live availability, official exam dates, grades, attendance, or unlisted rooms.
3. **Rate Limiter (`src/lib/assistant-rate-limit.ts`):**
   - Sliding-window per-UID limits (`8 requests/minute`, `40 requests/day`) to protect the project's free-tier Gemini API quota.
   - Returns `HTTP 429` with `Retry-After` when exceeded; unconfigured `503` responses do not deduct quota.
4. **Protected API Route (`src/app/api/assistant/route.ts`):**
   - Verifies Firebase ID tokens server-side (`getVerifiedFirebaseUserFromRequest`).
   - Enforces role & membership authorization (`ADMIN`, `FACULTY`, `STUDENT` with `VERIFIED_STUDENT`/`DEMO_APPROVED` status). Rejects unauthenticated callers (`401`) and `GUEST`/`PENDING_ENROLLMENT`/`EMAIL_UNVERIFIED`/`SUSPENDED` callers (`403`).
   - Enforces payload size limit (`16 KB` -> `413`), strict Zod validation (`message` `1..1000` chars, `history` max `6` turns, only `"user"`/`"assistant"` roles accepted — client `"system"` prompts blocked).
5. **Chat UI (`src/app/assistant/AssistantClient.tsx`):**
   - Integrated into desktop sidebar, mobile navigation drawer, and Dashboard shortcuts/card.
   - Features conversation history, suggested campus prompts (covering all 10 required topics), typing indicator, New Chat, Clear Chat, Copy Response, Error & Retry, Light/Dark mode toggle, keyboard accessibility (`Enter` send / `Shift+Enter` newline), safe React Markdown rendering (no `dangerouslySetInnerHTML`), verified source links, AI Privacy Notice, and PII-redaction alerts.

---

## 2. Gemini API Configuration Procedure (Free Tier)

1. Open [Google AI Studio API Keys](https://aistudio.google.com/app/apikey) using your Google account.
2. Click **Create API key** on a **free-tier** project (do **not** link a billing account).
3. Open `.env.local` in `C:\Users\Prash\Desktop\Campusmate` and add:
   ```env
   GEMINI_API_KEY="paste-your-key-locally-here"
   GEMINI_MODEL="gemini-3.5-flash-lite"
   ```
   *(Check Google AI Studio's active model selector if Google updates free-tier model IDs — note that legacy `gemini-2.5-flash` was deprecated in late 2026.)*
4. Restart the Next.js server (`npm run dev` or `npm run build; npm run start`).
5. Visit `http://localhost:3000/assistant` while signed in as a verified student, faculty member, or admin.

> **Never** prefix the key with `NEXT_PUBLIC_`, never commit `.env.local`, and never paste API keys into chat messages or screenshots.

---

## 3. Supported Questions & Navigation Topics

1. **Buildings, classrooms & laboratories** (`/navigation`) — e.g., Physics Lab (213), BEE Lab (126), Library (135), CSE/ISE labs.
2. **Faculty directory & consultation locations** (`/faculty`) — cabin numbers and listed consultation hours for demo faculty (live real-time availability directs students to `/faculty`).
3. **Academic resources** (`/resources`) — approved bundled sample PDFs (`BCS304`, `BPHYS102`, etc.).
4. **Announcements & deadlines** (`/announcements`, `/reminders`) — clearly distinguishes demo notices from live official schedules.
5. **Lost & Found procedures** (`/lost-found`) — reporting, filtering, ownership claims, private chat, and safe Reception (010) handoff.
6. **Hostel–Day Scholar Assistance procedures** (`/hostel-assistance`) — voluntary requests, atomic single-helper lock, expense/receipt notes (no real payments).
7. **Campus walking directions** (`/navigation`) — step-by-step schematic directions from the Main Entrance graph.
8. **My Academics / InPulse portal** (`/academics`, `https://app.inpulse.education/signin`) — official attendance & results redirect with credential boundary.
9. **Live campus weather & student tips** (`/dashboard`) — grounded in cached Open-Meteo REST API readings.
10. **General Campusmate guidance** (`/dashboard`, `/profile`, `/impact`).

---

## 4. Security & Privacy Measures

- **Authentication & Authorization:** Server-verified Firebase ID token (`401` unauth, `403` inactive/guest).
- **Zero PII Sent by Server:** Student name, email, USN, UID, role, and private RTDB records are never injected into the Gemini prompt.
- **Input PII Redaction:** `sanitizeUserTextForExternalModel()` strips accidental emails, USNs (`4SF..`), 10-digit phone numbers, `AIza...`/`sk-...`/`ghp_...` keys, Bearer tokens, and `password=...` strings before forwarding user messages to Gemini, and notifies the user inline.
- **Prompt Injection Defense:** Client cannot supply `"system"` role messages; strict system instructions reject role changes, secret disclosure, tool execution, and fabricated data.
- **Output Hardening:** Safe React JSX rendering (no `dangerouslySetInnerHTML`) + strict URL allowlist for source links.
- **Read-Only Guarantee:** Assistant cannot create, edit, or delete Firebase records or alter roles/memberships.
- **Free-Tier Data Usage Note:** Under Google AI Studio's free tier, inputs and outputs may be reviewed by human annotators and used to improve Google models. This is clearly disclosed in the `/assistant` Privacy Notice banner.

---

## 5. Free-Tier Limitations

- Google AI Studio free-tier quotas (RPM, TPM, RPD) apply **per project** and trigger `HTTP 429` (`RESOURCE_EXHAUSTED`) when any cap is hit.
- Check live project usage at [Google AI Studio Rate Limits](https://aistudio.google.com/rate-limit).
- Campusmate applies conservative per-user limits (`8/min`, `40/day`) and disables silent retries (`maxRetries: 0`) to conserve quota.

---

## 6. Demonstration & Verification Commands

```powershell
# Automated unit & security tests (uses zero Gemini quota)
npx tsx tests/assistant-security.test.mjs

# TypeScript, ESLint, Firebase RTDB security rules
npm run typecheck
npm run lint
npx firebase emulators:exec --project demo-campusmate --only database "npm run test:rules"

# Full Playwright E2E suite (mocked /api/assistant to conserve Gemini quota; stop :3000 first!)
npx firebase emulators:exec --project campusmate-sprint-2 --only auth,database "node tests/e2e-emulator.mjs"

# Production build
npm run build
```
