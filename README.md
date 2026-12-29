# Univens — Design & Engineering Constitution

> **Read this before writing a single line of code.**
> This document is the binding **Design & Engineering Constitution** for **Univens** (*Practical. Connected. Accountable.*). Every AI contributor working in this repository must treat the rules, tokens, contracts, and invariants below as **non-negotiable** so every UI change, new section, or refactor speaks with one visual, structural, and technical voice.

---

## 1. Brand Identity & Aesthetic Doctrine

- **Identity**: Univens is a business capability and execution partner connecting global business ambition with India's talent, engineering, operations, and commercial ecosystem.
- **Core Messaging Anchors**:
  - Primary Headline: **Global ambition, Indian capabilities**
  - Lockup Tagline: `Executions First` / `Growth Agency`
  - Positioning Motto: `Practical. Connected. Accountable.`
  - Anti-Positioning (`WHAT_WE_ARE_NOT`): Not a freelance marketplace, not a conventional digital agency, not a disconnected collection of services.
- **Design Theme & Cultural Direction**:
  - **Indian Cultural Art × Modern Business Consultancy & IT Services**: Every visual, layout, and artwork decision must reflect a disciplined fusion of **Indian architectural & cultural art heritage** with **contemporary executive consultancy and IT engineering precision**.
  - **How the Fusion Shows Up**:
    - *Heritage Craft (Subtle, Architectural)*: Hairline `fill="none"` Indian colonnade geometry—pointed Mughal/Rajput arches, radial voussoir joints, floral spandrel rosettes, lotus mandala halos, diamond `jali` impost friezes, hanging lantern silhouettes, and receding vanishing-point perspective (`IndianArchArtwork`).
    - *Modern Consultancy & IT Precision*: Expansive paper-white (`#FFFFFF`) and warm-ivory (`#F7F7F4`) planes, disciplined horizontal gutters (`max-w-[1920px] px-4 sm:px-8 lg:px-12`), razor-sharp `0px/2px/4px` edges, structured editorial typography (`Schibsted Grotesk` + `DM Sans`), outlined-only `lucide-react` icons, and calm deep slate-green (`#1E3D31`) architectural card covers.
    - *Restraint Guardrail*: Keep cultural motifs refined, geometric, monochromatic, and hairline—**never** loud festival palettes, ornate heavy fills, clip-art stereotypes, or cluttered decoration that competes with business clarity.
- **Visual Temperament**:
  - **Architectural Calm over Agency Flash**: Large clean paper-white (`#FFFFFF`) and warm-ivory (`#F7F7F4`) planes anchored by deliberate deep charcoal blocks (`#181A1B`), uniform deep slate-green (`#1E3D31`) arch-cover planes, authoritative forest green accents (`#135126`), restrained warm amber highlights (`#FFBB40`), and mathematical Indian architectural line/graph geometry.
  - **Zero Slop / Zero Clutter**: Never introduce glossy glassmorphism pills, neon gradients, floating AI chat widgets, telemetry badges, fake status dots, or decorative chrome.

---

## 2. Non-Negotiable Constitutional Laws

If a task conflicts with an arbitrary preference versus these rules, uphold these invariants unless explicitly instructed otherwise by the user:

### Law 1 — Strict `0px` / `2px` / `4px` Corner Radius System
Only **three** border-radius values are permitted anywhere in the interface:
- **`0px` (`rounded-none`)**: Active indicators (e.g., the `6px × 6px` active square dot in `#offerings`), horizontal rules, full-bleed bands, structural grid dividers.
- **`2px` (`rounded-[2px]`, `--radius-sm`)**: All buttons (`Button`), inputs (`Input`), textareas (`Textarea`), tabs (`TabsTrigger`), header nav actions, arrow steppers, checkboxes, and small square monogram badges (`Kinetix` emblem).
- **`4px` (`rounded-[4px]`, `--radius` / `--radius-md`)**: Cards (`Card`), dark/light bento panels (`OfferingsCarouselSection` left dark column & right CC0 cover card), cover CTA buttons (`Discuss {Pillar}`), `TabsList`, `ResilientImage`, `RegisterCtaSection` banner, and bottom `SheetContent` top corners (`rounded-t-[4px]`).
- **PROHIBITED**: `rounded-full` pills, `rounded-lg`/`rounded-xl`/`rounded-2xl` soft SaaS bubbles, or pill-shaped chips/badges on buttons or tabs.

