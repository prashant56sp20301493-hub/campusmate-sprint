# DESIGN SYSTEM — Campusmate Sprint 2.0

**Source of Truth:** `src/app/globals.css`, `src/app/layout.jsx`, `src/components/AppShell.jsx`, and module clients (pure JavaScript/JSX + Tailwind CSS v4).

---

## 1. Color Palette

### Brand & Surface Tokens (`src/app/globals.css`)
| Token | Hex | Usage |
| --- | --- | --- |
| Primary Navy (`--cc-navy`) | `#0f274a` | Sidebar background, primary CTA buttons, headings, active tabs |
| Navy Dark (`--cc-navy-dark`) | `#091a34` | Deep accent / hover contrast |
| Navy Soft (`--cc-navy-soft`) | `#1a3a6b` | Button hover state (`#17396b` / `#193b6b`) |
| Accent Teal (`--cc-teal`) | `#0d9488` | Active nav pills, focus rings, highlights, laboratory markers |
| Teal Soft (`--cc-teal-soft`) | `#ccfbf1` | Subtle pill/badge backgrounds (`bg-teal-50`) |
| App Background (`--cc-bg`) | `#f4f6fa` | Page canvas background |
| Surface (`--cc-surface`) | `#ffffff` | Cards, header bar, modals, dropdowns |
| Border (`--cc-border`) | `#e2e8f0` | Card outlines, dividers, inputs (`border-slate-200` / `border-slate-300`) |
| Primary Text (`--cc-text`) | `#0f172a` | Body headings and dark text (`text-slate-900`) |
| Muted Text (`--cc-muted`) | `#475569` | Secondary labels and descriptions (`text-slate-600` / `text-slate-500`) |

### Semantic Status Colors
| Meaning | Background | Border | Text | Dot / Ring |
| --- | --- | --- | --- | --- |
| Success / Available / Verified | `bg-emerald-50` | `border-emerald-200` | `text-emerald-800` | `bg-emerald-500` |
| Info / Consultation / Route | `bg-blue-50` | `border-blue-200` | `text-blue-800` | `bg-blue-500` / `#1d4ed8` |
| Warning / In Class / Conflict / Demo | `bg-amber-50` | `border-amber-200` | `text-amber-900` | `bg-amber-500` |
| In Laboratory | `bg-teal-50` | `border-teal-200` | `text-teal-800` | `bg-teal-500` |
| Error / In Meeting / Destructive | `bg-rose-50` | `border-rose-200` | `text-rose-800` | `bg-rose-500` |
| Busy | `bg-orange-50` | `border-orange-200` | `text-orange-800` | `bg-orange-500` |
| Not Available | `bg-purple-50` | `border-purple-200` | `text-purple-800` | `bg-purple-500` |
| Neutral / Status Not Updated | `bg-slate-100` | `border-slate-200` | `text-slate-700` | `bg-slate-400` |

### Campus Navigation Map Marker Colors (`NavigationClient.jsx`)
- **Laboratory:** `#0d9488` (Teal)
- **Admin Office:** `#dc2626` (Red)
- **Department Office:** `#1d4ed8` (Blue)
- **Library:** `#0284c7` (Sky)
- **Facility:** `#d97706` (Amber)
- **Classroom:** `#0f274a` (Navy)
- **Staff Room:** `#7c3aed` (Violet)
- **Study Space:** `#059669` (Emerald)
- **Active Route Polyline:** `#1d4ed8` (`10px` stroke over `18px` white halo) with Start (`#059669` `A`), Destination (`#dc2626` `B`), and Staircase (`#f59e0b` `S`) markers.

---

## 2. Typography

- **Font Stack (`src/app/layout.jsx`):** `Inter, "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif`
- **Antialiasing:** `antialiased` + `-webkit-font-smoothing: antialiased`, `font-feature-settings: "cv02", "cv03", "cv04", "cv11"`
- **Scale & Weights:**
  - Page Heading (`h1`): `text-2xl sm:text-3xl font-bold text-[#0f274a]` (`24px–30px`, `700`)
  - Section Heading (`h2`): `text-lg sm:text-xl font-bold text-[#0f274a]` (`18px–20px`, `700`)
  - Card Title (`h3`): `text-sm sm:text-base font-bold text-[#0f274a]` (`14px–16px`, `700`)
  - Body Text: `text-sm text-slate-600` (`14px`, `400`, `leading-relaxed`)
  - Controls / Labels: `text-xs font-semibold` (`12px`, `600`)
  - Micro Badges / Captions: `text-[10px]`–`text-[11px] font-bold uppercase tracking-wider` (`700`)

