# ELEVN — Moda minimalista · Design System Guidance

> **Status:** implementation-ready · **Target:** WCAG 2.2 AA · **Surface:** content site
> **Companion file:** [`tokens.css`](./tokens.css) — machine-readable token definitions
> **Notation:** *must* = non-negotiable rule · *should* = recommendation · raw values appear only in §2 token tables

---

## 1. Context and Goals

**Design intent (one sentence):** ELEVN delivers minimalist fashion content through a monochrome, typography-first interface where every visual decision resolves to a shared token, every interactive element is fully operable by keyboard, and consistency is enforced at the system level rather than patched per component.

### 1.1 Product context

| Attribute | Value |
|---|---|
| Brand | ELEVN — Moda minimalista |
| URL | https://elevndteste.netlify.app/ |
| Audience | readers and knowledge seekers |
| Product surface | content site |
| Visual style | clean, functional, implementation-oriented |
| Language of UI copy | Portuguese (pt-PT/pt-BR neutral — see §5) |

### 1.2 Goals

1. **Consistency:** one token source; components consume tokens only. Teams should prefer system consistency over local visual exceptions.
2. **Accessibility:** WCAG 2.2 AA as a hard floor, verified by testable acceptance criteria (§4).
3. **Fast delivery:** every component ships with complete state rules, so implementation never requires design guesswork.
4. **Durability:** no one-off spacing, typography, or color exceptions — divergence is a defect, not a variation.

### 1.3 Known page component density

The current page inventory drives prioritization. Highest-density families get the strictest reuse rules, because drift in a 77-instance component is 77× more visible than drift in a 2-instance component.

| Component | Count | System priority | Primary risk if uncontrolled |
|---|---:|---|---|
| Links | 77 | P0 — must use the `Link` spec (§3.1) verbatim | Inconsistent underlines, invisible focus, ambiguous labels |
| Buttons | 73 | P0 — must use the `Button` spec (§3.2) verbatim | Size/label drift, missing loading/error states |
| Cards | 12 | P1 — must use the `Card` spec (§3.3) | Nested interactives, overflow clipping |
| Navigation | 4 | P1 — must use the `Navigation` spec (§3.4) | Focus order, mobile disclosure bugs |
| Lists | 3 | P2 — must use the `List` spec (§3.5) | Marker/spacing drift, empty-state gaps |
| Inputs | 2 | P0 despite low count — must use the `Input` spec (§3.6) | Label/placeholder confusion, unannounced errors |

**Total: 171 interactive/structural instances.** Any visual exception introduced once will be copied; enforcement belongs in shared components and lint rules, not in review memory.

### 1.4 How to read this document

- §2 defines tokens and foundations. Component sections reference tokens by name (`space.3`, `color.text.secondary`) — never by raw value.
- §3 gives, for each component family: anatomy, variants, all required states (default, hover, focus-visible, active, disabled, loading, error), keyboard/pointer/touch behavior, responsive and edge-case handling, and long-content/overflow/empty-state rules.
- §4 gives accessibility acceptance criteria with pass/fail checks that QA can execute against a build.
- §5–§7 cover content standards, anti-patterns, and the release QA checklist.

---

## 2. Design Tokens and Foundations

### 2.1 Typography tokens

| Token | Value | Notes |
|---|---|---|
| `font.family.primary` | DM Sans | Loaded once, weights 400 + 700 only |
| `font.family.stack` | DM Sans, system-ui, sans-serif | Fallback must keep sans-serif reading |
| `font.size.base` | 16px | Default body size; also the mobile input size (§3.6) |
| `font.weight.base` | 400 | Body default |
| `font.lineHeight.base` | 25.6px | 1.6 ratio — **must** apply to all text styles |

**Type scale:** `font.size.xs`=12px · `sm`=12.5px · `md`=13px · `lg`=14px · `xl`=15px · `2xl`=16px · `3xl`=17px · `4xl`=18px

**Semantic size roles (must map, not improvise):**

| Role | Token | Typical use |
|---|---|---|
| Caption / meta / eyebrow | `font.size.xs` | dates, reading time, tags |
| Secondary label | `font.size.sm` or `md` | helper text, list meta |
| UI label | `font.size.lg` | buttons, nav links, input labels |
| Body compact | `font.size.xl` | card excerpts, sidebar items |
| Body default | `font.size.base` (16px) | article prose, input values |
| Heading floor | `font.size.2xl` | smallest permitted heading |

**Rules:**
- All text **must** render at `font.lineHeight.base` ratio (1.6). Multi-line UI labels (buttons that wrap) **must** keep the ratio.
- The only weights permitted are `font.weight.base` (400) and bold (700). Medium/semibold weights **must not** be introduced.
- `font.size.sm` (12.5px) **must** be used as-is, never rounded to 12px or 13px.
- Font sizes below `font.size.xs` (12px) **must not** be used anywhere.
- Uppercase tracking styles (letter-spaced caps) are **should**-level only for eyebrows, and when used **must** still meet contrast and size floors.

### 2.2 Color tokens (semantic, not raw)