### Law 2 — Strict Outlined `lucide-react` Iconography Rule
- **OUTLINED ONLY — NEVER FILLED**: Every icon used anywhere on the website **MUST** be outlined (stroke-only, `fill="none"`). Never render filled/solid icons, filled `fill="currentColor"` icon glyphs, or solid icon-glyph variants—including inside permitted inline brand-strip or client-banner marks.
- **ALWAYS** import UI icons from `lucide-react` (`src/lib/strengthIcons.ts` for capabilities/services, direct named imports for UI controls) and keep them unfilled (`fill="none"`).
- **NEVER** create custom inline SVG icons for arrows, checkmarks, menus, close buttons, compasses, or service bullets.
- **EXCEPTION (Brand Marks Only)**: Only the official `UnivensMark` logomark (`src/components/UnivensLogo.tsx`, governed by Section 5 Vector Lock), client banner marks (`ClientBannerLogo` in `CaseStudiesSection.tsx`), and the monochrome Hero client logo strip in `HomePage.tsx` may render inline `<svg>`. Even those client-strip and banner icons must use outlined strokes (`fill="none"`).

### Law 3 — Static Indian Consultant Poster Hero, Panoramic Showcase & Mobile Cover Law
- Both the top `#home` Hero (desktop and mobile), `#home-duplicate`, and the Mobile Navigation Drawer top cover (`Navbar.tsx`) **MUST** remain **100% static** using `<ReferenceGlobeBackdrop />`—**NEVER** reintroduce rotating photo slides, auto-advancing video carousels, or hero background sliders.
- The top `#home` Hero (`DoubleExposureConsultantHero`, `data-hero-surface="light"`) **MUST**:
  - Render on a warm ivory paper (`#F7F7F4`) editorial poster canvas so the fixed navbar opens cleanly with Charcoal Ink (`#181A1B`).
  - Showcase `<ReferenceGlobeBackdrop variant="consultant" />` on the left half (razor-sharp monochrome editorial close-up of a poised Indian business consultant fading through iconic Indian architecture silhouettes into clean paper-white space on the right) paired with the right stacked poster typography (`Global` / italic `#135126` `ambition,` / `Indian` / `capabilities`, `ArrowDownRight` lead-in, `06 PILLARS` amber-underlined index mark, sharp `2px` CTAs, and capability anchors).
- The active hero (`#home`, `HeroShowcaseSection`; with `DoubleExposureConsultantHero` preserved in code but hidden) **MUST**:
  - Match exact viewport height (`hero-viewport`, `100dvh`) across a seamless pure white (`#FFFFFF`) drafting-grid workspace plane using a strict non-overlapping `1fr / auto / 1fr` CSS Grid locking the headline (`Global ambition, Indian capabilities`), description, and `#181A1B` CTA at exact vertical and horizontal middle center on every viewport, flanked on desktop by isolated `architect` and `engineer` workspace cells and anchored below by `centerTrio` (intact five-desk scene in the bottom cell on tablet/mobile).
- **NEVER** include third-party text, UI chrome, red campaign hues, or external reference business logos inside either hero graphic.

### Law 4 — Editorial Image & Fallback Discipline
- Every `<img>` **MUST** include `referrerPolicy="no-referrer"`.
- Reusable imagery should go through `<ResilientImage />` (`src/components/ResilientImage.tsx`) or implement an explicit `onError` botanical-ivory architectural fallback (`#DEEFE4 → #FAFBF7 → #FEF8DF`), matching `OfferingsCarouselSection`.

### Law 5 — Reduced Motion, Smooth Scroll & Loop-Free Resize Safety
- All motion stays inside `<MotionConfig reducedMotion="user">` (`src/App.tsx`) and respects `@media (prefers-reduced-motion: reduce)` (`src/index.css`). Animate GPU compositor properties (`transform`, `opacity`, `clip-path`)—never layout properties (`width`, `height`, `top`, `left`).
- **Lenis Integration**: Lenis owns smooth scrolling (`calm cosine ease`, `duration: 1.25s`). Modals/scrollable overlays **MUST** carry `role="dialog"` or `data-lenis-prevent` so Lenis does not swallow overlay scrolling.
- **`ResizeObserver` Safety**: **NEVER** mutate styles (`style.setProperty`), resize `<canvas>` buffers (`canvas.width = ...`), or call `setState` synchronously inside a `ResizeObserver` callback. **ALWAYS** debounce via `window.requestAnimationFrame`, compare against cached dimensions/values before writing, and cancel pending frames in cleanup hooks to avoid `ResizeObserver loop completed with undelivered notifications`.