---

## 3. Core UI Components

### Buttons
- **Primary:** `bg-[#0f274a] hover:bg-[#17396b] text-white rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition disabled:opacity-60`
- **Accent:** `bg-teal-600 hover:bg-teal-700 text-white rounded-xl` (or `bg-teal-500 text-[#0f274a]` on dark navy panels)
- **Secondary / Outline:** `bg-white border border-slate-200 hover:bg-slate-50 text-[#0f274a] rounded-xl`
- **Destructive:** `bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl`
- **Warning / Demo Action:** `bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl`

### Cards & Surfaces
- Standard module card: `bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs` (compact inner cards use `rounded-2xl p-4`).
- Featured dark panel (Dashboard Navigator hero, Weather header, Faculty Availability panel): `bg-[#0f274a] text-white rounded-3xl p-5 sm:p-6 shadow-sm`.

### Forms & Inputs
- Inputs & selects: `rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600`
- Mobile-safe dropdowns (prevents `390px` card overflow): `w-full sm:w-auto max-w-full min-w-0`
- Validation feedback: inline `rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs px-3.5 py-2.5`

### Navigation Components (`src/components/AppShell.jsx`)
- **Desktop Sidebar:** Collapsible `#0f274a` vertical rail with `BrandLogo`, active teal pill (`bg-teal-600`), role-conditional items (`Faculty Portal` for `FACULTY`/`ADMIN`, `Admin Console` for `ADMIN`), and Sign Out button.
- **Top Header Bar:** Global campus search bar with live dropdown, `Firebase Live` session status pill, live **Notifications Bell** with unread count badge (`Link → /notifications`), and profile avatar chip.
- **Mobile Drawer:** Slide-over hamburger menu below `lg` breakpoint; `0px` horizontal overflow down to `320px`.

### Modals, Alerts & Badges
- **Modals (`CorrectionModal.jsx`, PDF preview, Sample Data Preview):** Fixed centered overlay `bg-slate-900/50`, white `rounded-3xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto`.
- **Notifications (`/notifications` + Bell dropdown):** Unread rows use `bg-teal-50/40 border-teal-200` with a teal unread dot; read rows use `bg-white border-slate-200`.
- **Demo Marker Badge:** `bg-amber-100 text-amber-900 text-[10px] font-bold px-1.5 py-0.5 rounded-md` (`DEMO`).
- **Role Badge:** `bg-teal-50 text-teal-800 rounded-full px-2.5 py-0.5 text-[11px] font-bold`.

### Scrollbars (`src/app/globals.css`)
- Custom `7px` rounded subtle thumb (`#cbd5e1`, hover `#94a3b8`) over transparent track.

---

## 4. Responsive Layout Breakpoints (Tailwind CSS v4)

| Breakpoint | Width | Key Behavior |
| --- | --- | --- |
| Small Mobile | `320px–390px` | Single-column stacks, full-width selects (`min-w-0`), slide-over sidebar drawer (`0px` overflow verified) |
| Tablet | `768px` (`md`) | 2-column card grids, inline filter toolbars |
| Laptop | `1024px` (`lg`) | Persistent sidebar + 2–3 column layouts, map + side route planner |
| Desktop | `1440px` (`xl`) | Full `max-w-7xl` dashboard & 3-column directory grids |

---

## 5. Accessibility & Consistency Standards
- Semantic roles (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-label` on icon buttons & selects).
- High-contrast text (`#0f274a` / `#0f172a` on `#ffffff` / `#f4f6fa`, white text on `#0f274a` / `#0d9488`).
- Clear loading, empty, error, and retry states across all modules.
- Zero `dangerouslySetInnerHTML` in AI output rendering (`AssistantClient.jsx` renders safe React nodes).
