---
name: Jibble Web App (Draft)
description: Product-wide design system for the logged-in Jibble web app. Starts from the Figma UI Concept and grows in code as screens need it.
colors:
  primary: "#FC6300"
  primary-350: "#FDA66D"
  primary-100: "#FEE8D9"
  primary-50: "#FFF4EC"
  primary-25: "#FFF9F6"
  ink: "#070717"
  ink-825: "#161628"
  ink-750: "#2C2C39"
  ink-650: "#4B4B53"
  ink-muted: "#707074"
  ink-subtle: "#949495"
  ink-hover: "#1D1D2E"
  surface: "#FFFFFF"
  surface-100: "#FAFAFA"
  surface-150: "#F7F7F6"
  surface-200: "#F2F2F1"
  surface-250: "#EDEDEB"
  border: "#F2F2F1"
  border-control: "#E5E5E2"
  border-450: "#CBCBC7"
  hover-key: "#B0B0B0"
  hover-support: "#C9C9C6"
  disabled: "#E5E5E5"
  status-green: "#16A713"
  status-green-tint: "#EBF7EB"
  status-red: "#E50041"
  status-red-tint: "#FDEEF2"
  status-yellow: "#FDA300"
  status-yellow-tint: "#FFF8EB"
  ap-violet: "#C102D2"
  ap-pink: "#CD2978"
  ap-red: "#CE3726"
  ap-orange: "#B55306"
  ap-green: "#068203"
  ap-turquoise: "#077E67"
  ap-blue: "#266DD0"
  ap-purple: "#9143EA"
  ap-cyan: "#0A7894"
  ultimate: "#A2218A"
  ultimate-100: "#FFEFFF"
  ultimate-200: "#FFD8FE"
typography:
  headline-1:
    fontFamily: "PolySans Neutral"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: "38px"
    letterSpacing: "-0.01em"
  numbers-1:
    fontFamily: "PolySans Neutral"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: "28px"
    letterSpacing: "-0.01em"
  numbers-2:
    fontFamily: "PolySans Neutral"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "16px"
    letterSpacing: "-0.01em"
  title-1:
    fontFamily: "PolySans Neutral"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "-0.01em"
  title-2:
    fontFamily: "PolySans Neutral"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "-0.01em"
  title-3:
    fontFamily: "PolySans Median"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: "16px"
    letterSpacing: "0em"
  body-1:
    fontFamily: "PolySans Neutral"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "-0.01em"
  body-1-slim:
    fontFamily: "PolySans Slim"
    fontSize: "15px"
    fontWeight: 300
    lineHeight: "20px"
    letterSpacing: "-0.01em"
  body-2:
    fontFamily: "PolySans Neutral"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "16px"
    letterSpacing: "0em"
  body-2-slim:
    fontFamily: "PolySans Slim"
    fontSize: "13px"
    fontWeight: 300
    lineHeight: "16px"
    letterSpacing: "0.01em"
  label-1:
    fontFamily: "PolySans Neutral"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "-0.01em"
  label-1-slim:
    fontFamily: "PolySans Slim"
    fontSize: "15px"
    fontWeight: 300
    lineHeight: "20px"
    letterSpacing: "-0.01em"
  label-2:
    fontFamily: "PolySans Neutral"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "13px"
    letterSpacing: "-0.01em"
  label-2-slim:
    fontFamily: "PolySans Slim"
    fontSize: "13px"
    fontWeight: 300
    lineHeight: "13px"
    letterSpacing: "-0.01em"
  label-3-slim:
    fontFamily: "PolySans Slim"
    fontSize: "13px"
    fontWeight: 300
    lineHeight: "16px"
    letterSpacing: "0em"
  button-1:
    fontFamily: "PolySans Neutral"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "-0.01em"
rounded:
  base: "4px"
spacing:
  sm: "8px"
---

<!-- DRAFT for review (2026-11-16). Product-wide design system for the Jibble web app. Screen-specific material lives in .impeccable/surfaces/. Figma was only read; no component has been implemented yet. -->

# Design System: Jibble Web App (Draft)

## How to read this draft

This file holds what is **reusable across the whole product**: foundations, components, interaction states and rules. Screen layouts, scenarios and screen-level UX questions live in the surface briefs (`.impeccable/surfaces/`). The workflow and the document map are in PRODUCT.md, Design Workflow.

Every statement carries one of three tags.

| Tag | Meaning |
|---|---|
| ✅ **Confirmed** | Read directly from PRODUCT.md or the Figma concept (variables, text styles, layers, screenshots), or decided by you. Safe to build on. |
| 🧪 **Hypothesis** | My inference or a proposal. Plausible, but not yet validated with you or with users. |
| ❓ **Missing** | Context I could not find. Needs input before it can be decided. |

**Where values come from.** The Figma UI Concept (`IxEzpqNPY2D655pIJ8N1qc`) is the initial reference. The tokens in the frontmatter are the variables and text styles that the first candidate surfaces actually use. They are a starting set, not a complete or closed list. ✅ When a component is implemented in code and approved, its code becomes the maintained implementation and this file is updated to match the code. ✅ (PRODUCT.md, Design Workflow)

**Component status.** Every component carries one of three statuses:

| Status | Meaning |
|---|---|
| **Reference** | Exists only in the Figma concept. |
| **In code** | Implemented in HTML/CSS and under review in the browser. |
| **Approved in code** | Its code is the maintained implementation, with decision notes alongside it. |

✅ Updated 2026-12-06: the components in `shared/` (`shell.css`, `components.css`, the shared scripts) are **In code**, used by Dashboard, Timesheets and Time off, and shown with their states at `/system/`. A component whose section here carries ✅ decision notes is **Approved in code**; its code is the source of truth and this file follows it. Components that exist only in Figma stay **Reference**. A component missing from Figma can go straight to **In code**.

**How the system grows.** New tokens, components and states are added when a screen needs them, never by migrating the Figma library upfront. ✅ The initial migration decisions for the first candidate surfaces (Dashboard, Timesheets) are recorded in SECTION-C-PROPOSALS.md. That file is a historical record, not a whitelist. ✅

**Placeholder data.** The concept's sample names, organization and hours are illustrative only and are never carried into the system as facts. Real Jibble terminology is kept. ✅

## Overview

**Visual direction: decided.** ✅ Develop and extend the existing Figma concept. Preserve its visual language, and use it consistently whenever additional components or states are needed. (PRODUCT.md, Decision 1.) No separate Creative North Star or new visual identity is being chosen; the concept is the direction.

**How to extend it.** 🧪 When a screen needs a component or state the concept lacks, derive it from what the concept already defines before inventing anything: its colors, type styles, radius, borders, spacing values, shadow and state vocabulary. Record anything genuinely new as a gap, with the reason, so it can be reviewed.

What the existing concept says about its own visual language ✅:

- A light, airy workspace: white and warm-grey surfaces, one near-black ink, one orange accent from the Jibble mark. Dense data (tables, charts, timelines) sits in generous white space.
- Dark panels are rare. The only one seen is a single widget in Deep Ink.
- Promotional and gamified moments (plan upsell banner, leaderboard, mobile-app promo) use their own palette and illustration, separate from task UI.

Two audiences share the product: the owner or manager who reviews and approves, and staff who clock in. ✅ (PRODUCT.md)

**Key Characteristics:**
- ✅ One typeface family (PolySans) in three widths (Neutral, Slim, Median).
- ✅ Neutral surfaces, orange used sparingly, status shown with green / red / yellow plus tints.
- ✅ Real task states shown in-line (ongoing, Rest day, Vacation Leave, Deleted), in line with the PRODUCT.md principle "show real task states, not decoration".
- 🧪 Task UI and promotional UI should stay visually distinct wherever they share a screen.

## Colors

The palette is neutral-led with one orange accent and a functional status set. ✅