### Law 6 — Single Source of Truth for Data & Secrets
- All capability pillars, services, FAQs, case studies, inquiry scenarios, and testimonials live exclusively in `src/data/univensData.ts`. Never duplicate service lists or FAQ text inline inside TSX views.
- Server-only secrets (`GEMINI_API_KEY`) must never be prefixed with `VITE_` or `NEXT_PUBLIC_` or exposed in client UIs. Declare environment variables in `.env.example`.

---

## 3. Canonical Color & Surface System (`src/index.css`)

Do **not** invent off-palette blues, purples, indigos, or random greys. Always pull directly from these exact hex tokens:

| Token | Hex | CSS Var / Location | Mandatory Usage |
| --- | --- | --- | --- |
| **Charcoal Ink** | `#181A1B` | `--foreground` | Primary typography on light backgrounds, dark feature blocks (`Offerings` left panel, `Footer`, dark surfaces), primary dark buttons (`bg-[#181A1B] text-white hover:bg-[#135126]`). |
| **Deep Obsidian** | `#141617` | `--dusk-card-pfp-border` / Hub nodes | High-emphasis globe hub cores, dark avatar frames. |
| **Pure Canvas** | `#FFFFFF` | `--background`, `--card`, `--popover` | Primary page canvas (`#home` Hero studio cyclorama, `#about`, mobile drawer cover, `#possibilities` light phase, CTA upper half, modals, inputs). |
| **Warm Ivory Paper** | `#F7F7F4` | Alternate warm wash | Supporting paper-ivory accent wash where light warmth is needed without losing charcoal contrast. |
| **Architectural Canvas** | `#F4F5F2` / `#F4F7F5` | Section alternation & glass button | `#offerings` (`#F4F5F2`) subtly separates from pure `#FFFFFF` sections; studio cyclorama outer studio corner shades (`#F2F4F0`). |
| **Forest Green** | `#135126` | `--primary`, `--ring` | Primary brand accent, focus rings, service icons, `Discuss {Pillar}` cover CTA, `RegisterCtaSection` architectural card, Hero blazer & shadow tones. |
| **Deep Slate Green** | `#1E3D31` | Service Card Covers | Uniform architectural cover background across all service cards housing delicate `#DEEFE4` hairline Indian arch & lotus linework (`IndianArchArtwork`). |
| **Forest Hover** | `#427451` | `Button variant="green"` | Hover background on solid green buttons. |
| **Botanical Sage** | `#DEEFE4` | `--secondary` | Subtle interactive fills, fallback gradients, studio bounce highlights, light icon accents. |
| **Selection Wash** | `#E5F4EA` | `::selection` | Text selection highlight paired with `#135126` foreground. |
| **Muted Sage** | `#A1B9A8` | `--dusk-card-marker` | Subtle list markers inside dark surfaces. |
| **Warm Amber** | `#FFBB40` | `--accent`, `GeometricFrame` | Deliberate focus punctuation: Hero `UnivensMark` architectural backdrop monument, L-corner brackets, active dusk arrows, footer motto (`Practical. Connected. Accountable.`), `warm-amber` case study accents. Hover: `#F5C24B`. |
| **Border Hairline** | `#D0CDD3` | `--border`, `--input` | Default borders (`border-[#D0CDD3]`), horizontal dividers, `Separator`, light card outlines. |
| **Muted Slate** | `#555555` | `--muted-foreground` | Secondary copy, field labels, placeholders (`#555555/65`). |
| **Destructive Coral** | `#EB5F5A` | `--destructive` | Form validation and error alerts. |

### Adaptive Contrast Contract (`Navbar.tsx` + `[data-dusk-section]`)

The fixed `Navbar` dynamically switches ink color (`#181A1B` vs `#FFFFFF`) by sampling DOM surface attributes underneath the header and publishing live header height via `--navbar-height` (`72px` desktop / `56px` mobile). **Every section and dark overlay MUST declare its surface accurately:**