| Token | Value | Primary role |
|---|---|---|
| `color.text.primary` | #111111 | Headings, body text, primary button fill |
| `color.text.secondary` | #3a3735 | Secondary text, meta, hover text state |
| `color.text.inverse` | #6e6a67 | Muted text, placeholders, disabled labels |
| `color.surface.muted` | #ffffff | Default page/card background |
| `color.surface.base` | #000000 | Inverted bands (footer, hero, primary button) |
| `color.surface.raised` | #d8d5d2 | Subtle raised/disabled surface, borders |
| `color.surface.strong` | #f0ebeb | Hover/selected surface tint |

**Derived semantic aliases (defined in `tokens.css`, must be used in components):**

| Alias | Resolves to | Use |
|---|---|---|
| `color.text.on-base` | `color.surface.muted` | Text on `color.surface.base` (21:1) |
| `color.border.default` | `color.surface.raised` | Decorative dividers only (1.46:1 — never informational) |
| `color.border.emphasis` | `color.text.inverse` | Informational borders: inputs, selected states (≥3:1) |
| `color.border.strong` | `color.text.primary` | Hover/active borders (≥8:1) |

**Verified contrast matrix (WCAG 2.2 AA: 4.5:1 normal text, 3:1 large text/UI):**

| Foreground on background | Ratio | Verdict |
|---|---:|---|
| `color.text.primary` on `color.surface.muted` | 18.88:1 | PASS AAA |
| `color.text.secondary` on `color.surface.muted` | 11.81:1 | PASS AAA |
| `color.text.inverse` on `color.surface.muted` | 5.36:1 | PASS AA |
| `color.text.primary` on `color.surface.strong` | 15.99:1 | PASS AAA |
| `color.text.secondary` on `color.surface.strong` | 10.01:1 | PASS AAA |
| `color.text.inverse` on `color.surface.strong` | 4.54:1 | PASS AA (normal text) |
| `color.text.primary` on `color.surface.raised` | 12.92:1 | PASS AAA |
| `color.text.secondary` on `color.surface.raised` | 8.08:1 | PASS AAA |
| `color.text.inverse` on `color.surface.raised` | 3.66:1 | **UI/large text only** — never normal body text |
| `color.text.on-base` on `color.surface.base` | 21.00:1 | PASS AAA |
| `color.text.inverse` on `color.surface.base` | 3.92:1 | **UI/large text only** — never normal body text |
| `color.text.primary` on `color.surface.base` | 1.11:1 | **FORBIDDEN** — invisible |
| `color.text.secondary` on `color.surface.base` | 1.78:1 | **FORBIDDEN** — invisible |

**Color rules (must):**
1. Component guidance and component code **must** reference semantic tokens; raw hex in component styles **must not** appear.
2. Normal-size text (<18.66px regular or <14pt bold) **must** sit only on pairings marked PASS AA in the matrix above.
3. `color.text.inverse` **must not** be used for normal-size text on `color.surface.raised` or `color.surface.base` (3.66:1 / 3.92:1 < 4.5:1).
4. On `color.surface.base`, text **must** use `color.text.on-base`. `color.text.primary`/`color.text.secondary` on black **must not** be used.
5. Color **must never** be the sole carrier of meaning (errors, selection, required fields also need text/icon/shape).
6. Disabled states **should** use `color.text.inverse` on `color.surface.raised`; disabled text is exempt from AA contrast per WCAG but **should** still reach 3:1 where feasible.

### 2.3 Spacing tokens

`space.1`=8px · `space.2`=12px · `space.3`=14px · `space.4`=16px · `space.5`=18px · `space.6`=20px · `space.7`=22px · `space.8`=26px