### Primary
- **Jibble Orange** (#FC6300): ✅ brand accent. Seen on the onboarding progress card, active sort controls, the Jibble mark, and the current page number. Tints: 350 `#FDA66D`, 100 `#FEE8D9`, 25 `#FFF9F6`.
- 🧪 By my calculation orange on white is about 3:1, below the 4.5:1 normally needed for small text. Treat orange as a fill or large-element color until contrast is verified. ❓ Not yet verified in a tool.

### Neutral
- **Deep Ink** (#070717): ✅ primary text, filled dark buttons, the rare dark panel.
- **Ink steps** (#161628, #2C2C39, #4B4B53, #707074, #949495): ✅ text hierarchy, from strong to muted and subtle.
- **Ink hover** (#1D1D2E): ✅ the Figma variable "Key Hovered 900"; icon color on hovered ghost buttons. Pressed uses "Key Pressed 900", which has the same value as Ink 750.
- **Surfaces** (#FFFFFF, #FAFAFA, #F7F7F6, #F2F2F1, #EDEDEB): ✅ page, card, hover, track and tab-background steps. Support 250 (`#EDEDEB`) is a fill step; the light border `--border` is `#F2F2F1` (same value as `--surface-200`) and controls use `--border-control` (`#E5E5E2`).
- **Two border grays** (✅ approved by user in chat 2026-12-11, project-wide): `--border` (`#F2F2F1`, light; lightened from `#E5E5E2` by user decision 2026-12-11) is for non-functional lines: dividers, table and card outlines, menus, popovers, the top bar, read-only fields. `--border-control` (`#E5E5E2`, darker; the controls' original border, kept by user decision 2026-12-11) is the rest border of functional controls: buttons, inputs, selects, dropdown triggers, search fields, pagination, chips, add buttons. Control state ladder: rest `--border-control`, hover `--hover-support` (`#C9C9C6`), pressed `--pressed-support` (`#BEBEBB`), focus or open `--primary-100`. Disabled outlined controls keep `--surface-200`. New controls use `--border-control`; new containers use `--border`.
- **Borders and states** (#CBCBC7 border; #B0B0B0 and #DADAD8 hover; #E5E5E5 disabled): ✅ named as interaction variables in Figma. #CBCBC7 also marks breaks in time visualizations.

### Status
- **Green** (#16A713, tint #EBF7EB): ✅ Clock in, ongoing, Approved.
- **Red** (#E50041, tint #FDEEF2): ✅ Deleted, Meetings chip, errors.
- **Yellow** (#FDA300, tint #FFF8EB): ✅ Break. 🧪 Probably also "Pending", but not confirmed.

### Activities & Projects palette
Eight user-assignable colors (violet `#C102D2`, pink `#CD2978`, red `#CE3726`, orange `#B55306`, green `#068203`, turquoise `#077E67`, blue `#266DD0`, purple `#9143EA`), each tuned in OKLCH to the same 5.0:1 contrast on white, with 75 and 25 tints. ✅ A ninth hue, `--ap-cyan` `#0A7894` (5.09:1 on white), is reserved for the Parental Leave time-off policy (`shared/time-off-store.js`); it is not in the user-assignable set (approved by user in chat, 2026-12-17). ✅ They color anything tied to a user's activity or project: chips, breakdown bars, timeline segments. ✅ They also color organisation initials avatars, assigned by a hash of the initials (see Decisions recorded); member avatars are photos. They are bound as variables in Figma. ❓ Whether to carry the full set is undecided.

### Ultimate plan
Magenta set (`#A2218A`, tints `#FFEFFF`, `#FFD8FE`). ✅ Used only for plan upsell. 🧪 A promotional-only palette, never used in task UI.

### Named Rules
**The Quiet Accent Rule.** 🧪 Orange stays rare on any screen. Status and activity colors carry meaning; orange carries brand.

**The Status Is Never Color Alone Rule.** 🧪 Status always pairs color with a text label, as the concept already does ("ongoing", "Rest day", "Deleted"). ✅ Approved exception (user decision 2026-12-10): the weekly timesheet grid's `.live-dot` (green ongoing, yellow on break) shows no visible label; the state is in the cell's `aria-label` and the dot's `data-tip` tooltip. Do not reuse color-only status elsewhere.

**The Bound Value Rule.** 🧪 Colors come from tokens, never typed in. The concept breaks this in places, for example a hard-coded current-page orange and an unbound hover fill (`#F8F0E8`, now dropped). Code binds them.

❓ **Missing:** dark mode (none in the concept), a contrast audit, and whether the concept's tokens match the production Jibble app.

## Typography

**Family:** ✅ PolySans (Neutral, Slim, Median).

❓ **Missing:** webfont files, licensing for the HTML/CSS prototype build, and an approved fallback stack. Until resolved, browser designs render in a fallback and look different from the Figma.

❓ **CSS family names are not verified.** In Figma the family is `PolySans` and Neutral, Slim and Median are *style* names. The frontmatter writes them as `"PolySans Neutral"`, `"PolySans Slim"` and `"PolySans Median"`. Whether the real webfont exposes them as separate families or as weights of one family can't be confirmed until the font files exist (PolySans isn't installed in the inspected Figma session). The weights below (400, 300, 600) are read from Figma. The family string is a placeholder.

✅ **Letter spacing.** The Figma text styles store it in percent: `-1%` on almost every style, `0%` on Title/T3 and Label/L3 Slim. In CSS that is `-0.01em` and `0em`, as written in the frontmatter.

✅ **Body/P2 tracking** (user decision 2026-12-16, "applies to this style in general"): Body/P2 13/16 at regular weight has 0 letter-spacing project-wide, via `--tracking-body-2: 0` (`shared/tokens.css`). Every `font-size: var(--text-xs)` rule that is not light, medium or semibold sets `letter-spacing: var(--tracking-body-2)` (`shared/shell.css`, `shared/components.css`, page CSS). Slim 13px light keeps `--tracking-wide` (+1%). This supersedes the `-1%` default for that style.

✅ **Not carried into the system:**
- ad-hoc tracking overrides (`+1%`, `-2%`);
- a 7px file-type badge;
- the Tobias display face on the plan banner;
- Headlines/H1 Slim (28/38, 300), used once, on one word of the Dashboard greeting;
- unused or test styles (Headlines/H2 Neutral, "Special style", "f", "Link", Presentation/*).

Any of these can be added later if a screen needs it.

✅ **Token coverage.** Every style listed under Hierarchy below has a frontmatter definition, including the three Slim styles `body-2-slim`, `label-1-slim` and `label-2-slim`. Each was checked against its Figma text style, and its weight against a text layer using it.

| Token | Figma style | Size / line | Tracking | Weight | Where it is used (checked) |
|---|---|---|---|---|---|
| `body-2-slim` | Body/P2 Slim | 13 / 16 (Figma 12 / 16) | +1% | 300 | secondary text on all three concept surfaces. Tracking raised from Figma -1% to +1% (user decision 2026-12-10); in code `.text-body-2-slim` (`shared/shell.css`, `--tracking-wide`), first used by the dashboard Who's in/out member subtitle |
| `label-1-slim` | Label/L1 Slim | 15 / 20 (Figma 14 / 18) | -1% | 300 | label/value rows in the summary card; very widely used elsewhere |
| `label-2-slim` | Label/L2 Slim | 13 / 13 (Figma 12 / 12) | -1% | 300 | small labels in the summary card |

✅ **Minimum font size: 13px.** No text in the product goes below 13px: labels, chips, badges, chart axes, ruler ticks and third-party UI overrides included. A smaller size is used only when the user explicitly asks for it on a specific element. Figma values under 13px (for example 10px, 11px or 12px) are raised to 13px in code. (User decision, 2026-11-26; floor raised from 12px to 13px, user decision 2026-12-16.)

✅ **Type scale raised from Figma** (user decision 2026-12-16, project-wide): all 12px text is 13px and all 14px text is 15px in code. The code intentionally differs from the Figma 12/14 reference; sizes written as "Figma 12" or "Figma 14" in this file are the original values. Line heights: 13px text keeps 16 (Label 2: 13), 15px text uses 20.

✅ **Type scale tokens in code** (`shared/tokens.css`, 2026-12-04, used by all screens): `--text-xs` 13/16, `--text-sm` 15/20 (`--leading-sm` and `--leading-sm-loose` both 20; the body default is `--text-sm`), `--text-md` 16/20, `--text-lg` 20/32, `--text-xl` 24/28, `--text-2xl` 28/32, `--text-3xl` 48/48, `--text-4xl` 64/64 (display: the dashboard clock timer only); weights `--weight-light` 300, `--weight-regular` 400, `--weight-medium` 500. The 13px floor holds. The frontmatter text styles now carry the raised code sizes (13 and 15); the Figma values are 12 and 14.

❓ Line height 13 on 13px text (Label 2; Figma 12 on 12px) leaves no leading. It is the Figma value and is recorded as is, but wrapping or multi-line use needs checking in code.

### Hierarchy ✅
- **Headline 1** (400, 28/38): page-level greeting or heading.
- **Numbers 1** (400, 28/28): large stat figures.
- **Numbers 2** (400, 16/16): secondary figures.
- **Title 1 / 2** (400, 16/20 and 15/20): card and section titles.
- **Title 3** (Median 600, 13/16; in code `--weight-medium` 500, the only medium weight): small emphasized titles.
- **Body 1** (400, 15/20; `body-1-slim` 300): table and list text.
- **Body 2** (400, 13/16; `body-2-slim` 300): secondary text.
- **Label 1 / 2** (400, 15/20 and 13/13; `label-1-slim` and `label-2-slim` 300): controls, chips, table headers, label/value rows.
- **Label 3 Slim** (`label-3-slim`, 300, 13/16, tracking 0): smallest annotation, such as time-axis labels. Raised from the Figma 10px by the 13px minimum.
- **Button 1** (400, 15/20): all buttons.

✅ Slim is not a rare, low-emphasis style. Across the three concept surfaces it appears on 192 text layers at 14px in Figma, 15px in code (against 149 in Neutral) and on 53 at 12px in Figma, 13px in code (against 143 in Neutral).

❓ The rule for choosing Slim over Neutral isn't written down in the concept, so no role split is recorded. 🧪 Whether Slim at 10-12px passes legibility checks is unverified.

## Layout

✅ Desktop web, supported from **1040 to 1920 CSS pixels** (PRODUCT.md, Decision 4). Figma draws every web frame at **1440**, so 1440 is the reference width and other widths are derived from it. Behavior below 1040 is outside this first phase. Mobile is a separate, later phase.

### App shell (every logged-in screen) ✅
**Decided:** the sidebar and top bar stay as designed in Figma: appearance, structure and navigation arrangement. Only their layout adapts, and only as needed for the supported widths. (PRODUCT.md, Decision 2.) Measured from layers; content padding from screenshots.

- **Left sidebar, 232px wide:**
  - logo and collapse control;
  - onboarding progress card;
  - main navigation (Dashboard, Timesheets, Live locations, Time off, Overtime bank, Reports);
  - a collapsible **Settings** group (People, Time tracking, Schedule & Calendar, Shifts, Time off, Locations, Activities & Projects, Integrations);
  - a mobile-app promo at the bottom.
- **Top bar, 60px tall, 24px side padding, 24px gap between its two groups:**
  - left group: page tabs (on a detail view, a back button then tabs); ✅ a page with no tabs shows a plain-text title instead (`.topbar__title`, e.g. Dashboard) at 16px (`--text-md` / `--leading-md`, user decision 2026-12-08); tabs keep their own size;
  - right group, 542px: the time clock (last-clock-out text, then the activity/project clock control, then a play/stop button), a Members Board button, and the profile menu, with 16px gaps. ✅ Dashboard top bar clock follows the widget (user decisions 2026-12-10, 2026-12-11): while the "Your time clock" widget is in view, `#topbarRight[data-no-clock]` hides "Last out", the clock control, Resume, Clock in and the running timer with its actions (`shared/shell.css`), leaving only Members Board. Once the widget has scrolled up under the top bar (or is turned off in Configure), `dashboard/dashboard.js` (IntersectionObserver, root margin `--topbar-h`) removes the attribute and the clock appears; scrolling back to the widget hides it again. Each toggle runs as a view transition, one at a time, with an 8px hysteresis band so it does not blink at the threshold; the clock fades in or out and Members Board slides. Other pages always show the top bar clock. ✅ The clock is one shared script, `shared/top-clock.js`, on every page including Timesheets (the local Timesheets clock is removed): after a commit it dispatches `jb:clock-change`; a page that writes entries to the session dispatches `jb:clock-reload` and the clock re-reads them. ✅ Every top bar button is 36px tall (user decision 2026-12-08): the Resume pill (`.timer-btn--resume.timer-btn--36`) and all round buttons (`.topbar .round-btn`, 36px with a 16px icon), including the running-clock switch, break and stop buttons. ✅ Resume (top bar pill and the dashboard time clock widget) clocks in at once with the last clock in's activity, project and location; it opens no side panel (user decision 2026-12-08). Clock in still opens the panel. ✅ Clocked in (2026-12-11, user request): display-only activity and project chips (`.clockrun__now`, `#runNow`, same `.chip--activity`/`.chip--project` look) sit after the running timer, before the actions (timer · chips · buttons, 16px between groups). Hidden on a break, when neither is set, and below 1152px (`renderRunNow()` and `clockChips()` in `shared/clock-panel.js`). ✅ On a break the top bar's Switch button (`#runSwitch`) becomes the Resume pill (`.timer-btn--resume.timer-btn--36`), which clocks in at once with no panel (user decision 2026-12-11). The top bar timer follows the same stretch rule as the dashboard widget. ✅ Clock state swap, morph (user decision 2026-12-08): page scripts run every clock commit through `window.jbClockSwap(fn)` (`shared/topbar.js`), which wraps it in `document.startViewTransition` (a plain call without support or under reduced motion). Each top bar clock control has its own `view-transition-name` in `shared/shell.css` (`tc-last`, `tc-ctl`, `tc-time`, `tc-switch`, `tc-break`, `tc-stop`, `tc-resume`, `tc-btn`, `tc-board`). The controls morph: the ones that appear fly out of the top bar button last pressed (kept through a clock-panel confirm, 30s at most; otherwise the centre of the controls they replace) to their places, growing from 30% scale and fading in (420ms, `--ease-emphasized`, 40ms stagger); the ones that leave shrink into the centre of the new controls while fading out (260ms, `--ease-in`). So Resume spreads into the timer and three buttons, and Clock out folds them back into Resume and Clock in. Controls present in both states (Members Board, the timer and buttons between in and break) just move or cross-fade. The dashboard widget action row (`tc-actions`) slides: old buttons 16px right and out, new ones in from the right. The page root is never snapshotted (`:root { view-transition-name: none }` in `shared/shell.css`): only the named controls animate and the rest of the page stays live, so scrolling during a transition leaves no frozen ghost of the sidebar or top bar.
- **Content area:** about 24px side padding.
- **Page background:** ✅ `body` and `.app` use white (`--surface`); the sidebar uses `--surface-200` (`#F2F2F1`, `shared/tokens.css`). User decision 2026-12-08: gray sidebar, white main area; the sidebar has no right border; nav items (`.nav__item`) are at least 38px tall (36px before, +2px by user decision 2026-12-08); the current nav item (`.nav__item.is-current`) is a white tab that runs to the sidebar's right edge into the main area (square right side, 8px inverted corners above and below); other nav items stop 2px (`--space-0-5`, the gap between items) short of the sidebar edge with all corners rounded, so a hover fill (50% white: `color-mix(in srgb, var(--surface) 50%, transparent)`, also on the profile button; the current item has no hover and a default cursor; user decision 2026-12-08) next to the current tab keeps the same gap above and to the right. Sidebar icons come from Figma (UI Concept, `sidebar / main`, 2026-12-09), redrawn as strokes on its 16px grid (`viewBox="0 0 16 16"`, `stroke-width="1.2"`) and shown at 18px (`.nav__item .i`, user decision 2026-12-11, after briefly trying 16px; earlier 20px, after trying 24px and 22px on 2026-12-09), so lines render at about 1.35px; the collapsed rail centres them with 15px side padding (`ds-allow`): `#i-nav-*` in `shared/icons.js` (dashboard, clock, live-location, timeoff, reports, people, timetrack, calendar, shift, map, activities, integrations). The current item uses the filled twin `#i-nav-<name>-fill` in `--ink` (cut-outs drawn in `--surface`); a new sidebar icon needs its -fill variant. Items with no Figma icon yet (Invoices, Productivity, Jibble AI, Organization, Get the app) keep the older `#i-<name>` / `#i-<name>-fill` pair. Inactive nav icons use `--ink-750`. The white tab is drawn by one `.nav__pill` (`shared/nav-pill.js`, loaded after each page script): after a sidebar navigation it glides from the previous page's item to the current one with `--ease-spring` over `--dur-page` as a straight vertical move with a light vertical stretch (pill and the arriving icon swell to at most 106% height at 35% of 80% of `--dur-page`, `--ease-standard`; width and left edge never change); the glide starts on the click itself, on the old page, in step with the content fade-out of the SPA swap (`shared/spa-router.js`); the click stores the source item and start time (`sessionStorage` `nav-pill-from`) and the next page continues the same glide from that moment (WAAPI `currentTime`), so the swap never restarts or delays it; the clicked item's hover background fades out under the arriving pill over the same curve instead of dropping at once; during the glide only the filled icon layer fades, over an outline that stays fully opaque (new item: fill fades in; previous item: fill fades out), so the icon never dips to half-transparent; the fill fade uses the pill's own `--ease-spring` over `--dur-page`, the label colour fade `--ease-standard` over 70% of it and the labels fade between `--ink-750` and `--ink`; skipped under reduced motion; without JS the current item paints the tab itself. ✅ `shared/nav-pill.js` API (approved by user in chat 2026-12-08): `window.jbNavPill.mount(nav)` returns `{ current(), glideFrom(src, {afterPaint}), select(item) }`; `select(item)` makes an item current (swaps `is-current`, `aria-current` and the `#i-<name>` / `#i-<name>-fill` icon) and glides to it. App pages auto-mount `.sidebar .nav:not([data-nav-demo])` and keep the cross-page glide through sessionStorage `nav-pill-from`. ✅ Sidebar built on tokens (2026-12-08, no visual or behavior change, `shared/shell.css`): `.nav`, `.nav__sub` and `.sidebar__foot` are `.l-stack` with `--gap: var(--space-0-5)`; the current item and items mid-glide use `--z-raised`; `shared/nav-pill.js` reads `--dur-page`, `--ease-spring`, `--ease-emphasized` (fallback where `linear()` is unsupported) and `--ease-standard` (icon and label cross-fade) from CSS, with no hardcoded easing or duration. The collapsed collapse button's `right: 18px` stays raw (no token; `ds-allow` comment). ✅ User-approved 2026-12-08: the white page background (`body` moved from `--surface-150` to `--surface`) and the `--dur-page` (kept rather than reusing `--dur-chart`) and `--ease-spring` tokens. Shown as the "App sidebar" example under Components > Navigation at `/system/#/components` (`system/system.js`), a live sidebar: items glide on click through `select`, and the collapse button works. A spec may define an optional `mount(sec)` hook, called after each section render, to wire live demos; `system/index.html` loads `../shared/nav-pill.js` before `system.js`.

**Flat layout is the default.** ✅ Approved by user in chat 2026-12-14. Every app page (Dashboard, Live, Overtime, Time off, Timesheets) sets `<html data-layout="flat">` statically; there is no `?layout=` toggle and no sessionStorage switch (removed from `shared/spa-router.js`). Its rules stay scoped to `:root[data-layout="flat"]` as overrides: `shared/layout-flat.css` and a "Flat layout" section at the end of each page stylesheet. Timesheets always renders the `.elist--list` entries list; the 8-column table branch is removed. The old card layout is frozen in `archive/default-layout/` (not built or published, see `archive/README.md`) and is not a supported variant.

**Sidebar across widths.** The sidebar stays at 232px across the whole supported range. The concept has a collapse control but draws no collapsed state: the sidebar component has only Default and Hover variants, both 232px. ❓ How collapsing behaves in the live app is not yet verified (PRODUCT.md, Functional Fidelity). If the live app collapses, that behavior is reproduced and its look is designed from the concept's language, as a recorded gap. 🧪 It is not used to buy width automatically.

**Sidebar on short screens.** ✅ When the menu is taller than the viewport, only the menu scrolls: `.sidebar__head` (logo) is sticky at the top and `.sidebar__foot` (Get the app, account) sticky at the bottom, both `flex: none` on the `--surface-200` rail colour so items pass under them. The sidebar shows no scrollbar (`scrollbar-width: none`); it still scrolls by wheel, touch and keyboard (user decision 2026-12-14; `shared/shell.css`).

### Responsive foundations (product-wide)

**Content width.** Let `C` be the width of the area right of the sidebar: viewport minus 232, and minus a classic vertical scrollbar (up to about 17px) when one is present. `C` is 808 at 1040, 1208 at 1440 and 1688 at 1920. ✅ arithmetic from the measured shell.

**Rules.** ✅ from the decision; the mechanics are 🧪 starting points to confirm in the browser.
1. **No accidental page overflow.** The page never scrolls horizontally at any width in the range. Where content is wider than its container, the overflow is contained in a deliberate scroll region (rule 6).
2. **Nothing is hidden to fit.** Every control, column, field, action and piece of information in the 1440 design stays reachable at every supported width. Allowed: fluid sizing, tighter spacing, wrapping, stacking, truncation with the full text available on hover, on focus and to assistive technology, and scrolling inside a container. Not allowed: dropping a column or control, or moving something where keyboard users can't reach it.
3. **Order of adaptation.** Apply the gentlest change that fits, and only when needed: (a) fluid sizing; (b) tighter spacing, down to documented floors; (c) wrap rows; (d) stack columns; (e) contain overflow in a scroll region with pinned key columns. Prefer an earlier step over a later one.
4. **Continuous, not stepped.** Layouts respond across every intermediate width, using fluid sizing and content-driven thresholds, not just at a few named breakpoints.
5. **Floors, not fixed widths.** Each component states a minimum size. Nothing has a fixed width larger than its container. Flex and grid children can shrink (`min-width: 0`), so ellipsis and wrapping work.
6. **Scroll regions are accessible.** A scroll region is keyboard-focusable, has a label and a visible focus style, and shows a cue that more content exists (a partly visible column or an edge shadow).
7. **Floating layers stay on screen.** Dropdowns, menus and tooltips (the organization and account menus are 272px wide) flip or clamp so they never extend past the viewport.
8. **Wider is not just stretched.** Extra width goes first to the flexible parts of a layout (table day columns, the main column of a detail view), not to empty margins. ❓ Whether content gets a maximum width at 1920 is checked at review.

**Top bar across widths.** ✅ measured at 1440. Width it needs, left group plus 24px gap plus right group (542px) plus 48px padding:
- list view with two tabs (214px): 828px;
- detail view with a back button and three tabs (380px): 994px.

At 1040 the available `C` is 808, or about 791 with a scrollbar, so both overflow without help: by roughly 20 to 37px for the list view and 186 to 203px for the detail view. 🧪 Starting ladder, applied only as far as the width requires:
1. side padding and group gap 24px to 16px (saves 24px);
2. tab inner padding 16px to 12px (saves 16px for two tabs, 24px for three);
3. the "Last out …" text leaves the bar (saves 165px). It stays available in the clock control's tooltip and accessible name, and nothing else in the shell changes.

The list view fits after steps 1 and 2. The detail view needs all three, with only about 10px to spare at 1040 and a scrollbar. ❓ Step 3 moves visible information into a tooltip. It is the one shell adaptation that does, and is up for review.

**Testing the range.** 🧪 Check at 1040, 1100, 1152, 1280, 1366, 1440, 1536, 1680 and 1920, plus a continuous sweep between them, with and without a classic scrollbar. At each width confirm there is no horizontal page scroll, no clipped control, and that every control is reachable.

How a given screen applies these rules (its columns, floors and stacking points) is in its surface brief. The Timesheets list and Time entries view are in `timesheets.md`.

### Spacing
✅ Only one spacing variable (`space-sm`, 8px) is bound in the concept. Common fixed values: 16px card padding, 40px between card sections, 24px content padding. ✅ A spacing scale now exists in code (`shared/tokens.css`, user-approved 2026-12-04), built from the values pages already use: `--space-0` 0, `-0-5` 2, `-1` 4, `-1-5` 6, `-2` 8, `-2-5` 10, `-3` 12, `-3-5` 14, `-4` 16, `-5` 20, `-6` 24, `-8` 32, `-10` 40, `-12` 48, `-14` 56 (px). All screens now use it for gap, padding and margin where a token equals the value. Layout primitives driven by `--gap` are in `shared/layout.css`: `.l-stack`, `.l-cluster`, `.l-grid`, `.l-sidebar`, `.l-split`, `.l-center`, `.l-page`, `.l-container`. Loaded by dashboard, timesheets and time off. ✅ Simple stacks and clusters use them (2026-12-06): Dashboard `.content`, `.clockwrap`; Timesheets `.accs`, `.info`; Time off `.scope-row`, `.half-row`, `.day-list`; shell: sidebar `.nav`, `.nav__sub`, `.sidebar__foot` (`shared/shell.css`, markup class plus `--gap` var). Named grids (`grid-template-areas`), sticky rails, two-value gaps and fixed column splits stay page CSS. ✅ Controls inside a toolbar group (`.bar__group`, `shared/components.css`) sit `--space-2` (8px) apart in both directions, matching the filter bar, drawer footers and clock actions (approved by user in chat 2026-12-11). Audit and next steps: `DESIGN-SYSTEM-PLAN.md`.

## Elevation & Depth

Mostly flat: tonal layering and hairline borders. ✅ The one defined shadow is **Dropdown shadow**: `0 0 3px #0000000D, 0 8px 24px #0000000A`, used on menus and popovers.

✅ Elevation tokens in code (`shared/tokens.css`, 2026-12-04, used by all screens): `--shadow-raised` (token kept, no longer used by tabs: the selected tab is flat white `--surface` with no shadow, matched to Figma, user-approved 2026-12-08; `.tabs` track is `--surface-150`, padding `--space-0-5`, radius `--radius-md`; `.tabs__tab` is inline-flex, 32px high, padding `--space-1-5` `--space-4`, radius `--radius-sm`, line-height `--leading-sm`; `shared/shell.css`). The selected tab is drawn by one `.seg__pill` (class name unchanged; `shared/seg-pill.js`, auto-mounts on every `.tabs`, adds `.has-pill`): it slides between tabs on `aria-selected` changes with `transform` and `width` over `--dur-slow` `--ease-emphasized`, re-places without animation on resize, and jumps under reduced motion; under `.has-pill` the selected tab's own background is transparent; without JS the selected tab paints the white itself (approved by user in chat 2026-12-08). ✅ Tabs (`.tabs` / `.tabs__tab`, `role="tablist"` / `"tab"`, `aria-selected`) are the only single-choice segmented pattern, for view switching (Dashboard scope, Who's in/out status and period, Timesheets and Time off scope, Live locations status) and form pickers alike (clock panel and Timesheets entry kind/type, Time off half/direction, Overtime unit, and the /system/ docs size and icon pickers). No `.seg` class exists any more (`.seg`, `.seg__opt`, `.seg__count`, `.seg--full`, `.seg--dark` were deleted; approved by user in chat 2026-12-18); there is no separate Segmented Control docs page. ✅ `.tabs--full` stretches a `.tabs` to equal columns (`shared/shell.css`). ✅ The count chip inside a tab is `.tabs__tab .count-badge` (pill radius, min-width 22px, white `--surface` fill on unselected tabs (user decision 2026-12-10; Figma shows `--surface-200`), `--ink-650` text, tabular numbers; Figma "tab Chip"); on the selected tab it becomes `--surface-200` with `--ink` text (user decision 2026-12-16; shared in `shared/shell.css` instead of per-screen copies in Time off and Overtime), or the chip is tinted by `data-tone="green"` (`--green-tint` / `--green-text`) or `data-tone="yellow"` (`--yellow-tint` / `--yellow-text`) (approved by user in chat 2026-12-10; `shared/shell.css`). `--shadow-pop` (popovers over content), `--shadow-panel` (drawers, side panels). Ink alphas `--ink-a4`, `-a8`, `-a12`, `-a25` and `--scrim` (= `--ink-a25`) replace literal `#0707xxxx` values. Z-index layers, low to high: `--z-raised` 1, `--z-dropdown-local` 5, `--z-menu` 10, `--z-topbar` 20, `--z-sidebar` 30, `--z-popover` 40, `--z-overlay` 60, `--z-scrim` 70, `--z-drawer` 80, `--z-toast` 90, `--z-tooltip` 95.

**The Flat-By-Default Rule.** 🧪 Surfaces are flat at rest; shadow appears only on floating layers.

## Shapes

- ✅ One radius variable: `generic-border-radius` = 4px. Used on cards, tracks and bars.
- ✅ Fully round icon buttons: radius 20 on 20px and 28px ghost icon buttons. In code: fully round, so `--radius-pill` (or `--radius-round` for circles), not 20px.
- 🧪 From screenshots: pill-shaped tabs and filters, circular pagination buttons, and some cards rounder than 4px. ❓ These radii were not read per component.
- ✅ Avatars are circular. Sizes: 32, 40, 48, 72.
- ✅ Member avatars are always photos, and the same member has the same photo on every page (approved by user in chat 2026-12-11). `shared/avatars.js` exposes `JibbleAvatars.photo(name)` and `.img(name, size)`; it renders an `<img>` inside `.avatar` (`.avatar > img` in `shared/shell.css`). Every member in the illustrative data has their own photo in `shared/assets/avatars/` (18 from the Figma concept, 45 generated portraits, 160×160); a name not in the registry falls back to a stable pool photo by name hash (never the signed-in user's). A new member gets a photo added to the registry. Renderers must use it, with no per-page photo maps. Organisation avatars (account menu) keep coloured initials. The dashboard rail uses 40px photo avatars. Exception: clock photos on time entries are per-punch selfies, not the profile photo (user decision 2026-12-11). `JibbleAvatars.selfie(name, i, size)` returns one of 3 shots in `shared/assets/selfies/` (`<slug>-1..3.png`, 160×160, Figma AI), or `null` when the member has none; the build copies that folder (`vite.config.js`).
- ✅ Radius scale in code (`shared/tokens.css`, 2026-12-04): `--radius-xs` 2px (thin bars, lines and tiny markers: timeline segments and splits, tab underlines, checkbox dash, chart tooltip swatch), `--radius-sm` (= `--radius`, 4px), `--radius-md` 6px, `--radius-lg` 8px, `--radius-xl` 12px (inset media inside a card, e.g. the dashboard locations map; no longer an alias of `--radius-card` 20px), `--radius-round` 50%. `--radius` and `--radius-card` stay the canonical names. ✅ **Cards and tables use `--radius` (4px)** everywhere except the dashboard (user decision 2026-12-11): table wraps (`.grid-wrap`, `.entries`, `.tbl-wrap`, `.ot-use__tbl`, the Time off calendar), cards and panels on a page (`.info`, `.who`, `.bal-members`, `.ot-banner`) and the side panels (`.drawer`, `.clock-dialog`). `--radius-card` (20px) stays only for dashboard cards (`.card`, `.event`, map, map popup) and the shared `.stat-card` (Overtime bank per Figma, also the timesheet day totals).
- ✅ Any fully round element (radius = half its height: calendar day range ends, chips, date picker arrows, small count pills) uses `--radius-pill`, never a computed half-height number such as 17px or 9px. Exception: Timesheets day-off chips (see Timesheets cell chips) and the Time off requests Policy chips (`.tag--sq`) are square-cornered `--radius`.

### Motion
✅ Tokens in `shared/tokens.css` (2026-12-04): durations `--dur-instant` 100ms (press, checkbox fill), `--dur-fast` 150ms (hover, border, color, hover reveals of row actions and sort icons, menu close), `--dur-base` 180ms (menus and popovers in, chevron and accordion rotation), `--dur-slow` 240ms (drawers, panels, toast in, page enter, shortcut button and date picker footer reveal, with opacity at `--dur-fast`), `--dur-chart` 500ms (chart bars and data growing in; dashboard charts use it); `--dur-page` 400ms (page change: sidebar tab glide, from the click; also the full-load `page-enter`; replaced `--dur-glide` 520ms, user-approved 2026-12-10); easings `--ease-standard`, `--ease-out` (menus), `--ease-emphasized` (panels, reveals), `--ease-in` (exits), `--ease-spring` (a `linear()` curve with a soft start, a long glide and a 0.3% settle, no visible bounce; for liquid moves such as the sidebar pill; user-approved 2026-12-08). Exits are shorter than entrances. ✅ Every transition duration uses a token. Delays (the second time value, for example the sidebar label fade at .06s/.08s) are not durations and may stay raw; `npm run lint:tokens` skips them.
✅ **Dropdown height changes glide** (user decision 2026-12-14): when an open `.menu`, `.dp` or `.rp` grows or shrinks because its content changed (a radio reveals a field, a search filters the list, an error appears), its height animates from the old value to the new one, never jumps. One speed everywhere: `--dur-base` with `--ease-out`, the same as a menu opening. `shared/menu-motion.js` does it for every such dropdown (ResizeObserver plus the Web Animations API; no per-menu code). Opening and closing keep their fade; reduced motion skips the glide. A block revealed or hidden inside a dropdown (e.g. the hours filter field, `.hrs`) unfolds or folds with the same motion: `JibbleMotion.reveal(el)` / `JibbleMotion.collapse(el)` from `shared/menu-motion.js` run its height and vertical padding 0 ↔ natural at `--dur-base` / `--ease-out`, and the dropdown follows it instead of gliding on its own, so both are one movement (user decision 2026-12-14). No fade or slide on the block; reduced motion shows or hides it at once. A menu footer ("Clear selection") that appears while its menu is open, by CSS or by `hidden`, unfolds the same way, automatically (`shared/menu-motion.js` watches every `.menu__foot`). A dropdown built outside these classes must use them, or the same script, to get the glide.

✅ **Scope switch: mask reveal and a synced shift** (user decisions 2026-12-16, a project-wide rule): when the user picks another option in a `.scope-switch` (Organization / Managed by me / Personal), rows move as one flow, every part on one duration and curve (1.5 × `--dur-slow`, `--ease-emphasized`). A row that leaves is wiped away by a mask (`clip-path: inset()`) from its bottom edge up and fades out (to 0) while it rides the flow; the rows that stay slide from their old place to the new one at the same time; a row that arrives is unmasked from the top down and fades in (to its resting opacity) while it rides the flow (fades added at the user's request, same curve and duration). Each leaving row heads for the new top of the next row that stays (each arriving row starts from the old top of the next row that stays), so a mask's moving edge is always the edge of its neighbour and nothing overlaps. When no row of a list stays, the old rows wipe away first, then the new ones open. The region's height eases from the old size to the new one on the same curve, so what sits below (the pager) follows. Rejected by the user and not to be reused: rows folding from both sides, fades at separate speeds, filter-search style instant swaps, and a whole-region fade for row content. Blocks with no rows (Dashboard charts, which animate their own data) fade in with an 8px rise; a region that was hidden and now shows (an empty state) fades in; fades end at the element's own resting opacity (a past time off bar rests at .5). `shared/seg-pill.js` does it on every page with no page code: it snapshots each visible `[data-scope-content]` region when the user starts a pick (pointer or keyboard inside the switch), lets the page re-render, then matches rows by key. Rows are `tbody > tr`, `ul > li` and calendar `.ev` inside the region (a leaving row paints as a clone in a layer inside its region, placed against the box it is positioned in, never by changing the region's own `position`; a table row is masked cell by cell); the key is `data-key`, `data-rid`, `data-id`, `data-row` or `data-name`, else the row header's text (`th[scope=row]`), else the first cell that has text, so a leading checkbox column doesn't blank the key (plus `data-day` for calendar cells; calendar bars are grouped by their day, not by their cell element, because the calendar re-renders). Give new rows one of these attributes when that text isn't unique. `data-scope-content="rows"` never animates the region's own height (Dashboard Upcoming: widgets have their own FLIP). Programmatic scope resets don't animate; a tab that never runs the animation drops it. Reduced motion: fades only. Each calendar day flows as one column (user decision 2026-12-17): a bar that stays slides to its new lane, and a bar that runs over several days slides as one because every day's piece moves by the same step. Rows side by side (a multi-column grid such as Who's in/out on narrow screens) can't flow without crossing: there a row that changes place wipes away and opens again at its new place, and when nothing flows the old rows wipe away first, then the new ones open. Marked regions: Dashboard Upcoming (`rows`), Who's in/out `#memberList` (`rows`, fixed height), Hours, Projects and Activities; Timesheets `#gridWrap`, `#gridEmpty`, `#apGridWrap`, `#apEmpty`, `#apNone`; Time off `#cal`, the requests table wrap, `#reqEmpty` and `.bal-split`. A new page with a scope switch must mark its scope-dependent regions with `data-scope-content`. The same flow runs for other changes that swap rows without a switch pick: code calls `window.jbFlow(apply)` from `shared/seg-pill.js` (it snapshots the marked regions, runs `apply`, then plays the flow; `jbFlow.timing()` gives the shared duration and curve). Approvals week navigation uses it (`apGo` in `timesheets/timesheets.js`): members who stay slide, new members open, leaving members wipe away, and for members who stay the checkbox slides in or out from the left and the row buttons from the right.


✅ `shared/motion.css` holds the `ds-*` keyframes and utilities `.m-fade`, `.m-pop`, `.m-panel`, `.m-rise`, `.m-pulse`, `.m-press` (add `.is-closing` before hiding). Movement is opt-in under `prefers-reduced-motion: no-preference`; under reduced motion only opacity remains. Loaded by dashboard, timesheets and time off; pages' own keyframes still exist and the utilities are not yet adopted.

✅ Every dropdown (`.menu` in `shared/shell.css`: filter menus, `.dd__menu`, `.tf__menu`, top bar activity/project, week calendar) enters on open with `menu-in`: opacity plus `translateY(-4px) scale(.98)`, `--dur-base` `--ease-out`, origin at the anchored corner; `.is-up` menus rise from 4px below (`menu-in-up`). They leave the same way in reverse (`menu-out`/`menu-out-up`, `--dur-fast` `--ease-in`): page scripts still close a menu by setting `hidden`, and `shared/menu-motion.js` (loaded on every app page) keeps it painted with `.is-closing` until the exit ends; `el.hidden` stays true throughout. The date picker popover `.dp` gets the same enter and exit. A menu whose own `display` isn't `block` needs `.is-closing[hidden] { display: <its value> !important }` (e.g. `.menu--legend`). Reduced motion keeps only the fade. The account menu and org flyout keep their own `acct-in`/`flyout-in` (2026-12-10).

## Components

Reusable components, independent of the screen they first appeared on. **Status is Reference for all of them** until implemented. ✅ Figma node IDs and the migration decisions for the first surfaces are in SECTION-C-PROPOSALS.md. The frontmatter has no `components` block yet: sub-tokens get recorded from code once each component is implemented, not guessed from Figma. ❓

### Interaction states (product-wide)

✅ **State vocabulary in the concept:**
- buttons: Enabled, Hovered, Pressed, Disabled;
- form fields (Dropdown field): Enabled, Hovered, Focused, Filled, Filled & Focused.

✅ **State tokens:**
- hover: `hover-key`, `hover-support`, and `ink-hover` for ghost icons;
- pressed: Ink 750;
- disabled: `disabled`.

✅ **Ghost buttons** show hover and press through color only, with no background. Decided by you for the add-entry action as well. ✅ Ghost button effect (user decision 2026-12-17): `--ink` at rest, `--primary` (#FC6300) on hover and press. Applies to `.btn--ghost` and the dashboard widget go-to buttons (`.widget__go`, `dashboard/dashboard.css`, which no longer get a grey fill on hover). `.icon-btn` still uses `--ink-muted` → `--ink-hover`.

✅ **Focus is missing.** None of the 121 button variants has a focus state. Form fields have one.

🧪 **Selected and current** have no shared pattern. For example, Pagination marks the current page only with an orange text override. Define one in code.

**The Visible Focus Rule.** 🧪 Every interactive element gets one shared, visible focus style, designed in code because Figma has none. PRODUCT.md requires keyboard operability.

**The Reveal-On-Focus Rule.** 🧪 A control that appears only on hover must also appear when it, or its row or cell, has keyboard focus. Otherwise keyboard users can't reach it. It applies today to the hover-only add-entry action, which you decided.

❓ Hover-only controls have no equivalent on touch screens. Mobile is a later phase, but tablet use of the web app is unaddressed.

✅ **Disabled (all buttons and fields)**, one block at the end of `shared/components.css` ("Disabled (all buttons)"). No transform or filter when disabled.
- Filled (`.btn--primary`, `.btn--positive`, `.round-btn--member`): `--disabled` fill, `--ink-subtle` text.
- Outlined (`.btn--outlined`, `.round-btn--outlined`, `.filter__btn`): surface fill, `--border-control` border (`--surface-200` when disabled), `--hover-key` text.
- Text-only (`.btn--destructive-text`, `.btn--ghost`, `.icon-btn`): `--hover-key` text.
- Fields (✅ user decision 2026-12-16): `.field input/select/textarea:disabled` look like the rest state (`--surface-100` fill, `--border-control` border, no hover); value and placeholder keep the enabled colours (`--ink`, `--ink-muted`), only the icons (select chevron, date and clock icons) turn `--ink-subtle`; no `--disabled` fill. `.dd__btn:disabled` and `.time-field--static:disabled` follow the same rule globally; `.field:has(:disabled) .field__label` turns `--ink-subtle`.

### Buttons
- ✅ Types: Outlined (text, icon, left-icon), Ghost (text, icon), Filled (text, icon), plus the Tracker Button (Clock in, Resume, Members Board).
- ✅ Ghost text: `.btn--ghost` (`shared/components.css`), no border or fill, `0 var(--space-2)` padding, `--ink` text, `--primary` (#FC6300) on hover and press (user decision 2026-12-17). Used with `btn--36` for "Clear filters" (Timesheets, Dashboard, Time off, Overtime bank); replaces `.link-btn` there. Demo in `system/system.js`.
- ✅ Positive: `.btn--positive` (`shared/components.css`), filled `--green-text` with white text (AA), for Approve actions.
- ✅ Destructive: `.btn--destructive` (`shared/components.css`, after `.btn--approve`), solid `--red` fill with white text, `--red-hover` on hover (approved by user in chat 2026-12-17). The confirm button of a delete dialog (see Confirm dialog); not for inline row actions, which stay icon-only.
- ✅ Clock in (`.btn.timer-btn--clock-in` and `.round-btn.timer-btn--clock-in`) keeps the brand `--green` fill with white text, 3.2:1. That is below AA 4.5:1 and is a deliberate brand exception (user decision 2026-12-06); do not reuse it for other actions. Other green actions use `.btn--positive`.
- ✅ Pulsing modifier `.is-pulsing` (`shared/shell.css`, approved by user in chat; demo in `/system/` Controls & forms): a `--green-tint` box-shadow halo breathes 3px to 9px (1.6s, ease-in-out, infinite alternate, `@keyframes pulse-halo`) around a green `.btn` or `.round-btn` and follows its shape (pill or circle). Reserved for Clock in in the top bar (`#topClockBtn`). Every other clock in, clock out and break control is static, including the dashboard clock card and its status dot (user decision, 2026-12-10). Under `prefers-reduced-motion: reduce` the animation stops and a static 6px halo remains.
- ✅ Shortcut buttons (the label follows the period: Today, This week, This month) are outlined `btn--outlined btn--36`, not link buttons. They slide in with the `.reveal` wrapper (`.is-hidden` collapses it) and respect reduced motion.
- ✅ Reopen is an outlined button with a history icon. In the Approvals table, row actions are icon-only 36px squares (`.btn--icon` in `shared/components.css`): Approve is `btn--positive btn--icon` (check), Reopen is `btn--outlined btn--icon` (history), each with `aria-label` and `title`. Icon row-action pair (project-wide, approved 2026-12-11): positive actions (Approve, Mark as paid) are `btn--positive btn--icon` with a check; undo-type actions (Reopen, Mark as due) are `btn--outlined btn--icon` with history. Also used in Overtime bank and Time off Requests. Negative action (Reject): `btn--outlined btn--destructive-outlined btn--icon` with an x (Time off Requests row, 2026-12-17).
- ✅ Primary add actions (Add manual time, Add time off on this day) are `btn btn--primary btn--36` with a 16px plus icon. ✅ Button padding and gap follow the Clock in optical rule (approved by user in chat, 2026-12-11: all buttons have the same spacing as Clock in): visible content sits about as far from the sides as the label caps sit from the top and bottom, and the icon gap is 4px (reads ~7px with the glyph's own air). Sizes (`shared/shell.css`, `shared/components.css`): `.btn` (40px) 16px side padding, `.btn--36` 12px, `.btn--48` (48px) 18px. A button that starts with an icon balances both sides by measured ink (`:where(:has(> .i:first-child))`, user request 2026-12-17): `.btn` 12px left / 15px right, `.btn--36` 10px / 13px, so the glyph and the label's last letter sit the same distance from the edges (the icon carries ~3px of air, the label ~1px); `.btn--48` keeps 12px / 18px. ✅ Labels are centred on the button's middle by cap height (user request 2026-12-17): `.btn` has a 1.5px bottom inset (`padding: 0 16px 1.5px`), and size variants set `padding-inline` only so the lift holds; `.btn--48` and `.btn--icon` reset it. Icons in labelled buttons drop 0.75px (`.btn:not(.btn--icon, .btn--48) > .i { translate: 0 0.75px }`, `shared/shell.css`) onto the same cap-height centre; the same 1px applies to table sort icons (`.sort .i`) and title arrow links (`.title-go`, `.stat-card__go`). `.btn--48` (Clock in) already centres (user request 2026-12-16). Secondary actions beside them, such as Change history, are `btn btn--outlined btn--36`.
- ✅ Sizes: Default and Small. Small ghost icon is 20px; Default is 28px.
- ✅ "Filled / Outlined Ultimate" exist for upsell only.

### Chips
✅ Default, count, activity, project, ongoing, filter-list count, and time-entry chips (clock in, break, clock out).
✅ Policy chip in Time off requests: the same chip as the Timesheets day-off chips, `.tag .tag--sq .tag--md .tag--{policy}` (`shared/shell.css`, user decision 2026-12-11): square `--radius`; size `.tag--md` = 24px high, `--text-sm` (15px) text (default `.tag` is 20px, 13px), `--surface-200` with `--ink-750` text. Not policy-coloured.

### Tables
✅ Weekly member table:
- member cell (avatar, name, role). ✅ One shared component (approved by user in chat 2026-12-11): `JibbleMember.cell(m, {me, href})` in `shared/member-cell.js` returns `.mem` with a 48px `.avatar--48`, the name and the position (`.mem__role`, `--ink-650`); it is a link when `href` is given. Used by both Timesheets grids and the Time off requests table. `.mem`, `.mem__role` and `.avatar--48` live in `shared/components.css`, not the screen CSS;
- sortable day headers (with today and rest-day markers). ✅ Header text is `--ink-750`; the day-number pill is 26×26, `--radius` corners, `--surface-200` border, `--ink-750` medium-weight number. The active sort chevron sits on a 16×12 `--primary-50` chip (Figma sort chip; `--primary-50` added 2026-12-10, user-approved, = Figma `bg/brand/subtlest`). Today's date pill is a `--primary` (`#FC6300`) fill with white text and the day label is `--primary`, matching Figma UI Concept (user decision 2026-12-10, "Keep Figma orange"). Accepted exception: the 12px date is about 3:1, below 4.5:1; do not reuse for other small text, which also uses `--primary`;
- ✅ The weekly table stays a card (`.grid-wrap`: border, `--radius` 4px); the full-bleed variant was tried and dropped (user decision 2026-12-10). The last body row drops its bottom border on all cells;
- a total column (15px text, like day cells);
- no row hover on Timesheets, only the day cell; Approvals rows hover as a whole, member cell included;
- chips (Rest day, leave, holiday) are not anchored to the cell top: tag and hours form one vertically centred stack. ✅ Day-off chips (`.tag` inside weekly `.cell` and monthly `.day`) are square-cornered `--radius` (4px), like the Time off calendar bars, not pills (user decision 2026-12-11; `.cell .tag, .day .tag` in `timesheets/timesheets.css`). The shared `.tag` stays a pill;
- ✅ Sortable header `.sort` (`shared/components.css`, moved from `timesheets.css` 2026-12-11): inline button, 16px chevron icon hidden until hover or focus unless it is the active sort, which shows the `--primary-50` chip; screens keep only placement overrides (Timesheets `.c-member .sort .i` stays visible). Used by Timesheets and the Overtime bank tables;
- the day-header sort icon hangs off the label so the day and date stay centred; it sits inside the hover fill (30px reserved right padding, offset by a negative margin);
- cell types: text, chip, avatar, live, empty, text and chip.
- ✅ Row icon actions (`.row-acts`, `shared/components.css` "Row icon actions"; approved by user in chat, "it must be like this everywhere"): the wrapper for `.round-btn.round-btn--36` buttons in table rows (Timesheets time entries `table.elist`, Time off Balances, Overtime bank Balances). Hidden (opacity 0) until the row is hovered or has focus-within, fading at `--dur-fast` (Reveal-On-Focus Rule met); always visible on `(hover: none)`; no transition under reduced motion. A hovered or `:focus-visible` button turns its icon `--primary` on a `--surface` circle. Screens must not redefine it (`.entry__acts` removed). Time off pending request actions stay `.acts-row` (always visible).
- ✅ Row open link (`.row-open`, Time off requests; approved by user in chat 2026-12-11): idle colour `--hover-key`, `--ink` on row hover and on its own focus (`timeoff/timeoff.css`).
- ✅ Live state in the weekly grid (user decision 2026-12-10): no ongoing/on break chip; a 6px `.live-dot` sits 6px to the right of the time (`--green` ongoing, `--yellow` on break), absolutely positioned so the digits stay centred and aligned with other rows, and centred on the figures (0.5px below the line box midline). The cell's `aria-label` names the state; hovering the dot (18px target) shows the shared `data-tip` tooltip, "Ongoing" or "On break". ✅ Daily (2026-12-11, user request): same dot, beside the Tracked total; Last out shows "–" while the member is still clocked in (its `aria-label` says "none yet, ongoing / on break"). Daily columns: First in, Last out, Regular, Overtime, Tracked. ✅ Regular is the member's scheduled regular hours, the same every workday (user decision 2026-12-11): 8h full-time and contractors, 4h part-time (`regularOf` in `timesheets.js`), "–" on rest days, holidays and time off. Overtime = tracked time (breaks included) past that regular day, plus any work on a rest day or public holiday; payroll totals use the same per-member threshold. Other surfaces keep the chips.
- ✅ Overtime marker (user decision 2026-12-11): overtime is always the design-system moon `i-hours-overtime` (Figma "icon / overtime" 390:491120), never the hand-drawn `i-moon`. Weekly cells with overtime (Figma 6447:65994) show the filled variant `i-hours-overtime-fill` at 14px, 4px left of the time, and both the moon and the time turn `--red` (content/negative, `.cell__h.is-ot`) (`.ot-mark`, absolute so the digits stay centred, mirroring the live dot on the right); hover shows "0:41 overtime", and the cell's `aria-label` adds the same. Under a day chip (Rest day, Holiday), and always in Monthly, the moon + time pair is centred on the chip (shifted right by half of moon + gap) instead of the digits alone. Monthly tiles and the Dashboard hours widget use the same icon.
- ✅ Unpaid marker (user decision 2026-12-11, project-wide, every surface): unpaid is plain "(unpaid)" text after the label, inheriting its font and color (`.unpaid` in `timesheets/timesheets.css`). Never a chip or tag.

🧪 The table should generalize beyond Timesheets.

### Pagination
✅ Outlined 36px buttons (white fill, `--border-control` border), arrow buttons at both ends, numbers with "...", and a "Show [n] … on page" size select (Dropdown field, Default type). ✅ The current page (`aria-current="page"`) differs only by `--primary` orange text: no fill, border unchanged (user decision 2026-12-16). Page numbers are lifted 1px (`padding-bottom: 2px`; arrow icons compensate with `margin-bottom: -2px`) so digits sit optically centred in the circle.

### Navigation
✅ Sidebar menu tabs: the main items have no label (the "Main" label was removed, user decision 2026-12-14); "Settings" sits under a collapsible section label (see below; `.nav__label`; in the collapsed rail only, every label that is not the first child of `.nav` is replaced by a 1px `--ink-a8` divider, inset 12px, centred between the two lists; it fades in (`--dur-fast`) only after the collapse finishes (delay `--dur-slow`) and disappears at once on expand; user decision 2026-12-08), top-bar page tabs, tabs, and calendar day tabs. ✅ Collapsible sidebar group (approved by user in chat 2026-12-11, in the flat layout): the "Settings" label is a `.nav__toggle` button with a 14px `.nav__chev` chevron-down that rotates -90deg when closed (hover colour `--ink`; `shared/shell.css`). It controls the list named by `aria-controls` (`#navSettings`); `shared/nav-group.js` toggles `.is-closed` on it, animating height and opacity over `--dur-slow` `--ease-out`, and jumps under reduced motion. State is kept in `localStorage` `jb-nav-<listId>-closed`, shared across pages; the group holding the current page always stays open. In the collapsed 64px rail the group keeps its open/closed state: the toggle loses its text, its chevron replaces the divider and it still opens and closes the list; the toggle keeps its wide-sidebar margin so the list below stays at the same height, and the chevron glides to the rail's centre with the narrowing text (its 16px side padding centres it; gap animates to 0 over `--dur-slow`) instead of jumping (user decision 2026-12-16). App pages load `nav-group.js` before `nav-pill.js`.

**SPA navigation.** ✅ App pages (Dashboard, Timesheets, Live locations, Time off, Overtime bank) navigate as an SPA (`shared/spa-router.js`, a classic script as the last element of `<head>`; approved by user in chat 2026-12-08). Sidebar links to `../<page>/index.html` are fetched, the old page stays painted until the new one is ready, then it is swapped in one step, and the `.nav__pill` glide plays across the swap unchanged. Failures fall back to a normal page load. `/system/` is excluded (full page loads). Rules for app pages: keep `#app` (sidebar + main) as the page root, with body-level layers (drawers, toast, tooltip, dialogs) after it, replaced per page. Page scripts run on every visit without a fresh document, so initialise from the DOM and `localStorage` at run time and never rely on `DOMContentLoaded` or `load`; the router tears down document/window listeners, timers, `requestAnimationFrame` and observers when leaving a page. Only `icons.js`, `avatars.js`, `avatar-colors.js`, `menu-search.js` and `spa-router.js` run once, document-wide. A new app page needs the head script, a sidebar link, and an entry in `CLASSIC_SCRIPTS` (`vite.config.js`) and the router's page pattern. ✅ Production build (`vite.config.js`, 2026-12-11): the `pageCssLast` plugin orders each page's CSS chunk after the shared chunk so page rules win as in dev (otherwise shared rules like `.l-stack > *` override page margins); `copyClassicScripts` respects `--outDir`. ✅ In-page tab switches (Timesheets and Approvals, the member timesheet's Time entries and Payroll, Time off Calendar and Requests, Overtime Balances and Payouts; user-approved 2026-12-16) use the same content transition as a page change, through `window.jbSwapView(from, apply)` in `shared/spa-router.js`: the visible view fades out (opacity, `--dur-fast`), `apply()` swaps views, then the new view fades in (opacity 0 to 1 plus a 4px rise, `--dur-slow`, `--ease-standard`), replacing its CSS `page-enter`. A newer switch drops a pending one; skipped under reduced motion or when the router is inactive. Tab `aria-selected` updates immediately. Initial load and Timesheets list to member detail keep the CSS `page-enter` on `main > .view`.

### Filters and dropdowns
✅ A filter family (multi-select, single select, date with date picker, schedules, tracked hours, and More filters as a 36px outline icon button, `.round-btn--outlined.round-btn--36` with the 20px `i-plus` icon (user decision 2026-12-11; was the 16px `i-settings` sliders icon), `aria-label="More filters"`) built on one Dropdown family: selector, list item, search, multi-select list, field. The parts are specified in Selects, Inputs and Search below. ✅ **Filters always start empty** (user decision 2026-12-11): no filter is preselected on load, on any screen (Time off Requests Status no longer preselects Pending; the Calendar Policies filter shows all policies and isn't remembered). Exception: a link from another screen may preset a filter for that visit only. Overtime bank's "Review requests" opens Time off › Requests with Status = Pending via `?status=pending` (user request 2026-12-11), and the URL is tidied after load. Time off Requests has no "When"/Upcoming filter. Requests has a date range filter (`#rangeFilter`, see Date range picker) in `.scope-row`; it starts as "Any dates" and is reset by Clear filters. Presets: This week, Next week, This month, Next month, Last month, This quarter, Next quarter, This year, Next 30 days, Last 30 days.

### Selects
Read from Figma on 2026-11-18. ✅ unless tagged otherwise. All text is **Label/L1 Slim** (14/18, `label-1-slim`) in Ink (`#070717`), radius 4, borders 1px.

**Dropdown Selector** (`615:499037`), the filter-bar trigger:
- Hugs its label, 36px tall. Padding 8 / 12 / 10 / 12, gap 4. White fill. *Code differs:* a trigger ending in the chevron uses 8px right padding (see the Trigger bullet under "In code").
- Content: label, an optional count chip (orange `#FC6300`, hidden by default, prop `Show chip`), then a 16px chevron. *Code differs:* the chevron renders as a 20px icon box (the glyph is drawn on a 16px grid inside it) with about 4px of built-in air on its right, hence the 8px right padding in code.
- States, shown by the border:

| State | Border | Label and chevron |
|---|---|---|
| Enabled | `--border-control` `#E5E5E2` | Ink, chevron down |
| Hovered | `--hover-support` `#C9C9C6` (Figma: `#DADAD8`) | Ink, chevron down |
| Pressed | Support Pressed 250 `#BEBEBB` | Ink, chevron down |
| Activated (open) | Primary 100 `#FEE8D9` | Orange `#FC6300`, chevron up |
| Selected (has a value) | Primary 100 `#FEE8D9` | Orange `#FC6300`, chevron up |

- Activated and Selected look the same in Figma. 🧪 They need to differ in code: open versus holding a value.
- ✅ In code (user decision 2026-12-14): Selected looks exactly like Enabled (`--border-control` border, Ink label); only the count chip shows it is set. ✅ A multi-select filter keeps its own label and shows the count chip from the first selection ("Members 1"), never the selected item's name (user decision 2026-12-14; Timesheets filters and Statuses, Dashboard filters; Time off and Overtime already did). Activated (open) keeps the `--hover-support` border with an Ink label and the chevron up (`shared/shell.css`).
- The orange label is a raw `#FC6300`, not bound to a variable, and fails 4.5:1 on white. ✅ Code binds it to `--primary` (`#FC6300`); there is no deeper text step (user decision, 2026-12-16).
- `#BEBEBB` (Support Pressed 250) is now `--pressed-support` in `shared/tokens.css`. ❓ Not yet in the frontmatter.

**Dropdown** (`673:511845`), the open panel:
- White, Support 250 border, radius 4, **Dropdown shadow** (`0 0 3px #0000000D, 0 8px 24px #0000000A`).
- **Multi-Select:** 200px wide. From top to bottom: a Dropdown / Search row, a list (4px padding), then a footer row ("Clear selection"). With more than 5 items the list scrolls: max list height 184px, with a 10px Scroll Bar.
- **Single-Select:** narrower (140px in the sample). A list only, with 4px padding, no search and no footer. Its shadow is the first layer only (`0 0 3px #0000000D`), not bound to the style. 🧪 Use the full Dropdown shadow for both.

**Dropdown / List Item** (`609:498725`):
- Rows are 36px; avatar rows are 48px. Padding 8 / 12 / 10 / 12 (chip and avatar rows 8 / 12 / 8 / 12), gap 8, radius 4.
- Props:
  - Usage: Single-Select, Multi-Select, Footer;
  - Type: Text only, Chip, Avatar & Text, Avatar & Text with description;
  - Selected; State; optional leading icon, trailing icon and count chip.
- **Single-Select:** label, then a 16px check (`icon / check-small`) at the end. Selected rows get Support 100 `#FAFAFA`.
- **Multi-Select:** a 16px checkbox first, then the label and an optional count chip (Support 200). Selected rows keep a white fill; only the checkbox changes.
- **Footer:** full width, padding 8 / 16 / 10 / 16, top border Support 250, no radius.
- **Hovered:** Support 150 `#F7F7F6`, for every usage.
- **Description** (in avatar rows): Label/L2 Slim (12/12) in Ink 400 `#949495`. Avatars are 32px.
- No keyboard-highlighted (active-descendant) state, and no disabled item. 🧪 In code, the keyboard highlight uses the hover fill. ✅ Exception (approved by user in chat): a checkbox row (`.menu__opt` with an input) can be disabled, with `--ink-subtle` text, no hover fill, and the box of `.check input:disabled + .box` (no fill, `--border-control` border; user decision 2026-12-14: disabled checkboxes are not filled, only lighter); `shared/shell.css`.

**Dropdown field** (`588:497085`), a form select:
- 240px wide. The field is 36px tall: padding 8 all round, gap 8, white fill, radius 4.
- Optional title above it (Atom / Input title, 8px gap), which makes it 56px.
- Types: **Default**, with a chevron; **Date Selector**, with a calendar icon instead; **Chip**, where the value shows as a chip.
- Optional leading and trailing icons.
- States: Enabled, Hovered, Focused, Filled, Filled & Focused. Their borders follow the Input states below; there is no Disabled or Error state.
- The Chip type is used by no concept screen (see SECTION-C-PROPOSALS.md).
- The Pagination page-size select uses `Label=No, State=Filled, Type=Default`.
- **Use it for pick-one-from-a-list fields (rule, 2026-11-18).** ✅ Never use a native `<select>` in a form or side panel. Build it with `createDropdownField` (`shared/dropdown.js`, styles `.dd` in `shared/shell.css`): it opens the single-select Dropdown list, supports keyboard (arrows, Home/End, Esc, Tab), flips up when short of room, and exposes `.value` and a replaceable `.items`.

**Dropdown field, shared component. Status: In code.** ✅ `createDropdownField(root, items, { onChange })` in `shared/dropdown.js`, styles `.dd` in `shared/shell.css`. Required variant: `data-required` on the root (set by `enhanceDropdownSelect` from the native `required` attribute on the `<select>`) hides the clear (×) button and the menu's "Clear selection" footer, so the field always holds a value. Fields without it are unchanged. Used by the clock-in panel (location, activity, project), the Add manual time form, the Timesheets Export drawer (Time format and Duration format, both required), and the Time off add and edit drawer (Member and Policy, both required).
- ✅ `data-no-search` on the select (passed to `.dd`, 2026-12-11) hides the menu search and focuses the selected option on open; use it for short fixed lists. A `required` select hides the clear button and "Clear selection".
- Opens a single-select menu with an in-menu search (`.field-search--menu`), a "No … found" line, and a "Clear selection" footer. A clear (circled ×) button also shows beside a filled value: ✅ vertically centred at any field height, 8px left of the chevron, and the value stops 8px before it (`.dd__clear`, 2026-12-11). ✅ Floating drawers (`.drawer`) sit 8px from the screen edges; the clock-member chips (timezone, local time) sit 8px under the status line.
- Chip mode: set `data-chip="color"` or `data-chip="grey"` on the root and values show as chips.
- `.value` getter and setter; `.items`, `.disabled` and `.invalid` setters.
- `enhanceDropdownSelect(select)` swaps the UI of a native `<select>` that stays as the hidden form value.

**In code (2026-11-18).** ✅ You decided to align the code with Figma. `.filter__btn` and `.menu` in `shared/shell.css` now follow these specs.
- **Trigger:** radius 4, padding 8 / 12 / 10 / 12, Slim label. Triggers whose last icon is the 20px chevron-down use 8px right padding (12px left), since the chevron carries about 4px of built-in air; triggers with another trailing icon (calendar), no trailing icon, and `.filter__btn--field` keep 12px. Borders: Hovered `#C9C9C6` (`--hover-support`), Pressed `#BEBEBB` (new token `--pressed-support`). ✅ The trailing chevron-down needs no nudge: the Figma chevron (2026-12-16) already sits about 0.8px low in its box, so it centres optically on the label's x-height; the earlier `translate: 0 1px` on `.filter__btn` was removed and screens add no nudge of their own.
- **Open and has a value:** Primary 100 border, label and chevron in `--primary` (`#FC6300`). Open also flips the chevron up; that's the only difference between the two states.
- **Count chip:** ✅ in code (user decision 2026-12-14) `.filter__count` is a tinted orange chip: `--primary-100` fill with `--primary` (Jibble Orange) digits (user, 2026-12-16), on every filter button. Optically centred: 2px bottom inset lifts the digit, a 1px drop aligns the pill to the label. **Hover to clear** (user, 2026-12-16): on a fine pointer the digit gives way to a 14px × in the same chip, and clicking it clears that filter without opening the menu (`shared/filter-count-clear.js`, loaded on every page with filters; it reuses the menu’s Clear selection, or unchecks each option). Keyboard and touch clear from the menu.
- **Menu:** radius 4, padding 4, Dropdown shadow. ✅ Every dropdown, menu and popover sits 6px from its trigger, opening down or up (user decision 2026-12-17): `.menu` and `.menu--up` / `.is-up` variants, `.dd__menu`, the date picker `.dp`, the range picker `.rp`, the clock-in time field `.tf__menu`, the Configure widgets menu and the account menu (`shared/account.js`). Side flyouts and tooltips keep their own offsets. Rows follow the List Item specs. A selected single-select row gets Support 100 and a ✅ `--primary` check (user request 2026-12-17; `.menu__opt .tick` in `shared/shell.css`).
- **Footer:** a full-width row with a top border. ✅ A menu with a footer scrolls only its option list (`[data-list]` or `.dd__list`, a direct child), never the whole menu, so the scrollbar stops above the footer and the footer row and its hover fill span the full menu width (user decision 2026-12-14; `.menu:has(> .menu__foot)` in `shared/shell.css`). New menus with a footer must wrap their options in `[data-list]`. The list runs flush to the footer line and, with no footer showing, to the menu's bottom edge (no menu bottom padding; the list's own 4px bottom padding scrolls with it), so no white strip shows above the line or at the bottom. Multi-Select filter menus have "Clear selection" only, as in Figma. ✅ "Clear selection" is regular weight (400) in `--ink` in every menu (user decision 2026-12-14; `.menu__foot [data-clear]` in `shared/shell.css`). ✅ "Clear selection" shows only when there is something to clear (2026-12-11, user decision): a checkbox menu with nothing ticked hides its whole footer (CSS `:has` rule in `shared/shell.css`); the hours filter and the single-select dropdown set `hidden` on `[data-clear]` while empty (the hours filter shows it once its filter has applied; radio menus and `[data-clear-js]` menus are exempt from the CSS footer rule). After clearing, focus moves to the menu's search or first checkbox; choices apply as you tick them, and the menu closes on Escape or a click outside. ✅ The hours filter has no Apply (user decision 2026-12-14): it applies itself 0.5 s after the last change to From, To or an Exclude option, and right away on Enter; the menu stays open and its button updates in place. ✅ No dropdown has an Apply button (user decision 2026-12-14): More filters also applies each tick at once and stays open.
- **In-menu search:** follows Dropdown / Search exactly (see Search below). The 2px orange focus underline used earlier is gone: focus shows only the orange caret, as in Figma.
- **Unchanged:** the account menu keeps its 8px radius, and the pagination size select keeps an Ink value when open.
- **Dashboard filters (2026-11-18).** ✅ The Locations, Groups and Schedules filters are one shared component, `shared/org-filter.js` (`JibbleOrgFilter.mount`), the only way to build them on Dashboard, Timesheets, Time off and Overtime (user decision 2026-12-16). The button always shows the plain plural ("Locations", "Groups", "Schedules"), never an "All …" label, with the `.filter__count` chip from the first selection. Options come from one list in that file. The menus follow **Dropdown, Multi-Select** (`673:511845`):
  - a Dropdown / Search row on top, filtering the list as you type, with a "No … found" line when nothing matches;
  - Multi-Select list items: checkbox, label, then the member count as a count chip (Support 200 `#F2F2F1`, Ink text) in place of plain grey meta text;
  - a footer reading "Clear selection" (was "Clear") and nothing else, as in Figma. ✅ "Done" was removed on 2026-11-18 from these menus and the Timesheets list filters.
  - 🧪 The panel is at least 200px wide (Figma's fixed width) but grows to fit longer labels. The 184px scroll list isn't needed yet: no dashboard filter has more than 5 options.
- The in-menu search and the primary footer action now live in `shared/shell.css` (scoped to `.menu`), so Dashboard and Timesheets share them.

### Inputs
✅ Read from Figma on 2026-11-18.

**Atom / Input** (`615:499380`) is the text content shared by every field. Its states:
- **Placeholder:** Support 450 `#CBCBC7`.
- **Active text:** the value, in Ink.
- **Placeholder with caret** and **Active text with caret:** the same, plus a 1×16px caret in Jibble Orange `#FC6300`.

All text is Label/L1 Slim (14/18).

**input base** (`503:493949`), the text field:
- **Title:** Atom / Input title (`503:493847`), in Label/L2 Neutral (12/12) Ink, with an optional 16px info icon at a 4px gap.
- **Field:** 36px tall, padding 8, gap 8, white fill, 1px `--border-control` border, radius 4.
- **Field contents:** an optional 16px leading icon (Ink 650), the input, an optional Small ghost icon button (20px, the clear action), and an optional 16px trailing icon.
- **Error text:** below the field (hidden by default), in Label/L2 Neutral, Red 550 `#E50041`.
- 8px gap between title, field and error. Default width 240.
- ✅ **Optical text centring** (user decision 2026-12-16): PolySans sits about 1px low in its line box (ascent 15, descent 3), so single-line field text is lifted 1px to line up with 16px icons. In code: `.field input, .field select` and `.clock-dialog input, .clock-dialog select` use `padding-block: 7px 9px` (not 8/8); `.menu .field-search--menu input` uses `padding: 0 0 2px`; the toolbar `.field-search` is the exception (2026-12-16): it sits beside filter buttons, so like a button its text is not lifted and its search and clear icons drop 1px (`translate: 0 1px`), keeping the row on one baseline; text beside an icon in a flex wrapper (`.dd__value`, `.time-field--static > span`, `.time-field input`, `.time-field__period`) uses `translate: 0 -1px` (`shared/components.css`, `shared/shell.css`). New input-like fields must follow it. Button labels are lifted 0.75px by a 1.5px bottom inset and their icons drop 0.75px (see Buttons).

**States** (shared with Dropdown field and Search field):

| State | Border | Content |
|---|---|---|
| Enabled | `--border-control` `#E5E5E2` | Placeholder |
| Hovered | `--hover-support` `#C9C9C6` | Placeholder |
| Focused | Primary 100 `#FEE8D9` | Placeholder + orange caret |
| Filled | `--border-control` | Value in Ink |
| Filled & Focused | Primary 100 | Value + caret |

Gaps:
- 🧪 The Primary 100 focus border is about 1.1:1 against white, so it can't count as a visible focus indicator. Code keeps the shared 2+2px focus ring (decision above) and may also tint the border.
- 🧪 Placeholder `#CBCBC7` on white is about 1.6:1, below the 4.5:1 that WCAG asks of placeholder text. Use Ink 400 `#949495` or darker in code. Contrast audit, open question 3.
- ❓ There is no Read-only or Error border state; only the error text exists. Define them in code from the concept: Red 550 border for error. ✅ Disabled is settled (user decision 2026-12-16): `--surface-100` fill, normal text, `--ink-subtle` icons, see Disabled under Buttons.
- **Input types** (`625:503609`): `Text`, `Left_icon`, `Right_icon`, `Double_icon`, each with and without a title, plus Enabled, Hovered, Focused, Filled, Disabled and Error states. 🧪 The Disabled and Error states exist here, so the gap above is partly closed.
- **Time entry (clock-in panel, 2026-11-18).** ✅ Follows Dropdown field `588:499453`: one field showing "11:27 AM" in Label/L1 Slim Ink with a 16px clock icon at the right. In code the time is a plain **text input** for `h:mm` (no native `type="time"`, no picker) followed directly by **AM / PM as a clickable text button** in the same type style; clicking it switches AM and PM. Typing `14:05` flips it to PM. The value is checked against the range from the last clock event to now.
- **Text area** (`673:523098`): full width in the panel, **120px tall**, padding **12** (not 8), 1px border, radius 4, no resize handle. Placeholder "Add a note" (Support 450). Hover, Focus (Primary 100 border, orange caret, **no ring**) and Filled follow the States table.
- **Focus in the clock panel (2026-11-18).** ✅ Text inputs and the text area show Figma's Focused look only: Primary 100 border and orange caret, no 2+2px ring. 🧪 That border is about 1.1:1 against white, so keyboard focus is weak. Revisit with the contrast audit.
- 🧪 In the Dropdown field, the Filled states reuse the `Placeholder` variant with overridden text. Build them as the `Active text` (Ink) state.

### Date picker
✅ Read from Figma on 2026-11-18 (`1352:517458`). One card with three views, switched by the title:
- **Days:** title "Jun 2022", Monday-first weekday row of one letter each, M T W T F S S (Body/P2 Neutral, 12/16; decided by you, Figma shows three-letter names), a 7×6 grid of 40px day cells with 4px gaps (user 2026-12-17; 36px before), and a pill below.
- **Months:** title "2022", a 3×4 grid of month names.
- **Years:** title "2020 – 2029", a 3×4 grid showing one decade.
- **Header:** two 16px chevrons (Left, Right) with the title between, 253px wide, Title/T2 in Ink, 15px in code (`--text-sm`, user 2026-12-17). The chevrons step a month, a year or a decade. ✅ Hit areas (user request 2026-12-11): the chevron buttons are 32px (`.dp__head > .dp__nav`; the range picker keeps 24px) and the title is a 32px tall button (`.dp__title`) with a 16px `.dp__title-chev` that fades in on hover and focus (space reserved, so the title does not move); it is absent on the years view, where the title is disabled. The title steps up one view (days → months → years). Picking a year opens its months, picking a month opens its days.
- **Card:** 336px wide (Figma 280px; cells are 40×40 by user decision 2026-12-17), white, 1px Support 250 border, Dropdown shadow (in code `--shadow-pop`), 15px padding (304px content; header and grid 16px apart). Radius 4 like the other menus.
- **Cell states:** default (Ink, regular 400 in code (user 2026-12-17; Figma Slim 300); 15px `--text-sm` on day, month and year cells; weekday letters stay 13px `--text-xs` in `--ink-muted` (user 2026-12-17), Figma shows 12/16), hover (Support 150 fill, radius 4), today (orange text, `--weight-medium`, user 2026-12-16), selected (Key/Primary 550 `#FC6300` fill, white text), outside the month (Figma Key 400 `#949495`; code uses Ink muted `#707074` so the 12px text keeps 4.5:1). Day cells are 40×40 (Figma 32×32; user 2026-12-17). Month and year cells are about 92×40.
- **Footer pill** (`629:503770`): Button/B1 Ink on white, 15px `--text-sm` in code (user 2026-12-17), 1px `--border-control` border (`.dp__today`), radius 20 in Figma (`--radius-pill` in code), padding 4 12 6, centred 16px below the grid. No fill at rest or on hover; hover darkens the border to `--hover-support`. In the concept it reads "Go to current week".

Decided in code:
- **Today on white uses `--primary` (`#FC6300`)** (see Decisions recorded).
- **Days after the allowed date are disabled** (Support 450, not-allowed cursor), and the next chevron disables with them. The clock panel allows today at most.
- **Footer pill is contextual** (decided by you). Days view: "Today" when another day is picked, "Go to current month" when the shown month is not the current one (checked first). Months and years views: "Go to current year" when the shown year or decade is not the current one. Otherwise it is hidden. It slides and fades in and out (about 0.2s) and is skipped under reduced motion. Week pickers read "Current week" (see Week picker below).
- **Keyboard:** arrows move by day (±1) and week (±7), PageUp/PageDown change month, Escape closes and returns focus to the field. Outside days stay clickable and jump to that date.
- **Month picker:** `mode: "month"` (or a function returning it) opens on the months view and picking a month chooses its 1st; used by the Timesheets range button in Monthly.
- **Week picker:** ✅ `mode: "week"` (approved by user in chat, 2026-12-11): each week row is one pick target (`.dp__grid--weeks`, `.dp__wk`); hover tints the row `--surface-150`, the picked week is one pale `--primary-50` row with no filled ends (user, 2026-12-16), and the value is that week's Monday. Arrows move by week, and the footer pill reads "Current week" when the shown week is not the current one. Used by the Timesheets range button when the period is Weekly. The Timesheets period menu options are "Daily", "Weekly" and "Monthly".
- **Year picker:** ✅ `mode: "year"` opens on the years (decade) view and picking a year chooses Jan 1 of it; the dialog's aria-label is "Choose a year". Used by the Time off Balances year stepper, which pairs a `.filter__btn` trigger with it like the month picker (approved by user in chat, 2026-12-11).
- **Opens from a Select-style field:** 36px tall, `--border-control` border (read-only `.time-field--static` keeps `--border`), label left, 16px calendar icon right. ✅ Date fields (clock panel, `enhanceDateInput`) use the design-system calendar `i-nav-calendar` at 16px (`.i-16`), never the older hand-drawn `i-calendar` (2026-12-11). The period range buttons in a `.stepper` (`#rangeBtn`, `#apRangeBtn`) use a 16px `i-chevron-down` instead, flipping when open like other dropdowns (user decision 2026-12-11). ✅ The stepper range button is one component in every period and on Approvals (user decision 2026-12-11): no min-width, it hugs its label, so padding is always the shared `.filter__btn` padding (12px left, 8px right of the chevron, 4px gap) and the button width follows the label. The card opens 2px below it, or above when there is no room.

🧪 Built as `shared/date-picker.js` (`createDatePicker`) with styles in `shared/shell.css`. Used in the clock panel's date field, the Timesheets overview range button (`#rangeBtn`) and the Approvals week range (`#apRangeBtn`). An optional `label(date)` option overrides the trigger text (used to show a week range).

### Date range picker
✅ Approved by user in chat 2026-12-11, built from a reference screenshot. `createRangePicker(trigger, { value, presets: [{label, range(today)}], onChange, emptyLabel, today })` in `shared/range-picker.js` returns `{ value, close }`; styles are the `.rp` block at the end of `shared/components.css`. `value` is `{ from, to }` or null (shows `emptyLabel`, default "Any dates").
- **Trigger:** a `.filter__btn` with a chevron, like the date picker trigger (user, 2026-12-11). The label shows the matching preset name, else the dates.
- **Popover `.rp`:** Airbnb-style, without its top tabs. No presets column, no Start/End fields, no Apply/Cancel. Two Monday-first months side by side (one below 720px): title centred, ‹ › on the outer edges, single-letter weekdays. Sized like the date picker `.dp`: 15px padding, 15px `--text-sm` titles, cells and chips, 13px `--text-xs` weekday letters (user 2026-12-17), 32px chevrons, 40×40 day cells (`--radius`) with no horizontal gap, so the band is continuous (user 2026-12-17). Titles use the short month ("Nov 2026") and are `.dp__title` buttons, like `.dp` (user 2026-12-17): a title opens a month chooser across both columns (4×3 months, title = year, ‹ › step a year); the year title opens the decade (‹ › step ten years), and picking a year returns to its months. Picking a month shows it in the column whose title was clicked. The chooser keeps the days view's height; Esc returns to the days. A picked range is one continuous `--primary-50` band, ends included, rounded at its ends and at week-row and month edges: the same look as the Timesheets week row (user 2026-12-17). No `--primary` filled ends, even while picking (user 2026-12-17): the first picked day is a one-day band and the hover preview extends it.
- **Presets:** at most five pill chips in a single row under a divider below the months (the active one has a 1px ink outline); they wrap only below 720px. No clear control in the popover: the page's "Clear filters" resets the range.
- **Commit:** a preset or the second picked day commits through `onChange` and closes. Esc and outside click discard a half-picked range.
- **Placement and motion:** opens below the trigger from its left edge and slides left only as far as needed to stay 16px inside the window (no right-flip). `.is-up` when short of room below. Same enter and exit as menus (`.rp` is in `shared/menu-motion.js`).
- **Used in:** Time off Requests (`#rangeFilter`).

### Search
✅ Read from Figma on 2026-11-18.

**Search field** (`625:501516`), used standalone (for example above the Timesheets table):
- 240×36 in Figma. ✅ In code (user decision 2026-12-17): toolbar search fields on every page are 261px wide, the width of the Organization | Managed by me scope tabs (`.field-search` `flex: 0 1 261px`, `min-width: 200px`). Searches inside a panel (Dashboard rail, Live board, Time off members) stretch to the panel; dialogs keep their own widths. Padding 8 / 12, gap 8, white fill, 1px border, radius 4.
- Content: a 16px search icon in Ink, then the input.
- States are the same five as Inputs, with the same borders.
- Filled states add a Small ghost icon button (20px) at the end to clear the value.
- Prop: `Show Info icon`.

**Dropdown / Search** (`615:499195`), the search row at the top of a Multi-Select Dropdown:
- Full panel width, 39px tall (8 + 20px input + 10, plus the 1px border). Padding 8 / 16 / 10 / 16, gap 8. Top corners round to 4px.
- No box of its own: only a bottom border in Support 250.
- 16px `icon / search` in Ink `#070717` in every state.
- Text is Label/L1 Slim (14/18). Placeholder "Search" in Support 450 `#CBCBC7`; typed text in Ink.
- States:

| State | What shows |
|---|---|
| Enabled | Icon, placeholder |
| Focused | An orange caret (`#FC6300`) before the placeholder. Nothing else changes |
| Filled | Ink text, orange caret, and a 16px `icon / remove / small` (circled ×) in Ink 400 `#949495` at the far end, to clear |

- There is no hover state, and focus doesn't change the border or icon.
- ✅ Typing never resizes the menu. Only the list sets its width (at least 200px): filtered rows collapse but keep their width, and the search row and "No … found" line don't count.
- ✅ **In code (2026-11-18):** `.menu .field-search--menu` in `shared/shell.css`, on Dashboard and Timesheets filter menus. The remove button (`.field-search__clear`, `#i-x-circle`) appears only when there is text; it clears the search, shows the whole list again and keeps focus in the field. Its hover turns it Ink.
- 🧪 The Support 450 placeholder is about 1.6:1 on white, below the 4.5:1 that WCAG asks of text. Kept to match Figma; the leading icon and the menu's context carry the meaning.

**Search behaviour follows the text field Input** (`625:503609`, type Left_icon). ✅ Read from Figma and decided by you on 2026-11-18. In code it is in `shared/shell.css` and applies to `.field-search` (with `.field-search__clear`). Dashboard member search uses it too (the local `.search` is removed; `.rail__search` only sets placement). ✅ `shared/components.css` hides the native WebKit search cancel button on every `.field-search input`. Page search fields carry the shared clear button (`<button class="field-search__clear" data-field-clear hidden>`, `#i-x-circle`, 16px). `shared/menu-search.js` handles it by delegation: it shows while the field has text; click or Escape empties the field, fires `input` so the page refilters, and keeps focus in the field. Code that empties the field itself calls `window.fieldSearchSync(input)`. The Dashboard rail keeps an equivalent handler (`#memberSearchClear`); menu searches keep their `data-sclear` handlers. The in-menu search is the exception: it follows Dropdown / Search above (no border box, no hover, Ink icon in every state).

| State | Border | Leading icon | Text |
|---|---|---|---|
| Enabled | `--border-control` | Ink 650 `#4B4B53` | Placeholder |
| Hovered | `--hover-support` | Ink 650 | Placeholder |
| Focused | Primary 100, plus the shared focus ring | **Orange `#FC6300`** | Placeholder or value, orange caret |
| Filled (not focused) | `--border-control` | Ink 650 | Value in Ink |
| Disabled | `--border-control`, `--surface-100` fill (code, 2026-12-16; Figma shows `--surface-200`) | `--ink-subtle` | Value in Ink, placeholder as enabled |
| Error | Red 550 `#E50041`, plus error text below (Label/L2 Neutral, Red 550) | Ink 650 | — |

- The prototype goes Enabled → hover → Hovered → click → Focused → click → Filled. Its "mouse leave returns to Enabled" from Focused is a prototype shortcut; in code focus lasts until blur.
- The Input component has no clear button. ✅ Decided by you (2026-11-18): the clear button from Search field is kept, so no control is removed.
- 🧪 Error isn't wired for search, because a search query can't be invalid. The state is ready for other text fields.

🧪 Behaviour for code:
- The search filters the list as you type.
- ✅ Escape clears the search first (when it has text), then closes the panel (approved 2026-12-06, all search fields).
- ✅ The clear button is a real `<button>` with an accessible name and returns focus to the input (approved 2026-12-06, all page search fields).
- An empty result shows a "No results" row rather than an empty panel.

### Fields in code (2026-11-18)
✅ Every search, select and text field on Dashboard and Timesheets now follows the Selects, Inputs and Search specs above.

| Where | Element | Follows |
|---|---|---|
| Dashboard, Who's in/out | Member search (`.field-search`) | Search field |
| Dashboard, Who's in/out | Status tabs (`.tabs.tabs--full` in `.rail__seg`, `.count-badge` chips, green and yellow tints on the selected tab) | Tabs |
| Timesheets, list | Search `#search` (`.field-search`, `data-field-clear`) | Search field |
| Time off, requests and balances | Search `#reqSearch`, `#balSearch` (`.field-search`, `data-field-clear`) | Search field |
| Timesheets, filter menus and member picker | In-menu search (`.field-search--menu`) | Dropdown / Search |
| Dashboard, Locations, Groups and Schedules filters | In-menu search (`.field-search--menu`), count chip (`.menu__meta`) | Dropdown / Search, List Item |
| Timesheets, member detail | Timezone select (`.field-select`) | Dropdown field |
| Timesheets, member detail | Member picker (`.who`) | Dropdown field |
| Timesheets, member detail | Member list (`.who-opt`) | List Item, Avatar & Text |
| Timesheets, Export and Add manual time drawers | Selects, inputs, textarea (`.field`) | Dropdown field, input base |
| Both, clock-in panel | Selects, inputs, textarea (`.clock-dialog`) | Dropdown field, input base |
| Timesheets, hours filter | Hour inputs (`.hrs`) | input base |
| Both | Filter, period, date, page-size and add-filter triggers, and every `.menu` | Dropdown Selector, Dropdown (see Selects) |

What changed:
- **Fields:** 36px tall, padding 8 (search fields 8 / 12), radius 4, Slim value text in Ink, orange caret. Text is lifted 1px optically (see Inputs, Optical text centring): vertical padding is 7 / 9 in code, not 8 / 8.
- **Borders:** `--border-control` at rest, `hover-support` on hover, Primary 100 when focused or open. Focus also shows the shared 2+2px focus ring.
- **Text:** placeholders use Ink 400 `#949495`, not Figma's `#CBCBC7` (contrast). Field titles are 12/12 in Ink, 8px above the field.
- **Icons:** chevrons are Ink and point up while open.
- **Disabled select:** ✅ (user decision 2026-12-16) the rest look (`--surface-100` fill, `--border-control` border, no hover), `--ink` text and an `--ink-subtle` chevron.
- **Member list:** rows are 48px with radius 4; the selected row gets Support 100.
- **Fonts:** `select` and `textarea` now inherit the app font. The note field was falling back to monospace.

### Profile and organization menus
✅ Avatar trigger in the top bar, opening account and organization menus (list items, divider, Dropdown shadow).

### Time entry row
✅ Avatar, time, type chip, platform flag (mobile, web, browser extension, kiosk, desktop, message), contextual flags (offline, location, face recognition, break violation, auto clock-out, manual), activity and project chips, note, duration, edit and delete; a Deleted state.

✅ In member detail the entries are a table (`table.elist`) with a 48px header row: time entry (photo + time in one cell), type chip, flags, activity, project, note, duration, actions (hover-revealed `.row-acts`, see Tables). See Timesheets, Member detail.

✅ **Data rule:** two clock ins are never consecutive. After a clock in comes a break or a clock out (generator and entry form validation).

### Accordions
✅ Header plus rows. Used in other places, but no longer for Timesheets member detail (the Payroll tab uses `table.ptable` inside an `.entries` card, change history is a drawer).

### Time-of-day timeline
✅ In the concept it's built from plain shapes, not a library component:
- a 16px track in Support 200, with Activities & Projects colored segments and break segments in #CBCBC7;
- a split-time marker in Ink 750;
- an hour ruler (the "Dial"). By your decision the Dial is **built in HTML only**, with no Figma component.

Measurements are in SECTION-C-PROPOSALS.md, section 5.

### Stat cards
✅ `.stat-cards` grid of `.stat-card` in `shared/components.css` (promoted from Overtime `.ot-stat`, approved 2026-12-11; timesheet day totals moved onto it, approved by user in chat 2026-12-16). ✅ **Rule: every row of totals or summary figures above a table or list uses `.stat-cards` / `.stat-card`, with no local copies** (Overtime bank summary, timesheet member-detail day totals, and any similar block). Cards wrap by width (`auto-fit`, at least 200px each, sharing the row), so four cards sit in one row on desktop and stack on narrow screens; no container query (none is defined in the shell). Card: 1px `--border`, `--radius-card` (20px, as on Overtime per Figma; the exception alongside the dashboard), `--surface`, min height 118px, padding 14px top and `--space-5` elsewhere. Parts: `__label` (`--text-sm`, 20px line, `--ink-muted`, plain text; "(unpaid)" in parentheses where unpaid), `__value` (`--text-2xl`, 28px line, tabular numbers) with an optional `__unit` (`--text-md`, e.g. `10h` + `15m`), optional `__caption` (`--text-xs`, `--ink-muted`, one line with ellipsis, `.is-up` green / `.is-down` red), optional `__chart` with `__dot` (sparkline on the right; without it the caption takes the full width). A card without a caption drops the 118px min-height and shows only label and figure, optional `__go` title arrow link. The caption and chart are optional. An info mark sits only beside the figure, and only when it has a breakdown (a label/value list tooltip, e.g. Used this cycle → Time off, Paid). The old icon-tile variant (`.stat-card__icon`) and `.stat-card__value .sub` are removed. Used on Overtime bank and the timesheet member detail.

### Bulk selection bar
✅ `.bulk-bar` with `.bulk-bar__count` in `shared/components.css` (promoted from Timesheets `.ap-bulk`, approved 2026-12-11). A sticky pill that floats 24px above the bottom of the viewport while table rows are selected. The count ("4 selected ×") also clears the selection. Next to it are only the bulk actions that apply to the selection, each with its count at the end in parentheses ("Mark as paid (5)", "Approve (18)"; never "Mark 5 as paid", user decision 2026-12-16): positive `btn--positive` (Approve, Mark as paid), undo-type `btn--outlined` with the history icon (Reopen, Mark as due). Hidden buttons are `[hidden]`. The bar fades in and rises 12px when it appears (`--dur-slow`, `--ease-out`) and fades out and sinks when the selection clears (`--dur-base`): a transition on `[hidden]` with `display … allow-discrete` and `@starting-style`. While it fades out, the bar keeps its last labels (the render skips label updates for an empty selection). No motion under reduced motion. Used in Timesheets › Approvals and Overtime bank › Payouts.

### Label/value summary card
✅ In the concept it's built from plain frames, not a library component:
- bordered card (Support 250, 1px, radius 4) with 16px padding;
- titled groups of label/value rows, label left and value right.

🧪 To be composed in code from tokens.

### Hover-revealed add action
✅ A ghost icon button (Small, 20px) with a 16px plus. Decided by you:
- hidden at rest and shown on hover;
- hover darkens the icon to `ink-hover`, with no background.

🧪 Must also follow the Reveal-On-Focus Rule.

### Link button ("Go to…")
✅ Text link with a trailing 16px arrow-right, used in widget footers ("Go to time off", "Go to locations"). Dashboard widget titles (Tracked hours, Locations, Top 10 projects, Top 10 activities) are links instead (user decision 2026-12-11): the whole title is an `<a class="title-go">` inside the `h2`, with a 20px arrow-right 8px after the text that tilts 45° up-right on hover and keyboard focus. Tracked hours' title and period controls (`.clock__period`) have their own grid row (`period`) directly above the chart card, 40px below the row above and 16px above the card, so they read with the chart rather than with the clock or Who's in/out (user request 2026-12-11). In the Upcoming title, "time off" links to Time off › Calendar and "holidays" is a button that toasts "Holidays aren’t part of this prototype yet." (`.title-link`: inherited type, 1px `--border` underline that turns `currentColor` on hover). Decided by you:
- text and arrow are `ink` (black) at rest, not grey;
- hover shifts to `ink-hover`, and the arrow nudges 2px right;
- no underline, no background.

### Confirm dialog
✅ (approved by user in chat 2026-12-17: the shared pattern for delete confirmations) `.drawer--confirm`, a variant of `.drawer` in `shared/components.css`, opened with the shared `showDrawer`. A centered panel (480px, `--shadow-pop`) over the scrim, `role="alertdialog"`. The question is the title and carries the item's context ("Delete the screenshot taken on Mon, 16 Nov at 10:04 am (GMT+0)?"). The body may have a lead line ("Do note that:", `.confirm__lead`) and a bullet list (`.confirm__list`). The footer has Cancel (`btn--outlined`, focused on open) and the destructive action (`btn--destructive`, "Delete"). No dividers between head, body and footer. It fades in and out (`--dur-base`, no motion under reduced motion). Esc, the scrim and the close button dismiss it. After the destructive action a toast confirms it ("Screenshot deleted.") with Undo. 🧪 When to confirm: ask first when the deletion notifies others or the user cannot rebuild the item (screenshots); a deletion that needs a logged reason (time entries in Timesheets) uses the same dialog titled "Reason for delete" with a lead line and a required Reason textarea (`.field textarea[aria-invalid="true"]` gets the red border, error "Add a reason to delete this entry." in `.form-error`); the reason is logged in Change history. Reversible, low-impact removals stay undo-only: act at once and show the Undo toast. First used in Timesheets (`#shotDialog`, `#deleteDialog`).

### Shared small parts
✅ Avatar (image, initials, icon), tooltip, divider, online dot, scroll bar, progress bar, search field and input atoms.

**Icons.** ✅ One inline SVG sprite in `shared/icons.js` (109 `i-*` symbols, injected as the first element of `<body>`, id `ds-icons`). Use `<svg class="i" aria-hidden="true"><use href="#i-name"/></svg>`. Sizes in `shared/tokens.css`: `i` is 20px, `i-16` is 16px. Pages do not carry their own sprites. Where earlier variants conflicted (`i-pause`, `i-moon`, `i-history`), the Timesheets and Time off drawing is the one kept. Figma icon names (`icon / search`) map to these symbols. The Tracked hours stat tiles use filled Figma icons (UI Concept, 2026-12-10): `#i-hours-worked`, `#i-hours-break`, `#i-hours-overtime`, drawn as `fill="currentColor"` paths on the 20px grid. ✅ `#i-check`, `#i-x`, `#i-chevron-down/up/left/right`, `#i-plus` and `#i-minus` use the Figma UI Concept glyphs (approved by user in chat, 2026-12-16): `viewBox="0 0 16 16"`, 1px stroke, butt caps. The tick weight of `#i-check` comes from `var(--i-check-w, 1)`; checkboxes (`.box .i` in `shared/shell.css`) draw it at 10px with `--i-check-w: 1.6` (a 1px tick). ✅ A checked or indeterminate checkbox is filled `--primary` with a white tick or dash (Figma UI Concept `icon / checkbox` 6574:73729; user request 2026-12-16; `.check`, `.menu__opt` and `.format` boxes).

**Member list.** ✅ (approved by user in chat 2026-12-11) The Dashboard "Who's in/out" rows are shared and reused by the Live locations Members Board; styles live in `shared/components.css` ("Member list"), not `dashboard/dashboard.css`. Parts: `.members` list, `.member` row with avatar and status dot (`.member__av`), `.member__text` (`__name`, `__meta`, `__you`), `.empty`. Optional parts: `.member--btn` (selectable row; `aria-pressed="true"` shows the bordered state), `.member__chips`, `.member__side` (`__when`, `__time`). Live locations has no location filter (user decision): the Members Board always lists every member, and clicking a location pin only zooms the map to that geofence.

**Number field.** ✅ (approved by user in chat 2026-12-11, "make it a component and always reuse it") Every number input uses it; never a bare `<input type="number">`. `shared/num-field.js` (`JibbleNum.html(attrs, label)`, `JibbleNum.enhance(input)`; load after `dropdown.js`, also in `CLASSIC_SCRIPTS`) with `.num-field` / `.num-step` in `shared/components.css` (moved from `timesheets.css` `.field--num`). Native spinner hidden; two square step buttons, − then + (`i-minus` / `i-plus`, 16px icons, 36px wide, full field height), sit inside the right edge, each split off by a 1px `--border-control` divider; hover fills `--surface-100` (changed by user in chat 2026-12-16, replacing the sort chevrons). A delegated click on `[data-num-step]` calls stepUp or stepDown, fires `input` and keeps focus. The step buttons are mouse-only (`aria-hidden`, `tabindex="-1"`); the keyboard uses the input's own arrow keys. An empty input starts at its `min`, else 0. Used by the Overtime bank (Adjust hours, Add TOIL hours).

**Tooltip.** ✅ Shared `.tooltip` (padding 6px 10px, `--z-tooltip`). ✅ Icon-only buttons on every page get it (`#iconTip`, `shared/topbar.js`, 2026-12-11) from their `title` (else `aria-label`): 400ms hover delay, immediate on keyboard `:focus-visible`, native title held back while shown, flips above near the bottom and clamps to the viewport. ✅ Tooltip text is short and generic, never row-specific (user decision 2026-12-16): "Adjust overtime bank", "Approve", "Mark as paid", not "Adjust Devon Miles’s overtime bank". Put it in `title`; the `aria-label` keeps the row context for screen readers. Only controls up to 64px; opt out with `data-no-tip`. `data-hint="…"` asks for this tooltip on any control, text or not (the Dashboard title links: "Go to locations", "Go to timesheets", "Go to projects", "Go to activities"). `[data-tip]` elements keep their own page tooltip. Dashboard chart tooltip uses it with the modifier `.tooltip--chart` (`dashboard/dashboard.css`): medium-weight title, series rows with a 6px color swatch, text `--on-dark-2`.

**Tags.** ✅ Status labels (`.tag` and its variants, including request statuses `.tag--pending`, `.tag--approved`, `.tag--rejected`, `.tag--cancelled`; and timesheet period approval statuses `.tag--st-open`, `-progress`, `-approved`, `-reopened`, no dot, since a dot marks only live states; moved from `timesheets.css` on 2026-12-06) live in `shared/shell.css` ("Tags: status labels"), not `components.css`, and stay there. All three product pages now load `shared/components.css`. Screens do not redefine them. `.count-badge--warn` is in `shared/components.css`. ✅ Outlined status chip `.tag--line` (shared modifier, approved 2026-12-11): no fill, 1px inset ring at 16% of the text color, regular weight, 12px line height; `.tag--pending` and `.tag--st-progress` use `--ap-orange`. Use as `tag tag--line tag--<status>`; used on Dashboard time-off cards, the Overtime bank Payouts status (`.tag--line.tag--due` in `--ap-orange`, `.tag--line.tag--paid` in `--green-text`, outlined only, in `shared/shell.css`), the Timesheets Approvals Status column and the Time off Requests Status column (`tag tag--line tag--<status>`, 2026-12-11). ✅ Dot tags (`.tag--ongoing`, `.tag--break`): PolySans sits low in its line box, so the label is lifted 2px (`padding-bottom: var(--space-1)`) and the 6px dot is translated back 2px; both sit on the pill's midline.

## Do's and Don'ts

### Do:
- **Do** keep Jibble's name, logo, and terminology. ✅ (PRODUCT.md)
- **Do** use placeholder or clearly illustrative data only. ✅ (PRODUCT.md)
- **Do** design a missing component directly in code, following these foundations. Don't wait for Figma. ✅ (PRODUCT.md, Design Workflow)
- **Do** record each component decision alongside its code, and update this file when a component reaches Approved in code. ✅
- **Do** add new icons to `shared/icons.js`; never inline a sprite or `<symbol>` in a page. ✅
- **Do** use a token for any value that has one. `npm run lint:tokens` (`tools/lint-tokens.mjs`) fails on CSS outside `shared/tokens.css` that uses a raw value equal to a token, and warns on raw values with no token. `calc()` arithmetic is exempt, and `#000` or `#fff` inside `color-mix()` is allowed. A line carrying `/* ds-allow: <reason> */` (reason required) is skipped by the linter, for geometry or optical one-offs such as sidebar collapse, panel widths and control-height padding. It checks scripts too (`.js`/`.jsx`: inline `style="…"`, React style keys, quoted hex colors), so chart and template styles use tokens or CSS classes. ✅
- **Do** add tokens and components when a screen needs them, and put reusable parts here rather than in one screen. ✅
- **Do** reference tokens by their Figma names while Figma is still the reference, so design and code stay traceable. 🧪
- **Do** extend the concept's visual language consistently when a new component or state is needed (Overview, How to extend it). ✅
- **Do** make every layout work across 1040 to 1920 px, following the responsive foundations. ✅

### Don't:
- **Don't** fabricate customer data, metrics, testimonials, or benchmarks. ✅ (PRODUCT.md)
- **Don't** migrate the whole Figma library upfront. ✅
- **Don't** treat the initial migration record as a whitelist. ✅
- **Don't** treat a Figma component as final once its code is approved. The code wins. ✅
- **Don't** redesign the sidebar or top bar's appearance, structure or navigation arrangement. Adapt their layout only as the supported widths require. ✅
- **Don't** hide a control, column or piece of information to make a layout fit, and don't let the page scroll horizontally. ✅
- **Don't** change what a feature does to suit a visual. Behavior comes from the live product, and conflicts are flagged, not silently resolved (PRODUCT.md, Functional Fidelity). ✅
- **Don't** put screen-specific layouts or scenarios in this file. They belong in surface briefs. ✅
- **Don't** ship interactive controls without a visible focus style. 🧪
- **Don't** touch the Figma Archive page (marked "DO NOT ENTER"). 🧪 Inferred from its name.

## Open questions (system-wide)

Screen-level questions are in the surface briefs. Decisions already made are recorded once, in PRODUCT.md, Decisions.

**Resolved** ✅ (not repeated here): visual direction, shell scope, responsive range, who approves.

**Still open**
1. ❓ A shared focus style and a shared selected/current state, both to be designed in code.
2. ❓ PolySans webfont availability and licensing for the HTML build.
3. ❓ Contrast audit (orange text, faint timeline ticks, Slim at small sizes).
4. ❓ A spacing scale and dark mode.
5. ❓ How sidebar collapsing behaves in the live app, and what a collapsed sidebar looks like (it is not drawn in Figma).
6. ❓ Top bar ladder, step 3: moving "Last out …" into a tooltip at the narrowest widths (see Layout).
7. ❓ Whether content has a maximum width at 1920.
8. ❓ Where per-component decision notes live next to the code, and whether Figma is kept in sync once code becomes the source.


## In code (2026-11-18)

Timesheets (`timesheets/`) and Dashboard (`dashboard/`) are built. Their shared shell and controls now live in `shared/shell.css`: sidebar, top bar, tabs, clock control, buttons, and tabs (view switching and form pickers; one animated pill per `.tabs` that slides to the selected option, `shared/seg-pill.js`; user request 2026-12-10), filter pills, menus. Tokens are in `shared/tokens.css`. Status of these components: **In code**, under review.

New in code with Timesheets (gaps designed from the concept language):
- ✅ **Cell add button** (user decision 2026-12-11): hovering or focusing a past/today day cell (Weekly, Monthly) shows `.cell__add`, the same control as Time off's calendar `.cal__add`: 24px white circle, 1px `--border-control`, 14px plus, 6px from the cell's top-right; it opens "Add manual time entry" for that member and day. Future days have none.
- **Weekly member table.** A real `<table>` with sortable headers (`aria-sort`). Day cells are links into the member's day. Member names in grids do not underline on hover. Chips and hours form one vertically centred stack in the cell; only the day cell has hover. Member and Total columns are pinned, with no scroll shadows (removed 2026-12-11, user decision; applies to every table). Member 302→240px, Total 140→100px, day floor 112px. The pager (`shared/components.css`) hides the page buttons when there is one page, and the page-size control stays right (`.pager__size`, `margin-left:auto`). The Approvals action column is 148px so Reopen keeps 24px right padding.
- **Scope switch and period controls.** Organization / Managed by me sits in the same row as the period controls on Timesheets and Approvals. "Personal" is removed.
- **Approvals bulk bar.** A sticky floating pill at the bottom of the viewport. The in-progress note is removed. Padding is 8px all round. The count is a ghost pill button (`.bulk-bar__count`, "18 selected" plus an x icon) that clears the selection; there is no separate "Clear selection" button. Every row has a checkbox; Open, Reopened and Approved rows are selectable, In progress rows get a disabled one. The header select-all is disabled when nothing is selectable; when no row is selectable at all (for example the current week, all In progress), the checkbox column is hidden (`.grid--ap.is-nocheck`). The bar shows "Approve" and/or "Reopen" (outlined, history icon) depending on the selection; a mixed selection labels each with its count ("Approve (18)", "Reopen (6)") and each acts only on its rows. Disabled checkbox: `.check input:disabled + .box` in `shared/components.css` (no fill, --border-control border). The "More filters" menu is right-aligned to its button (`.menu.is-right`, `role=dialog`) and has no "Clear selection" footer. Each extra filter is a checkbox `menu__opt` row (as in multi-select lists); each tick adds or removes its chip at once, with no footer and no Apply (user decision 2026-12-14); unticking clears the filter's values, and the menu stays open. Filters added this way have no remove (x) control, render with a chevron like the others, and are reset by "Clear filters".
- **Member timesheet Screenshots tab.** ✅ (user request 2026-12-17, Figma 6609-107118) A detail tab under the day strip (`#days` sits above the tab panels). One row per hour: a dot and line rail, the hour label, six 10-minute slots (`.shots`, `.shot`, `timesheets/timesheets.css`). Card states: image, `.shot--empty` (nothing captured), `.shot--note` ("On break", dashed), `.shot--note.shot--deleted` ("Screenshot deleted", red). Each card shows its time (`.shot__time`). On hover or focus-within the card dims with a #00000080 overlay and reveals the delete button (`.shot__del`, an outlined 28px `round-btn round-btn--outlined` with `#i-trash`, 4px from the top-right corner; the time chip (20px pill, 1px `--border-control`, 4px from the left and bottom edges, label lifted 2px) stays above the dim; `title="Delete"`, the screenshot's time only in `aria-label`). The delete button has no focus ring (user decision 2026-12-17; it only shows on hover or focus). Delete opens the Confirm dialog. ✅ A click on a capture (the card is a `.shot__open` button) opens it full screen as in Hubstaff (user request 2026-12-17; `#shotViewer`, `.viewer` in `timesheets/timesheets.css`): near-black backdrop at `--z-drawer`, the capture as large as the screen allows (1920px source in `assets/full/`) between two 96px gutters with plain arrow buttons (`#i-arrow-left/right`), "N / M" top left, a plain close (x) top right, and a caption over the bottom of the capture ("Amara Okafor at Mon, 16 Nov, 8:21 am GMT+0"). ← → step through the day's screenshots; Esc or a click on the backdrop closes; focus is trapped and returns to the capture last shown.
- **Member detail.** ✅ (2026-12-11, user decisions) Under the day strip: a row of four shared `.stat-card`s (`.stat-cards day-totals`, see Stat cards: Tracked hours, Worked hours, Breaks with "(unpaid)" after the label, Auto deductions; label and figure only, no caption (user decision 2026-12-16); figures as `10h` + `15m` unit), then the entries as a table (`table.elist`, rendered by `renderEntries` in `timesheets/timesheets.js`, styled by `.elist*` in `timesheets/timesheets.css`; Figma "time entry row"). The header row is 48px, regular weight, `--ink-750`, 14px. Columns: "Time entry" (48px photo and the time side by side in one cell, 12px gap; 48 + 68 + `--pad`), Type chip 116, flags 108, Activity 12%, Project 12%, Note (remaining width), Duration 64 (right-aligned), actions 60 + `--pad`. Body rows are 80px; cells pad 16px vertical / 12px horizontal, with the outer edges at `--pad`. `--border` dividers, hover `--surface-100`, min-width 780 with horizontal scroll (the list layout drops it). The photo is a per-punch selfie when the entry is face-verified (`JibbleAvatars.selfie(name, rowIndex, 48)`, cycling through the member's 3 shots so neighbouring rows differ; members without selfies get their profile photo re-framed per row via `.elist__photo--v1…v3`), else a `--surface-150` placeholder with the person icon. Flags sit in their own column (existing icons, 6px gaps) so they line up across rows. Activity and project are separate columns: activity is a colour chip (`.dd-chip--color`), project the shared grey project chip (`.dd-chip--grey`, user request 2026-12-11); both truncate with an ellipsis when the column is narrower than the name (full name in the title tooltip). The note is 14/18 `--ink-650`, one line with ellipsis and a tooltip. Actions reveal on row hover. Deleted rows dim to .45 and show the Deleted tag in the actions column. The weekly "Tracked hours" card under the table is removed. The `.info` card uses `--radius-card`, like the tables (16px padding). `.detail__side` is only a column holding two separate cards, the member picker `.who` and the `.info` card; it has no background, border or padding itself. The day strip (`.days`) matches the shared tabs: `--surface-150` track, 2px inset, `--radius-md` track and `--radius-sm` days, white selected day with no shadow. Tabs (Time entries / Payroll / Screenshots) are in the top bar. Screenshots is out of this prototype but looks like a normal tab (not disabled, user decision); it carries `data-proto="off"`, is skipped by arrow-key roving, and clicking shows the toast "Screenshots aren't part of this prototype." and the /screenshots route falls back to Time entries. The side column member header (`.who`) is its own bordered card and a dropdown selector: 72px min height, 1px `--border`, `--radius-card` (20px), padding 16/12, 40px avatar with status dot, name 16/20, meta 12/16, 16px chevron-down (`.who__chev`) that flips when open; hover and open borders use `--hover-support`. Panel text: titles 14px, labels and values 12px, with dividers between info groups. "View all timezones" is removed. Payroll hours appear only in the Payroll tab and the side panel summary, not on the Time entries tab. The Payroll tab has no panel heading (`.panel-head` removed); it is the default table: an `.entries` card holding `table.ptable` (`renderPayrollTab`), 48px header (Overtime, then Mon to Sun, no total column). Day headers and values are centred and use the weekly grid's `.day-h` + `.day-n` badge (today filled `--primary`, future days `--ink-subtle`). Rows are 56px, cell padding is 12px with `--pad` edges, dividers are `--border`, hover is `--surface-100`. Future days stay empty: approved time off counts toward payroll only once the day has passed (`payroll()`). The first header cell reads "Overtime". Rows: Daily, Daily double, Rest day, Public holiday, Time off (no "OT" suffix, no Regular hours row), then Payroll hours last as the total row, whole row `--ink` and `--weight-medium` (user, 2026-12-11). Regular hours are defined in PRODUCT.md, decision 8. The Tracked hours group, `.tcard`, `.kv--week` and `.wk__*` no longer exist. Week stepping is only via the top date stepper. Change history is an outlined `btn--36` "Change history" button beside the ink "Add manual time" that opens a drawer (`#historyDrawer`), not an accordion.
- **Dashboard.** The "Your day" time-of-day timeline is removed from the clock card. The clock card is a dark banner (`.card.dark` on near-black `--surface-dark` #15181A with a `--border-dark` #2C3033 hairline, 20/24 padding): `--text-4xl` timer with `--text-xl` seconds, then "Tracked today" (clocked out) or the activity and project chips (clocked in), actions right-aligned and vertically centred (Figma 6408:69811, 6408:67468). Clocked in: Switch (renamed from "Swap activity", user decision 2026-12-11; also the top bar Switch and the panel title); the top bar Switch uses the same `#i-switch-activity` icon, since it is the same action in compact form, and the top bar Start break uses the card's `#i-pause-fill` (not the coffee cup) is `timer-btn--switch` with the filled `#i-switch-activity` icon, Start break (`.timer-btn--break`) is solid `--yellow` with white text and `#i-pause-fill`, Clock out is red; on break, End break is `timer-btn--clock-in`. ✅ Timer (user decision 2026-12-11): it counts the current stretch from zero, since the latest clock in (in, resume, switch, end break) while working and since the break start while on break; clocked out it shows today's total. Subline: "In since 9:00 am · 3h 12m today" or "On break since 11:40 am · 3h 12m tracked today". On a break the widget shows no activity or project chips; its actions are Resume (last activity and project), End break and Clock out. Action buttons use optical padding (2026-12-11): icon and label buttons 12px left and 18px right with a 4px icon gap (the icon's own air makes it read ~8-10px, tighter than the outside), Resume 11px left and right (+1px border), so the chips sit 12px from the right, the same as from the top and bottom (user decision 2026-12-14); button labels sit 1px higher (`.clock__lbl { top: -1px }`) to centre optically on the icon. Resume always shows both chips: an unset activity or project reads "No activity" / "No project" (`resumeContent()`, shared/clock-panel.js). The top bar Resume (`.timer-btn--resume.timer-btn--36`, also the Switch slot on a break): 5px left and right, 2px gap, so chips sit 6px from the top, bottom and right (user decision 2026-12-14), and the glyph ~6px before them (inside never wider than outside). The clock card's sub line is 12px (`--text-xs`). Project chips (`.chip--project`, `.dd-chip--grey`, and their dark clock-card versions) have no visible border (transparent 1px, so heights don't change; user request 2026-12-11). "Tracked hours" is a title link to Timesheets (see the link-with-arrow note). The Who's in/out title uses the standard title line-height so it aligns with other widget titles. Inside `.clock` the activity and project chips and the Resume button have dark variants (`dashboard/dashboard.css`), and the focus ring offset uses `--surface-dark`.
- **Dashboard, Upcoming time off & holidays.** ✅ Items are bordered cards (`--border`, `--radius-xl` 12px, 8px gap). Request cards read pending and approved requests from the shared Time off store (`window.JibbleTimeOff`, from today, plus holidays) and are clickable through an overlay `.event__hit` button that opens the Time off request detail drawer, with card hover and focus styles in `dashboard/dashboard.css`; holiday cards are not clickable (approved by user in chat 2026-12-11).
- **Dashboard, Top 10 and map.** ✅ Top 10 (user request 2026-12-11): one 32px horizontal bar split into segments by share of tracked time (`.segbar`, dashboard/widgets.jsx `BreakdownBars`), 2px gaps, `--radius-md` corners, each project or activity in its own colour (10 of each in the sample data; extra ones use a 50% tint of a palette colour); a legend below (12px swatch, 14px name, wrapping, no row gap). The two widgets run full width, one under the other. No totals or hours on the widget. Hovering a segment or legend item, or focusing the item, highlights the pair (`--surface-150` on the item), dims the rest to 35% and shows the chart tooltip: name, duration and share; above the segment, or below the legend item when the item is hovered or focused. Locations map markers are count circles (clocked-in count, grey at 0) with a name pill; they are not clickable (no popup, user decision 2026-12-11).
- **Hover-revealed add action.** Shown on cell hover and on focus-within (Reveal-On-Focus Rule).
- **Period stepper.** `.stepper` in `shared/components.css`, 4px gap between its controls. Its range button uses tabular digits (width stays put while stepping) and 10px right padding by the chevron instead of 8px, since a tabular leading "1" adds ~2px of air on the left (approved by user in chat, 2026-12-11). The Overview range trigger (`#rangeBtn`) uses the shared `createDatePicker` with a trailing chevron; the Approvals week range (`#apRangeBtn`, in a `.filter > .filter__btn`) uses it too, picking the week containing the chosen date, max today; the member detail range (`dRangeBtn`) still uses the older custom `buildCal` popover.
- **Monthly timesheet grid.** ✅ (user decision 2026-12-11) The weekly grid in compact form: same cells (duration, live dot, red overtime moon), same `Mon 16` headers, member and Total columns sized as in Weekly; every day column is a fixed 84px (the narrowest that fits the "Rest day" chip whole; the moon + time pair is centred) and the table scrolls sideways. Days off show the same chips as Weekly (Rest day, Vacation Leave…); a chip wider than the column is clipped with "…" (`.cell .tag` max-width), and the cell's `aria-label` keeps the full name. Day columns don't sort. The heatmap tiles and their Legend are retired. The range button opens a month picker (`createDatePicker` `mode: "month"`).
- **Calendar popover.** The selected period is a grey band, and today is orange text (`--primary`), like every calendar (user decision 2026-12-11).
- **Hours filter menu.** ✅ (user decision 2026-12-14) No comparison options: one row, "[From] – [To]": two clearable duration fields sharing the row width (flex 1), with an en dash between. Their empty states say what empty means: From shows `00:00`, To shows the longest timesheet of that kind in the period (members in scope, no filters), e.g. `34:58`. Each takes a plain number as hours (`10`, `10.5`, `10,5` = 10h 30m) or `h:mm` (`10:30`), is stored and compared in minutes, and shows `hh:mm` when reopened; no number stepper (user decision 2026-12-14; an x-circle clear, `.field-search__clear.hrs__clear`, sits at the right edge while the field has a value; no unit suffix). ✅ Under the fields, a range slider with a histogram (user request 2026-12-14; `.hslider` in `timesheets/timesheets.css`): 28 bars show how many members (in scope, this period, no filters) fall in each slice of 0 → the longest timesheet, bar height ∝ √count with a 4px minimum for any non-empty slice (so small groups stay visible), bars inside the range in `--primary`, the rest `--border-control`, sitting on a 2px track filled `--primary` between the thumbs. Two native `input[type=range]` share the track (two keyboard- and screen-reader-operable sliders, 15-minute steps, `aria-valuetext` like "7h 30m" / "No maximum"); 20px white round thumbs with `--border-control` and `--shadow-raised`. Thumbs and fields stay in sync both ways; left thumb at 0 empties From, right thumb at the max empties To; thumbs can't cross. Changes apply with the same 0.5 s delay. Empty From means 0, empty To means no upper limit; both empty means no filter. Matching is inclusive. Chip: `10h 30m – 12h 45m`, `≥ 10h` or `≤ 45m`. Unreadable input or From above To shows an inline error and doesn't apply. Then a separator and the two Exclude checkboxes, disabled until a field has a value, and Clear selection only, shown once the filter has applied (after the table updates), not while typing (`[data-clear-js]` on the menu opts it out of the shared CSS footer rule). Menu min-width 288px (`.menu--hours`, `timesheets/timesheets.css`).
- **Time off Requests table and export.** ✅ (user decisions 2026-12-11) Policy names carry no colour dot (table and Policy filter menu). Rows have no note or half-day sub-lines. The amount column is "Duration" ("5 days", "0.5 days"), not "Days", since time off can be hourly. Export isn't part of this prototype (user decision 2026-12-11): every Export button (Timesheets, Time off Requests, Overtime bank), labelled "Export XLSX" on all pages, only shows the toast "Export isn't part of this prototype."
- **Right-side drawer.** 480px, with scrim, focus trap, and Escape to close; focus returns to the trigger. Used for Export, Add manual time and Change history. ✅ The Time off request detail drawer is shared (the add and edit drawer stays on the Time off page) (`shared/time-off-detail.js`, `JibbleTimeOffDetail.mount({ drawers, onEdit, avatar })`, with `drawers()` and `toast()` helpers); their detail styles (`.det-*`, `.kv-list`, `.mem__*`, `.pol`, `.dot`, `.btn--approve`, `.btn--destructive-outlined`, `.spacer`) live in `shared/components.css`, not `timeoff/timeoff.css`. In the drawer the status is `tag tag--line tag--<status>` (same as tables and cards), the Policy row is plain text with no colour dot, and the balance line bolds "N of M" (2026-12-11). ✅ Reject is a negative action: red text with an x icon, `.btn--outlined.btn--destructive-outlined` in the drawer and `.btn--outlined.btn--destructive-outlined.btn--icon` (icon only, x) for the Requests table row button (user decision 2026-12-17). Dashboard upcoming request cards open the same detail drawer. ✅ Popover variant (approved by user in chat 2026-12-11): a Time off calendar chip opens the same detail as `.drawer.drawer--pop` beside the chip instead of the side drawer (`JibbleTimeOffDetail.open(id, ret, anchor)`, placed by `place()` in `shared/time-off-detail.js`; styles after `.drawer__foot` in `shared/components.css`): 380px wide (max viewport minus 16px), `--shadow-pop`, compact paddings, `menu-in` enter and `menu-out` exit, and a transparent `.scrim.is-clear` that still closes it on an outside click. Without an anchor, `open` uses the side drawer. ✅ Pending calendar chips (`.ev--pending`, `timeoff/timeoff.css`) have a dashed outline; the Approved/Pending legend under the calendar is removed (`.cal-legend*` deleted). Time off accepts `?edit=<id>` to open the edit drawer (approved by user in chat 2026-12-11). ✅ Background is white (`--surface`), not `--surface-150` (`.drawer` in `shared/components.css`). Convention for all side panels, including the clock-in panel (`.clock-dialog` in `shared/shell.css`); approved by user in chat 2026-12-08. ✅ Every side panel header has a 1px bottom stroke, `border-bottom: 1px solid var(--border)`, matching the footer's top border (`.drawer__head` in `shared/components.css`; the `.drawer--pop` popover has no header or footer stroke and leaves out the Working days row and the balance box (`.det-bal`); in the popover, Edit is a 28px round button beside Close (`.det-edit`), the footer keeps only Reject and Approve for pending requests and is hidden for approved ones (no Cancel time off), user decisions 2026-12-17; `.clock-dialog__head` in `shared/shell.css`; approved by user in chat 2026-12-16). ✅ The close button (`.drawer__close`, `.clock-dialog__close`) is 28×28 with a 14px icon and 2px block margin, so it stays centred on the 32px title line (user decision 2026-12-16). ✅ The header has no min-height; padding is 16px top and bottom, 24px sides, so it is 65px tall with the stroke (user decision 2026-12-16). ✅ Body and footer share the header's 24px side padding so the title, fields and buttons line up; the body has 20px top and bottom (`.drawer__body`, `.drawer__foot` in `shared/components.css`; user decision 2026-12-17). `.drawer--pop` keeps its own compact paddings.
- **Toast.** Deep Ink, with an optional Undo. ✅ Destructive actions that were confirmed in a Confirm dialog still offer Undo in the toast.
- **Entry row type chip.** Outlined: Clock in green, Break yellow, Clock out grey. Platform and flag icons carry tooltips.
- **Account and organization menu.** 272px, shared by both pages through `shared/account.js`. Arrow keys move through it, Escape closes it and returns focus, and it stays inside the viewport.
- **Selected state.** The current page is an orange outline on primary-25.

Design system foundations (2026-12-04, approved by user in chat): additive token groups in `shared/tokens.css`, new `shared/motion.css` and `shared/layout.css`, and a living reference page at `/system/` (`system/index.html`, `system.css`, `system.js`) that reads tokens live. Existing tokens are unchanged. Step 5 (approved by user in chat): about 840 raw values in `shared/shell.css`, `shared/components.css` and the dashboard, timesheets and time off CSS were replaced with exact-equal tokens (font-size, weight, z-index, spacing, radius, durations, easings, four shadows, scrim), with computed styles verified identical. Those three pages now load `shared/motion.css` and `shared/layout.css`; simple stacks and clusters use the layout primitives (2026-12-06); page keyframes `pulse`, `grow`, `growx` stay local because no shared keyframe matches them. Raw values with no matching token remain as warnings, and the open decisions are listed in `DESIGN-SYSTEM-PLAN.md`. Plan: `DESIGN-SYSTEM-PLAN.md`.

Decisions recorded:
- ✅ **Initials avatars are coloured (organisation avatars only; member avatars are photos).** Each avatar gets one of the eight Activities & Projects colours, picked by a hash of its initials so the same person always gets the same colour (`shared/avatar-colors.js` sets `data-c` 0-7 on `.avatar`; `shared/shell.css` maps each to a 16% tint of the colour on white as background and a 70% mix with black as text).
- **Orange text and accents on white use `--primary` (`#FC6300`).** The deeper `#C24C00` / `--primary-text` was removed from `shared/tokens.css` (user decision 2026-12-16: no brown). The user accepted that orange text on white is below 4.5:1. Do not reintroduce a second text orange.
- **Text inputs use the shared 2+2px focus ring,** like every other control.
- **Font.** Inter remains the stand-in for PolySans (open question 2).