| Attribute | Required Placement | Behavioral Contract |
| --- | --- | --- |
| `data-hero-section` + `data-hero-surface="light"` | Root of `#home` Hero `<section>` | Tells `Navbar` to render Charcoal Ink (`#181A1B`) over the `#FFFFFF` etched-ink Indian business consultant Hero canvas immediately on initial load. |
| `data-dusk-section` + `data-dusk-active={"true" \| "false"}` | Scroll-reactive transition `<section>` (`#possibilities`) | Drives `--dusk-*` CSS custom properties atomically via CSS attribute selector instead of per-frame React prop churn, and notifies `Navbar` to flip light ↔ dark. |
| `data-dusk-bg` | Dusk dark background layer inside `data-dusk-section` | Sampled by `Navbar` only when its ancestor `[data-dusk-section]` has `data-dusk-active="true"`. |
| `data-navbar-dark` or `data-navbar-surface="dark"` | Any dark `#181A1B` block/backdrop behind the fixed navbar (e.g., lower half of `RegisterCtaSection`) | Guarantees `Navbar` switches left/right ink zones to white (`#FFFFFF`) whenever scrolling over dark territory. |
| `.section-viewport` / `pt-[calc(var(--navbar-height,...)+...)]` | Full-viewport sections | Prevents the fixed header from overlapping top headings or interactive controls. |

---

## 4. Typography & Editorial Voice

- **Display Font (`font-display`)**: `"Schibsted Grotesk", ui-sans-serif, system-ui, sans-serif` (automatically applied to `h1–h6` with `text-wrap: balance`).
- **Body Font (`font-sans`)**: `"DM Sans", ui-sans-serif, system-ui, sans-serif` (`line-height: 1.6`).

| Hierarchy Level | Classes & Scale | Usage |
| --- | --- | --- |
| **Hero `<h1>`** | `font-display text-[30px] sm:text-[38px] lg:text-[42px] font-medium leading-[1.15] tracking-[-0.015em]` | Single top hero statement (`text-[#181A1B]` on `#FFFFFF` white studio canvas). |
| **Section `<h2>`** | `font-display text-[24px] sm:text-[30px] lg:text-[34px–38px] font-normal leading-[1.2] tracking-[-0.02em]` | Major section headings (`Our core strengths`, `Register CTA`, etc.). |
| **Feature Cover `<h3>`** | `font-display text-[24px] sm:text-[30px] lg:text-[34px] font-normal leading-[1.15] tracking-[-0.02em]` | Pillar title docked inside feature cover card. |
| **Tab / `<h4>`-Scale Index** | `font-display text-[18px] sm:text-[20px] lg:text-[22px] font-medium leading-[1.3] tracking-[-0.015em]` | Interactive pillar index items (`Presence.`, `Acquisition.`, etc.). |
| **Drawer Title** | `font-display text-xl sm:text-2xl font-normal leading-[1.3]` | `SheetTitle` headings. |
| **Lead / Body** | `font-sans text-sm sm:text-base font-normal leading-[1.6]` | Section descriptions and narrative paragraphs. |
| **Action / List Row** | `font-sans text-[13.5px] sm:text-sm font-normal\|medium` | Service list links (`min-h-[44px]` touch target) and CTAs. |

---

## 5. Logo System & Framing Contract (`src/components/UnivensLogo.tsx`)