**Rules (must):**
- All padding, margin, and gap values **must** come from `space.*`. One-off values (10px, 24px, 32px…) **must not** appear in component styles.
- Vertical rhythm between sections **should** use `space.6`–`space.8`; between related elements `space.1`–`space.3`.
- Nested spacing **must** reuse the same token for the same semantic relationship (e.g., every card's internal stack gap is one token, applied consistently across all 12 cards).

### 2.4 Radius, border, motion tokens

| Group | Tokens |
|---|---|
| Radius | `radius.xs`=2px (chips, focus-ring width alignment) · `radius.sm`=4px (inputs, small buttons) · `radius.md`=10px (cards, panels) · `radius.lg`=50px (pill buttons, badges) |
| Border width | `border-width.hairline`=1px (default) · `border-width.emphasis`=2px (focus ring, error borders) |
| Motion | `motion.duration.instant`=200ms (hover/press feedback) · `fast`=250ms (focus, small reveals) · `normal`=350ms (dropdowns, toasts) · `slow`=450ms (modals, drawers) · `slower`=550ms (page transitions) · `step6`=900ms (skeleton pulse, progress) |
| Easing | `motion.ease.standard` = cubic-bezier(0.2, 0, 0, 1) for all state changes; `motion.ease.linear` only for indeterminate progress |

**Rules:**
- Transitions **must** use `motion.duration.*` values; arbitrary ms durations **must not** be introduced.
- Under `prefers-reduced-motion: reduce`, all durations collapse to 0ms (handled globally in `tokens.css`); components **must not** re-enable motion locally.
- Animations **must not** animate layout properties that cause reflow (width/height/top/left); **should** use opacity and transform.

### 2.5 Focus contract

```css
:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring-color); /* 2px */
  outline-offset: var(--focus-ring-offset);                       /* 2px */
}
```

- Every interactive element **must** show this ring on `:focus-visible`. `outline: none` without a replacement **must not** ship.
- The ring color is `color.surface.base` on light surfaces and `color.surface.muted` on `color.surface.base` subtrees via `[data-surface="base"]` — components **must not** override it locally.
- The ring **must** maintain ≥3:1 against *both* the component edge and the adjacent background (verified: 15.99:1 vs `surface.strong`, 12.92:1 vs `surface.raised`, 21:1 on `surface.base` with inverted ring).
- The focus ring **must** never be clipped by `overflow: hidden` ancestors — containers that clip **should** use `outline-offset` compensation or `scroll-margin` instead.

### 2.6 Breakpoints (responsive tokens)

`breakpoint.sm`=480px · `breakpoint.md`=768px · `breakpoint.lg`=1024px · `breakpoint.xl`=1280px

- Breakpoints **must** come from this set; ad-hoc media query widths **must not** be introduced.
- Mobile-first: base styles target the smallest viewport; overrides add capacity upward.
- At 320px CSS width (WCAG 1.4.10 reflow), pages **must** not require two-dimensional scrolling except for essential content (tables, wide media).

### 2.7 Density-driven shared primitives

Because links (77) and buttons (73) dominate the inventory:
- The site **must** ship exactly one `Link` component and one `Button` component (plus documented variants). Per-page bespoke link/button styling **must not** be created.
- Cards, nav, lists, inputs **should** be composed from these primitives rather than restyled.

---

## 3. Component-Level Rules

**Universal state contract** — every component below defines all seven states: `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, `error`. A component that omits any state **must not** be merged.

**Universal interaction contract:**
- **Keyboard:** all functionality operable by keyboard alone; logical Tab order; no keyboard traps; Enter/Space activate buttons; Escape closes overlays and returns focus to the trigger.
- **Pointer:** hover states are enhancements, never the only path to information; targets ≥24×24 CSS px (WCAG 2.5.8 AA), **should** be ≥44×44 for primary actions.
- **Touch:** no hover-dependent affordances on touch; `:active` feedback within 100ms of touch; minimum target 44×44px for primary touch controls.

---

### 3.1 Link (density: 77 — P0)

**Anatomy:** label text (+ optional leading icon, + optional external indicator).

**Variants:**
| Variant | Use | Styling |
|---|---|---|
| `inline` | inside prose | `color.text.primary`, persistent underline (`text-decoration: underline`, `text-underline-offset: 2px`), wraps naturally |
| `nav` | navigation items | `font.size.lg`, no underline at rest, underline on hover/focus |
| `standalone` | action links (“Ler mais”) | `font.size.lg` weight 700, underline on hover/focus |
| `external` | leaves the site | inline variant + external icon with `aria-label` noting new context; `rel="noopener noreferrer"` when `target="_blank"` |
| `quiet` | secondary/meta links (footer, tags) | `color.text.secondary`, underline on hover |

**States:**
| State | Rule |
|---|---|
| default | Variant styling; contrast ≥4.5:1 on its surface per §2.2 matrix |
| hover | Underline appears/strengthens; text → `color.text.secondary` (11.81:1 on muted — PASS) |
| focus-visible | Global focus contract (§2.5) — ring must be visible even over underlines |
| active | Text → `color.text.primary` with `opacity` not below 0.7 **or** underline offset reduces by 1px; must not shift layout |
| disabled | `color.text.inverse`, no underline, `cursor: not-allowed`, `aria-disabled="true"` (keep focusable; do not remove `href` without `aria-disabled`) |
| loading | Inline navigation: keep label, add `aria-busy="true"` on target region + global progress cue; label **must not** be replaced with a spinner mid-sentence |
| error | Failed destination: render inline error text (`role="alert"`) adjacent to the link with retry action; link text unchanged |

**Keyboard / pointer / touch:** Tab reaches every link in DOM order; Enter activates; pointer click activates; touch activates with no hover prerequisite. In-text links wrap across lines — `text-decoration` **must** survive wrapping.

**Responsive & edge cases:**
- Long labels: inline links wrap; nav links truncate only with `title` + full accessible name preserved; ellipsis **must not** hide meaning (accessible name stays complete).
- Overflow: nav link rows at `breakpoint.sm` **should** collapse into the mobile menu (§3.4) rather than scroll horizontally.
- Empty state: an empty link list renders nothing (no placeholder “no links” box) but its parent **should** render the section empty state (§3.5 pattern).
- 77 instances: all **must** come from the shared `Link`; page-level `a` styling overrides **must not** be introduced.

**Acceptance criteria:** see AC-L1…AC-L5 (§4).

---

### 3.2 Button (density: 73 — P0)

**Anatomy:** label (+ optional leading/trailing icon) inside a hit area.

**Variants:**
| Variant | Use | Tokens |
|---|---|---|
| `primary` | one main action per view | fill `color.surface.base`, label `color.text.on-base` (21:1), radius `radius.lg` (pill) or `radius.sm` |
| `secondary` | supporting actions | fill `color.surface.muted`, border `border-width.hairline` `color.border.emphasis`, label `color.text.primary` |
| `ghost` | tertiary/in-toolbar | no fill at rest, label `color.text.primary`, hover fill `color.surface.strong` |
| `danger` | destructive confirm | **must** follow `primary` tokens (monochrome system); destruction also confirmed by explicit label — color alone never signals danger |
| `icon` | compact actions (menu, close) | square hit area ≥44×44px, `aria-label` required |

**Sizes (padding from `space.*`):**
| Size | Padding (block × inline) | Label token | Min height |
|---|---|---|---|
| `sm` | `space.1` × `space.3` | `font.size.lg` | 36px |
| `md` (default) | `space.2` × `space.5` | `font.size.lg` | 44px |
| `lg` | `space.3` × `space.6` | `font.size.xl` | 52px |

**States:**
| State | Rule |
|---|---|
| default | Per variant tokens; label weight 700 |
| hover | `primary`: lighten toward `color.text.secondary` fill (label stays ≥4.5:1 — white on `color.text.secondary` = 11.81:1 PASS). `secondary`/`ghost`: fill → `color.surface.strong`, border → `color.border.strong` |
| focus-visible | Global focus contract; ring must sit outside the fill (offset 2px) and stay ≥3:1 against fill *and* page |
| active | translateY(1px) or fill → `color.text.secondary`; transition `motion.duration.instant`; no layout shift |
| disabled | `aria-disabled="true"` preferred (keeps focus + announces); fill `color.surface.raised`, label `color.text.inverse`, `cursor: not-allowed`, pointer events inert, **must not** fire onClick |
| loading | `aria-busy="true"` + `aria-disabled="true"`; label replaced by “A carregar…” **or** label kept with trailing spinner — but width **must not** resize (reserve min-width from resting label); ≥1 animation cycle capped at `motion.duration.step6` loop; `prefers-reduced-motion` → static progress text |
| error | After failed action: button returns to default state, adjacent `role="alert"` message states what failed and the retry affordance; button label **should** become the retry action (“Tentar novamente”) |

**Keyboard / pointer / touch:**
- Enter and Space activate (native `<button>`); Space **must not** scroll the page while focused on a button.
- Disabled/loading buttons remain in Tab order when using `aria-disabled` (announced as dimmed/unavailable).
- Touch: 44×44px minimum (`sm` may be 36px tall only when ≥44px wide spacing provides equivalent target area per WCAG 2.5.8 spacing exception — **should** rather use `md` on touch breakpoints).
- Double-submit prevention: while `loading`, re-activation **must** be ignored.

**Responsive & edge cases:**
- Long labels: buttons wrap to max 2 lines at `breakpoint.sm`; text-align left on wrap; **must not** clip with ellipsis.
- Overflow: button rows in toolbars **should** wrap (`flex-wrap`) or collapse to an overflow menu — horizontal page scroll **must not** result.
- Empty state: a form with no submittable content renders the submit button `disabled` with a helper text explaining why (not a bare dead button).
- 73 instances: all **must** come from shared `Button`; raw `<button>`/`<a role="button">` styling per page **must not** be introduced.

**Acceptance criteria:** AC-B1…AC-B6 (§4).

---

### 3.3 Card (density: 12 — P1)

**Anatomy:** container → optional media (image) → eyebrow/meta (`font.size.xs`, `color.text.secondary`) → title (heading, `font.size.2xl` min) → excerpt (`font.size.xl`, clamp 3 lines) → action (Link per §3.1).

**Variants:** `article` (media top), `compact` (no media, horizontal), `featured` (larger title `font.size.3xl`–`4xl`, spans 2 columns).

**States:**
| State | Rule |
|---|---|
| default | fill `color.surface.muted`, radius `radius.md`, optional `border-width.hairline` `color.border.default` (decorative only) |
| hover | border → `color.border.emphasis` (informational, ≥3:1) **or** fill → `color.surface.strong`; title gets underline (shared with the card’s single link) |
| focus-visible | Focus lands on the card’s primary link, **not** the container; ring visible around link or whole card via `:focus-within` — **must** be ≥3:1 against both card fill and page |
| active | Same as link active; card itself does not scale (no layout motion) |
| disabled | Non-interactive cards have no disabled state (use plain container). A disabled card action uses Link disabled rules; the card **must** still be readable (contrast floor AA for its text) |
| loading | Skeleton: media/title/excerpt blocks in `color.surface.raised`, pulse via `motion.duration.step6`, `aria-busy` region, `prefers-reduced-motion` → static blocks; skeleton geometry **must** match final layout (no CLS) |
| error | Media failed: keep layout, show `color.surface.raised` placeholder with alt text visible as caption; content failed: card-level `role="alert"` message + retry Link inside the card |

**Keyboard / pointer / touch:** the whole card **must not** be a click target *in addition to* its inner link (nested interactives forbidden). Pattern: single stretched link (title link with `::after` overlay) **or** explicit “Ler mais” link — pick one per variant and apply to all 12. Keyboard users Tab to the one link; pointer users get hover on card that matches link hover.

**Responsive & edge cases:**
- Grid: 1 col < `breakpoint.md`, 2 cols ≥ `breakpoint.md`, 3 cols ≥ `breakpoint.lg` (featured spans 2).
- Long content: title clamps 2 lines with full text preserved in accessible name (`title` attr or non-clamped sr-only text); excerpt clamps 3 lines; **must not** clip action row.
- Overflow: images `object-fit: cover` with fixed aspect ratio (16/9 article) — no stretching; alt text **must** describe content, empty alt `alt=""` only for decorative images.
- Empty state: zero cards → section renders empty-state block (icon + `font.size.xl` message + optional action link), not a bare heading.
- Loading/error states **must** preserve grid dimensions to prevent content jump.

**Acceptance criteria:** AC-C1…AC-C4 (§4).

---

### 3.4 Navigation (density: 4 — P1)

The four nav instances: **header nav**, **mobile menu trigger + panel**, **footer nav**, **in-page/section nav** (if present).

**Anatomy (header):** skip link → logo/wordmark (Link) → primary nav list (`<ul>` of Links) → utility actions (search, etc.). Mobile: trigger button (`aria-expanded`, `aria-controls`) → disclosure panel.

**Variants:** `header` (sticky **should**, `color.surface.muted` fill, `border-width.hairline` bottom `color.border.default`), `footer` (`color.surface.base` fill, links `color.text.on-base`, `[data-surface="base"]`), `breadcrumb` (ordered list, current page `aria-current="page"`).

**States (applies to nav items = Links, plus disclosure trigger):**
| State | Rule |
|---|---|
| default | `font.size.lg`, `color.text.primary` on muted (or `color.text.on-base` in footer) |
| hover | Underline + text → `color.text.secondary` (footer: opacity 0.8 floor, contrast stays ≥4.5:1) |
| focus-visible | Global contract; in footer, `[data-surface="base"]` auto-inverts ring — components **must not** hardcode ring color |
| active/`aria-current` | Current page: bold label (weight 700) + `aria-current="page"`; underline persistent. Selection **must not** be color-only — weight carries it too |
| disabled | A nav item to an unavailable destination: `aria-disabled="true"`, `color.text.inverse`, still focusable with visible ring |
| loading | Route change: keep nav interactive; show progress on the *content* region (`aria-busy`), not by disabling the whole nav |
| error | Failed route: content region shows `role="alert"` error with retry; nav remains operable (user can try another destination) |

**Keyboard / pointer / touch:**
- Tab order: skip link first → logo → nav items → utilities. Skip link **must** become visible on focus and move focus to `main`.
- Mobile disclosure: trigger announces `aria-expanded`; Escape closes panel and returns focus to trigger; Tab cycles inside panel only if modal, otherwise natural order (panel is non-modal — recommended); click-outside closes (pointer only).
- Touch: trigger hit area ≥44×44; panel items ≥44px tall; no hover-only submenus (tap toggles).
- No keyboard traps anywhere (WCAG 2.1.2).

**Responsive & edge cases:**
- < `breakpoint.md`: header nav collapses to trigger + panel; ≥ `breakpoint.md`: inline list, trigger hidden (`display: none`, so its focusables leave tab order).
- Long labels: nav items wrap to 2 lines max in panel; header inline items **should** shorten via content rules (§5) rather than truncate.
- Overflow: utility cluster **should** reduce to icon buttons (with `aria-label`) before horizontal scrolling; page-level horizontal scroll **must not** occur at 320px.
- Empty state: a nav with zero items renders nothing (footer with no links hides the group, doesn’t show an empty list box).
- Active-route sync: `aria-current` **must** update on client-side route change without full reload.

**Acceptance criteria:** AC-N1…AC-N5 (§4).

---

### 3.5 List (density: 3 — P2)

**Anatomy:** semantic `<ul>`/`<ol>` → `<li>` items → item content (text and/or Link/Button per specs).

**Variants:** `unordered` (default content lists), `ordered` (steps, rankings), `meta` (tag/date rows, `font.size.xs`–`sm`, `color.text.secondary`).

**States:**
| State | Rule |
|---|---|
| default | Marker color `color.text.secondary`; item gap `space.2`; nested lists indent `space.5` |
| hover | Only if items are interactive: item text → `color.text.secondary`, fill → `color.surface.strong` for row lists; static lists have no hover state (must not fake interactivity) |
| focus-visible | Focus on the item’s interactive element per global contract; non-interactive `<li>` is not focusable |
| active | Row lists: fill → `color.surface.raised` momentarily (`motion.duration.instant`) |
| disabled | Interactive item with `aria-disabled="true"`: `color.text.inverse`, keeps focusability |
| loading | Async list: skeleton rows (`color.surface.raised`, `motion.duration.step6`), region `aria-busy="true"`, row count matches expected to avoid CLS |
| error | `role="alert"` inline row with message + retry Button; list header remains |

**Keyboard / pointer / touch:** interactive items are Links/Buttons inside `<li>` — Tab order follows DOM; lists themselves add no custom key handling. Row-click lists (whole `<li>` clickable) **must not** be used unless the `<li>` contains a single link using the stretched-link pattern (same rule as cards).

**Responsive & edge cases:**
- Long content: item text wraps; **must not** clip; bullet/marker stays aligned (`list-style-position: outside` with adequate padding so focus rings aren’t clipped).
- Overflow: meta lists (tags) at `breakpoint.sm` wrap to multiple lines **should** rather than horizontal-scroll; if a chip row scrolls, it **must** be keyboard-scrollable (focusable region) with visible scrollbar.
- Empty state: list with 0 items → parent section renders empty-state message (see Card pattern); an empty `<ul>` in the a11y tree **must not** ship.
- 3 instances **must** share one List component’s spacing tokens — marker/gap drift between them is a defect.

**Acceptance criteria:** AC-LI1…AC-LI3 (§4).

---

### 3.6 Input (density: 2 — P0)

**Anatomy:** `<label>` (visible, never placeholder-only) → control (`<input>`) → optional hint → optional error message. Error/hint tied via `aria-describedby`; required state via `required`/`aria-required` + visible “*” with accessible text (“obrigatório”).

**Variants:** `text` (search, name), `email` (newsletter), `textarea` (comments), `search` (with icon button, `role="search"` landmark region).

**Sizes:** control padding `space.2` × `space.3`; radius `radius.sm`; label `font.size.lg` weight 700; input text `font.size.base` (16px — **must** stay 16px on mobile to prevent iOS zoom); hint/error `font.size.sm`.

**States:**
| State | Rule |
|---|---|
| default | fill `color.surface.muted`, border `border-width.hairline` `color.border.emphasis` (≥3:1), text `color.text.primary`, placeholder `color.text.inverse` (5.36:1 PASS — placeholders **must** still never substitute for labels) |
| hover | border → `color.border.strong` |
| focus-visible | Global ring + border → `color.text.primary`; no glow/box-shadow outside tokens |
| active (typing) | Caret `color.text.primary`; value text unchanged tokens |
| disabled | fill `color.surface.raised`, text `color.text.inverse`, `cursor: not-allowed`, native `disabled` (removes from Tab order — acceptable for inputs), announced as unavailable |
| loading | Async validation/search: `aria-busy="true"` on the field group, inline spinner or “A verificar…” text (`font.size.sm`), input stays editable **should**, submit Button enters its loading state |
| error | `aria-invalid="true"`, border → `border-width.emphasis` (2px) + error text `role="alert"` (or `aria-live="polite"`) below field in `color.text.primary` with error icon — monochrome system: error is carried by **text + icon + thicker border**, never by red alone; message states what’s wrong and how to fix |

**Keyboard / pointer / touch:**
- Tab reaches field; typing inputs; Enter submits the form (search field submits search); Escape clears a focused search field **should**.
- Autocomplete: `autocomplete` attributes **must** be set per field (email → `email`, name → `name`) — WCAG 1.3.5.
- Touch: 16px text prevents zoom-on-focus; hit area of the field ≥44px tall on `breakpoint.sm`.

**Responsive & edge cases:**
- Long content: single-line inputs scroll horizontally inside the field (page must not scroll); textarea grows to `max-height` (`space.8` × 6 **should**) then scrolls internally.
- Overflow: never placeholder-clip meaningful defaults — helper text lives outside the field.
- Empty state: required empty field on submit → focus moves to first invalid field **and** its error message is announced (focus management, §4 AC-I4).
- Both instances **must** come from the shared Input; per-form border/label restyling **must not** be introduced.

**Acceptance criteria:** AC-I1…I6 (§4).

---

## 4. Accessibility Requirements & Testable Acceptance Criteria

All criteria are pass/fail and executable against a build with keyboard, axe DevTools (or equivalent), and a contrast picker.

### 4.1 Global criteria

| ID | Requirement (must) | Test / pass condition | Fail if |
|---|---|---|---|
| AC-G1 | Focus visible on every interactive element | Tab through the full page: every link, button, input, menu trigger shows the 2px ring, never clipped | Any element focused with no visible ring, or ring <3:1 vs adjacent colors |
| AC-G2 | Contrast AA for text | axe `color-contrast` returns 0 violations; spot-check §2.2 matrix pairs with a contrast picker | Any text pair <4.5:1 (normal) or <3:1 (large/UI) |
| AC-G3 | No color-only meaning | Disable color (axe `color-contrast` off, greyscale check): errors, current-page, required fields still identifiable via text/icon/weight | Meaning lost in greyscale |
| AC-G4 | Keyboard operability | Complete all primary tasks (navigate, open menu, submit form, retry error) using only Tab/Shift+Tab/Enter/Space/Escape/arrow keys | Any task requires a pointer |
| AC-G5 | No keyboard trap | Tab cycles through and out of every overlay/menu; Escape closes overlays and restores focus to trigger | Focus stuck in a region |
| AC-G6 | Target size AA (2.5.8) | Measure icon-only buttons, nav triggers, close buttons: ≥24×24px or sufficient spacing | Smaller with no spacing exception |
| AC-G7 | Reflow (1.4.10) | At 320px CSS width and 400% zoom: no horizontal page scroll (except essential media), all content readable | Two-dimensional scrolling for text content |
| AC-G8 | Text spacing (1.4.12) | Apply user spacing overrides (line-height 1.5×, paragraph 2×, letter 0.12×, word 0.16×): no clipping/overlap | Text truncated or overlapping |
| AC-G9 | Reduced motion | OS `prefers-reduced-motion: reduce`: no non-essential animation, skeletons static, transitions 0ms | Animations continue |
| AC-G10 | Language & structure | `html[lang]` set; heading levels sequential without skips; landmarks (`header`/`nav`/`main`/`footer`) present; skip link works | Skipped headings, missing lang |
| AC-G11 | Status announcements | Loading, error, success states announce via `aria-live`/`role="alert"`/`aria-busy` | Visual-only status changes |
| AC-G12 | Token purity | Grep component styles: no raw hex, no raw px outside `tokens.css`, no font sizes outside scale | Any raw value in component CSS |

### 4.2 Component criteria

| ID | Requirement (must) | Test / pass condition |
|---|---|---|
| AC-L1 | Inline links distinguishable without color | Every inline link has underline at rest **or** is distinguishable by context+weight; greyscale check passes |
| AC-L2 | External links announce context | External/new-tab links have accessible name including “abre em nova janela/tab” (or avoid `target="_blank"` entirely) |
| AC-L3 | Disabled links operable pattern | Disabled link has `aria-disabled="true"`, remains focusable, click does not navigate |
| AC-L4 | 77 link instances from one component | Source audit: page `<a>` styling all resolve to shared Link classes/tokens |
| AC-L5 | Link error state announced | Simulated failed navigation renders `role="alert"` message adjacent to link |
| AC-B1 | Buttons accessible name | Every button has visible label or `aria-label`; icon-only buttons pass axe `button-name` |
| AC-B2 | Loading button stable width | Toggle loading: button width unchanged (±0px), `aria-busy` present, double activation ignored |
| AC-B3 | Disabled button semantics | `aria-disabled` or `disabled` set; onClick does not fire (pointer + Enter + Space tested) |
| AC-B4 | Button focus ring vs fill | Ring ≥3:1 against button fill *and* page background on all variants |
| AC-B5 | Button error announced | Failed action shows adjacent `role="alert"` with retry path; focus not lost |
| AC-B6 | 73 button instances from one component | Source audit as AC-L4 |
| AC-C1 | No nested interactives in cards | axe `nested-interactive` = 0; Tab reaches exactly one primary target per card |
| AC-C2 | Card skeleton no CLS | Loading→loaded: cumulative layout shift <0.1 (measure) |
| AC-C3 | Card empty state present | Zero-result scenario renders message + optional action, not bare heading |
| AC-C4 | Card title accessible when clamped | Clamped title exposes full text to screen readers (accessible name check) |
| AC-N1 | Skip link works | First Tab reveals skip link; Enter moves focus to `main` |
| AC-N2 | Mobile menu semantics | Trigger has `aria-expanded` + `aria-controls`; Escape closes and restores focus; panel items reachable by Tab |
| AC-N3 | Current page announced | Active route has `aria-current="page"` **and** non-color cue (weight 700) |
| AC-N4 | Nav contrast on dark footer | Footer links ≥4.5:1 (white on black = 21:1) and focus ring visible (inverted via `[data-surface="base"]`) |
| AC-N5 | Nav at 320px | No horizontal scroll; trigger reachable; all targets ≥44px |
| AC-LI1 | List semantics | Content lists use `ul`/`ol` + `li`; custom div-bullets = fail |
| AC-LI2 | List loading/error announced | Skeleton `aria-busy`; error row `role="alert"` with retry |
| AC-LI3 | Empty list handling | 0 items → section empty state rendered; empty `ul` not exposed alone |
| AC-I1 | Labels bound & visible | Every input has visible `<label for>`; placeholder-as-label = fail (axe `label`) |
| AC-I2 | Error announced & described | `aria-invalid="true"` + error text in `aria-describedby` + `role="alert"`/live region; error includes fix instruction |
| AC-I3 | Focus moves to first error | Submit invalid form: focus lands on first invalid field, error announced once |
| AC-I4 | Autocomplete | Email/name fields have correct `autocomplete` (axe `autocomplete-valid`) |
| AC-I5 | Mobile input size | Input font-size computes to 16px at ≤768px (no iOS focus zoom) |
| AC-I6 | Loading & disabled states | Async check sets `aria-busy`; disabled field uses native `disabled` and is announced unavailable |

---

## 5. Content and Tone Standards

**Tone:** concise, confident, implementation-focused. The UI copy follows the same discipline as this document.

**Rules:**
- Labels **must** be specific and descriptive; vague labels (“Clique aqui”, “Saiba mais” alone, “Botão”, “OK” as primary action) **must not** ship.
- Action labels **must** name the outcome (“Subscrever newsletter”, not “Enviar”).
- Error messages **must** say what failed and what to do next; errors **must not** blame the user.
- Sentence case for headings and buttons (no ALL-CAPS except the eyebrow variant, `font.size.xs`).
- Dates: `DD Mon YYYY` format in `font.size.xs`, `color.text.secondary`.
- One language per interface state; mixed pt/en labels **must not** appear (brand terms like “ELEVN” excepted).

**Examples:**

| Context | ✅ Do | ❌ Don’t |
|---|---|---|
| Primary CTA | “Ler artigo” | “Clique aqui” |
| Newsletter submit | “Subscrever” | “OK” |
| Empty article list | “Ainda não há artigos nesta categoria.” + link “Ver todos os artigos” | “Sem dados” |
| Network error | “Não foi possível carregar. Verifica a ligação e tenta novamente.” + button “Tentar novamente” | “Erro 500” |
| Loading | “A carregar artigos…” | Blank screen / bare spinner |
| Disabled action | “Publicar (disponível após rever)” | Grey button, no explanation |
| Search placeholder | “Pesquisar artigos” (hint) + real label “Pesquisar” | Placeholder as only label |
| External link | “Guia de cuidados (abre em nova janela)” | “Aqui” with `target="_blank"` |

---

## 6. Anti-Patterns & Prohibited Implementations

**Prohibited (must not ship):**
1. Raw hex, raw px spacing, or off-scale font sizes in component styles (AC-G12).
2. `outline: none` without a `:focus-visible` replacement — hidden focus indicators are release blockers.
3. Low-contrast text: any pairing from §2.2 marked FORBIDDEN or below 4.5:1 normal / 3:1 large.
4. One-off spacing/typography exceptions (“just this page uses 10px gap / 15.5px label”).
5. Ambiguous labels: “Clique aqui”, “Saiba mais” without context, “Enviar” as sole submit label.
6. Shipping a component without all seven states defined (default, hover, focus-visible, active, disabled, loading, error).
7. Nested interactives (button inside link, card `<a>` wrapping another `<a>`).
8. Color-only state communication (error = red border only, current page = tint only, required = red asterisk only).
9. Hover-only information or actions on touch layouts; hover-dependent submenus without tap/keyboard equivalents.
10. Keyboard traps, skipped focusables (positive `tabindex` > 0), focus lost after overlay close.
11. Page-level bespoke Link/Button styling instead of the shared components (there are 150 instances at stake).
12. Animations ignoring `prefers-reduced-motion`; layout-thrashing animation loops.
13. Placeholders used as labels; error messages without `aria-describedby` binding.
14. Empty `<ul>`/`<div>` grids as “empty states”; blank loading screens with no `aria-busy`.

**Migration notes (for existing page inventory):**
- **Links (77):** audit for underline-at-rest on inline usage, `aria-disabled` on non-navigable items, external-link announcements; replace bespoke `<a>` styles with `Link` variants.
- **Buttons (73):** normalize to `md` default size, unify pill (`radius.lg`) for primary vs `radius.sm` for secondary by variant — not by page; add loading/error states to all async actions.
- **Cards (12):** verify single-focus-target pattern; add skeleton + empty states where lists are async.
- **Navigation (4):** verify skip link, `aria-current`, mobile Escape behavior, footer `[data-surface="base"]`.
- **Lists (3):** convert any div-based rows to semantic lists; unify `space.2` item gap.
- **Inputs (2):** bind labels, add `autocomplete`, wire error live regions, enforce 16px mobile font size.
- Migration order: tokens → primitives (Link, Button) → composed components (Card, Nav, List, Input) → page passes. Each pass re-runs §7 checklist.

**Edge-case register (applies across components):** 320px reflow · 400% zoom · long unbroken words (`overflow-wrap: anywhere` on text containers) · slow network (loading states) · failed requests (error states) · zero data (empty states) · screen reader-only announcements · reduced motion · high-contrast/forced-colors (`forced-colors: active` **should** rely on system colors for borders/rings) · print (**should** not print nav chrome).

---

## 7. QA Checklist

Release gate — every item must pass; any FAIL blocks merge.

**Tokens & foundations**
- [ ] No raw hex/px/off-scale font sizes in component CSS (AC-G12)
- [ ] Only weights 400/700 in use; all text at 1.6 line-height ratio
- [ ] All transitions use `motion.duration.*`; reduced-motion collapses them (AC-G9)

**Contrast & color**
- [ ] axe `color-contrast` = 0 violations (AC-G2)
- [ ] No FORBIDDEN pairings from §2.2 matrix (esp. dark text on `color.surface.base`)
- [ ] Greyscale check: all meaning survives without color (AC-G3)

**Keyboard & focus**
- [ ] Full keyboard pass of all primary tasks (AC-G4)
- [ ] Visible, unclipped 2px focus ring on every interactive element (AC-G1, AC-B4)
- [ ] No keyboard traps; Escape closes overlays and restores focus (AC-G5, AC-N2)
- [ ] Skip link works and targets `main` (AC-N1)

**Components (density-aware)**
- [ ] All 77 links and 73 buttons resolve to shared components (AC-L4, AC-B6)
- [ ] All seven states exist for every shipped component, with loading/error visually and semantically present
- [ ] Cards: single focus target, no nested interactives, skeleton without CLS (AC-C1, AC-C2)
- [ ] Navigation: `aria-current` with weight cue, mobile disclosure semantics, footer contrast (AC-N3, AC-N4)
- [ ] Lists: semantic markup, empty-state handling (AC-LI1, AC-LI3)
- [ ] Inputs: bound labels, error announcement, focus-to-first-error, autocomplete, 16px mobile (AC-I1…I5)

**Responsive & touch**
- [ ] 320px / 400% zoom reflow without horizontal scroll (AC-G7)
- [ ] Targets ≥24×24px, primary actions ≥44×44px (AC-G6)
- [ ] No hover-only affordances in touch layouts; tap feedback immediate

**Content**
- [ ] No ambiguous labels; errors state cause + remedy (§5)
- [ ] Sentence case headings/buttons; one language per state

**Structure & announcements**
- [ ] Landmarks, sequential headings, `html[lang]` (AC-G10)
- [ ] Loading/error/status announced via live regions (AC-G11)
- [ ] Text-spacing overrides survive without clipping (AC-G8)

---

*End of guidance. Update `tokens.css` and this document in the same change whenever a token evolves — they are one system.*