- **Vector Lock**: `UnivensMark` (`viewBox="0 0 56 48"`) must never be re-drawn, stretched, or recolored outside `surface="light"` (`#181A1B`), `surface="dark"` (`#FFFFFF`), or brand `fillColor`.
- **`UnivensLogo` Variants**:
  - `variant="topbar"`: Responsive fixed header lockup (`UnivensMark` + `Univens` + `1.5px` vertical separator + `Executions First` / `Growth Agency`).
  - `variant="primary"`: Full footer/hero lockup.
  - `variant="horizontal"`: Explicit horizontal lockup (`size="compact"` used inside the mobile drawer's `95px` `#FFFFFF` cover masthead on `surface="light"`).
  - `variant="stacked"` / `variant="mark"`: Compact or icon-only applications.
- **`GeometricFrame`**: Wraps highlighted elements with `2px` border L-corner accents (`accentColor = "#FFBB40"`).

---

## 6. Reusable Primitives & Component Catalog

**Rule of Reuse**: Before building a new button, card, form field, tab group, drawer, image box, or section pattern, compose existing primitives from `src/components/`.

### UI Primitives (`src/components/ui/*`)

- **`Button`** (`button.tsx`): `rounded-[2px]`, `min` `h-9`–`h-12`. Variants: `default` (`#181A1B → #135126`), `green` (`#135126 → #427451`), `accent` (`#FFBB40 → #F5C24B`), `outline`, `glass` (`#F4F7F5`), `ghost`, `link`. Supports `asChild`.
- **`Card`**, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` (`card.tsx`): `rounded-[4px]`, `border-[#D0CDD3]/80`, `bg-white`.
- **`Input`** (`input.tsx`) & **`Textarea`** (`textarea.tsx`): `rounded-[2px]`, `border-[#D0CDD3]`, focus `#135126`.
- **`Tabs`**, `TabsList`, `TabsTrigger`, `TabsContent` (`tabs.tsx`): `TabsList` `rounded-[4px]`; active `TabsTrigger` `rounded-[2px]` in `#135126` text white.
- **`Sheet`**, `SheetContent` (`sheet.tsx`): `side="right" | "left" | "bottom"`. Bottom drawers use `rounded-t-[4px]` and `max-h-[86dvh]`.
- **`Accordion`**, **`Checkbox`**, **`Separator`**: Standardized Radix wrappers matching `#D0CDD3` borders and smooth cubic-bezier keyframes (`0.22, 1, 0.36, 1`).
- **`cn()`** (`src/lib/utils.ts`): Standard `clsx` + `tailwind-merge` utility. Always use `cn()` instead of template literal class concatenation.

### Domain Components (`src/components/*`)

| Component | Purpose & Contract |
| --- | --- |
| `ReferenceGlobeBackdrop` / `HeroWorkspaceCluster` | `variant?: "hero" \| "cover" \| "consultant"`, `transparentField?: boolean`. Renders the monochrome editorial Indian business consultant backdrop (`consultant`), mobile drawer masthead echo (`cover`), intact tablet/mobile five-desk scene (`hero`), and isolated desktop cluster crops (`architect`, `centerTrio`, `engineer`) for the zero-overlap middle-center hero grid. |
| `UnivensLogo` / `UnivensMark` / `GeometricFrame` | Brand lockup variants (`light`/`dark`), geometric emblem, and `#FFBB40` L-brackets. |
| `Navbar` | Adaptive-contrast fixed bar (`--navbar-height`), `CORE_STRENGTHS` mega menu, and drag-to-dismiss mobile drawer with `ReferenceGlobeBackdrop variant="cover"`. |
| `Footer` | `#181A1B` closing band with navigation callbacks and `mailto:connect@univens.com`. |
| `ResilientImage` | `<img>` wrapper with `referrerPolicy="no-referrer"`, `rounded-[4px]`, and serene botanical fallback tile. |
| `PossibilitiesComposer` | Scenario typewriter composer (focus-safe; never clears active suggestion when focused) with file attachments submitting into `onOpenBrief`. |
| `CxoBriefSelector` | Global dual-mode drawer form (`"brief" \| "opportunities"`) persisting submissions in `localStorage` (`univens_cxo_brief_latest`). |
| `OpportunitiesStepForm` | Inline 5-step intake (`interests → focus → name → company → email`) supporting `variant="light" \| "dark"`. |
| `RegisterCtaSection` | Split `#FFFFFF` / `#181A1B` horizon arrival section housing `#135126` card (`rounded-[4px]`) -> inline `OpportunitiesStepForm`. |
| `CaseStudiesSection` | Mobile snap carousel + desktop dossier strip for `CASE_STUDIES`. |
| `TestimonialsSection` | 6s auto-advancing client outcome deck for `TESTIMONIALS` with bespoke wordmark lockups. |
| `IndianArchArtwork` | Uniform `fill="none"` `#DEEFE4` hairline architectural cover (`#1E3D31`) blending Mughal/Rajput pointed arches, voussoir ticks, twin spandrel rosettes, `jali` pillar friezes, hanging lanterns, and a central lotus mandala cavity framing each outlined `ServiceIcon`. |

### Reference Section Pattern (`#offerings` `OfferingsCarouselSection`)

Any new multi-pillar explorer should mirror `#offerings` layout architecture:
1. **12-column editorial split** (`lg:grid-cols-12`):
   - **Left 4 cols (`lg:col-span-4`)**: Dark charcoal `#181A1B` `rounded-[4px]` panel housing H2 section heading, `tablist` pillar buttons (`min-h-[44px]`) with `0px` `motion` active square (`layoutId`), and borderless `ArrowLeft`/`ArrowRight` controls separated by a subtle top rule.
   - **Right 8 cols (`lg:col-span-8`)**: Cover-sized CC0 visual header (`h-[170px]..h-[250px]`, `rounded-[4px]`) with dark + `#135126` multiply contrast scrim, active pillar H3 bottom-left, `#135126` `Discuss {Pillar}` CTA bottom-right (`rounded-[4px]`), summary copy below, and unboxed 3-column hairline deliverables list (`SERVICE_ICONS` from `lucide-react`) launching the brief drawer pre-populated with the selected capability.

---

## 7. Data & Iconography Single Source of Truth

- **`src/data/univensData.ts`**:
  - `HomeSection`: `"home" | "about" | "offerings" | "possibilities" | "case-studies" | "contact"`
  - `CORE_STRENGTHS`: 6 canonical pillars (`Presence`, `Acquisition`, `Systems`, `Products`, `Expansion`, `Direction`) and 33 mapped deliverables.
  - `POSSIBILITY_INQUIRIES`: 6 prompt scenarios mapped to strengths.
  - `CASE_STUDIES`, `TESTIMONIALS`, `FAQS`, `WHAT_WE_ARE_NOT`.
- **`src/lib/strengthIcons.ts`**:
  - Exports `STRENGTH_ICONS` (`presence`, `acquisition`, `systems`, `products`, `expansion`, `direction`) and `SERVICE_ICONS` covering all 33 service strings cleanly using `lucide-react`. Whenever adding a new service in `univensData.ts`, **register its icon in `SERVICE_ICONS` in the same change**.

---

## 8. Commands, Files & Pre-Flight Verification Checklist

### Commands & Environment

- `npm run dev` — Vite dev server on port `3000` (`--port=3000 --host=0.0.0.0`; HMR disabled when `DISABLE_HMR=true`).
- `npm run lint` — Strict TypeScript check (`tsc --noEmit`).
- `npm run build` — Production build to `dist/` (auto-copies `src/assets` to `dist/src/assets` via `vite.config.ts`).
- `npm run clean` — Removes `dist` and `server.js`.
- `.env.example` — Documents `GEMINI_API_KEY` (server-only) and `APP_URL`.

### Mandatory Coworker Pre-Flight Checklist

Before finishing any edit, verify every item:
- [ ] **Cultural Theme Fusion**: Visuals, decorative linework, and layouts reflect restrained **Indian cultural art fusion with modern business consultancy & IT services**—hairline geometric heritage motifs paired with crisp modern grid clarity (no loud or clichéd ornamentation), keeping uniform `#1E3D31` service-card covers.
- [ ] **Corner Radii**: All new elements use only `0px`, `2px`, or `4px`—no pills or `rounded-full` buttons.
- [ ] **Palette Integrity**: Colors come exclusively from the `#181A1B` / `#FFFFFF` / `#F7F7F4` / `#F4F5F2` / `#135126` / `#DEEFE4` / `#FFBB40` / `#D0CDD3` system.
- [ ] **Typography**: Headings use `font-display` (`Schibsted Grotesk`), body uses `font-sans` (`DM Sans`), and heading hierarchy (`H1` -> `H2` -> `H3`) is respected.
- [ ] **Icons & SVG Hygiene**: Zero custom SVG icons; every UI icon imports from `lucide-react`; **all icons anywhere on the website are outlined (`fill="none"`), never filled**; all `<img>` tags include `referrerPolicy="no-referrer"`.
- [ ] **Hero & Cover Purity**: `#home` and mobile drawer masthead use static `ReferenceGlobeBackdrop` with zero text/logos from outside references and zero photo sliders.
- [ ] **Navbar & Dusk Contrast**: Any new full-bleed or dark section declares `data-hero-surface` / `data-navbar-dark` / `data-dusk-*` attributes properly so header contrast never breaks.
- [ ] **Performance & Observer Hygiene**: Any new `ResizeObserver` batches work through `requestAnimationFrame` and guards against unchanged dimensions; scroll handlers are passive or `rAF`-throttled.
- [ ] **Verification Passes**: Both `npm run build` (`compile_applet`) and `npm run lint` (`lint_applet`, `tsc --noEmit`) pass with zero errors.
