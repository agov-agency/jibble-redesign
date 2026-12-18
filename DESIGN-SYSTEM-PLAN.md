# Design system in code: audit and plan

Started 2026-12-04. Goal: every page is assembled from `shared/` (tokens, motion, layouts, components), and the system can be viewed and edited in the browser at `/system/`.

## Component naming

Use Title Case for catalog headings and variant names. Use a singular name for a single control, such as Timer Button. Keep collective labels such as Tabs and Icons. Keep product copy in sentence case.

Use lowercase CSS class names with hyphens. Write elements as `block__element` and modifiers as `block--variant`. Name variants by role or action, and use pixel values for size modifiers. Keep display labels separate from selectors and token names.

| Component | Variant | Example classes |
|---|---|---|
| Button | Primary | `btn btn--primary` |
| Button | Destructive Text | `btn btn--destructive-text` |
| Round Button | Outlined | `round-btn round-btn--outlined round-btn--28` |
| Timer Button | Clock In | `btn timer-btn--clock-in btn--48` |
| Timer Button | Switch | `round-btn timer-btn--switch` |
| Count Badge | Default | `count-badge` |

## Audit (CSS of `shared/`, `dashboard/`, `timesheets/`, `timeoff/`, 1,672 lines)

| Area | Found | Verdict |
|---|---|---|
| Colors | All brand/neutral/status colors are tokens. 42 hex literals remain outside `tokens.css`, mostly `#000`/`#fff` in `color-mix()` and ink-alpha shadows/scrims (`#07071740`, `#07071714`). One stray: `var(--orange, #F27D2C)`, a token that does not exist. | Good base. Add alpha/overlay tokens; fix `--orange`. |
| Type | 11 font sizes. Real scale: 12 (73×), 14 (37×), 16 (14×), 20, 24, 28, 48. Off-scale: 13 (9×), 15, 22, 10 (below the 12px minimum). 9 line heights; 4 weights (300/400/500/600). | Tokenize the 7-step scale; 13/15/22/10 to be migrated. |
| Spacing | Gaps cluster on 2, 4, 6, 8, 12, 16, 20, 24, 32, 40. One-offs: 3, 10, 28. No scale token except `--pad`. | Scale added (`--space-*`). DESIGN.md asked to build it from real values; this is that. |
| Radius | 4 (`--radius`), 6, 8, 12 (`--radius-card`), pill, 50%; plus stray 1, 2, 20. | Add `--radius-sm/md/lg`. |
| Elevation | 1 token (`--shadow-dropdown`); 4 more shadows hard-coded (selected tab/seg, drawer, popover, map). | Tokens added: `--shadow-raised`, `--shadow-pop`, `--shadow-panel`. |
| Z-index | 13 raw values (0–95) spread across files. | Named layers added (`--z-*`). |
| Motion | 10 durations (.08s–.24s, `.15s` 47×), 3 near-identical custom curves + `ease`. 14 page-specific keyframes. Reduced motion handled ad hoc. | Tokens: 4 durations, 3 easings. Shared keyframes + reduced-motion in `shared/motion.css`. |
| Layout | No layout primitives; each page builds its own flex/grid (`.bar`, `.grid`, `.stats`…). | `shared/layout.css`: stack, cluster, grid, sidebar, split, center. |
| Components | Shared: btn, round-btn, icon-btn, link-btn, tabs, seg, filter, menu, dd, dp, box/check, field, field-search, tag, chip, avatar, pager, drawer, toast, tooltip, state. Page-local but generic: `.tag--approved/pending` (timeoff **and** dashboard), `.count-badge--warn`, `.kv`, `.legend`, `.card`/`.widget`, `.tbl`/`.etable`. | Promote the duplicated ones in step 3. |
| Icons | SVG `<symbol>` sprite is pasted into each page (33/54/52 symbols). | Move to one `shared/icons.svg` in step 3. |

## What changed now (steps 1–2, additive, no screen affected)

- `shared/tokens.css`: new groups for type, spacing, radius, elevation, z-index, motion. Existing tokens untouched.
- `shared/motion.css`: shared keyframes (`ds-*`), enter/exit utilities, reduced-motion.
- `shared/layout.css`: layout primitives (`l-*`).
- `/system/`: the living design system page. Colors and tokens are read from the loaded CSS, so the page never drifts from code.

Existing pages don't load `motion.css` / `layout.css` yet and still use their raw values; nothing on them changes.

## Done since
3. ✅ Components: `/system/` with pages, TOC, state toggles and size tabs; unified disabled states; status tags in `shell.css`; one icon sprite in `shared/icons.js`.
4. ✅ Token editor: "Edit tokens" in the `/system/` sidebar. Edits preview live on every component, drafts survive a reload, Save writes only the changed values into `shared/tokens.css` (comments kept) through `tools/ds-tokens-plugin.js` (`npm run dev` only). On a static build it falls back to Copy CSS. Undo a save with git.

5. ✅ Token migration: 840 raw values in `shell.css`, `components.css` and the three page stylesheets replaced by the exact-equal token (`tools/migrate-tokens.py`). Computed styles of every element on Dashboard, Timesheets and Time off compared before and after: identical. All pages now load `motion.css` and `layout.css`. `npm run lint:tokens` (`tools/lint-tokens.mjs`, no dependencies) fails on a raw value that has a token and lists raw values that have none.

## Open decisions (lint warnings, 118)
- Resolved 2026-12-06 (user decision): 13px text → 12px for compact items (calendar numbers, day numbers, 36px avatar initials) and 14px for reading text (summaries, balances, lists, empty state); the 10px "Unpaid" badge → 12px; 10px spacing kept and tokenized as `--space-2-5`.
- Radii resolved 2026-12-06 (user decision): fully round elements (17/20/36/9px, half their height) → `--radius-pill`; 1–2px on thin bars → new `--radius-xs: 2px`. No visible change.
- Spacing resolved 2026-12-06 (user decision): new `--space-3-5: 14px` and `--space-12: 48px` (no visible change); 28px → `--space-6` (24px: large button side padding, Dashboard empty state and hours gap); 3px → `--space-1` (Time off legend gap, calendar cell padding). Geometry and optical one-offs (sidebar collapse, panel widths, control-height padding) stay raw with `/* ds-allow: reason */`, which the lint skips.
- Resolved 2026-12-06 (user decision): avatar initials 15px → `--text-md`, 22px → `--text-xl`; weight 600 → `--weight-medium`; one-off colors moved to existing tokens (tooltip text `--on-dark-2`, scroll edge fades `--ink-a12`, live stripes `--on-dark` at 25%); `--shadow-dropdown` removed, all its uses now `--shadow-pop`; `--ease-sidebar` removed (was equal to `--ease-out`). Lint: 0 errors, 0 warnings.
- Durations resolved 2026-12-06 (user decision): hover reveals .12s → --dur-fast, chevron turns .2s → --dur-base, reveal .22s/.16s → --dur-slow/--dur-fast, toast .25s and page enter 320ms → --dur-slow, chart growth .45s/.5s → new --dur-chart (500ms); delays (.06s, .08s) are not durations and are not linted.
- Resolved 2026-12-06: Dashboard loads `components.css`. Its member search is now the shared `.field-search` (+ `.field-search__clear`), the chart tooltip is the shared `.tooltip` with a `.tooltip--chart` modifier for the series rows. `.bar` did not clash (Dashboard doesn't use it).
- Resolved 2026-12-06: simple stacks/clusters on all three pages use `l-stack` / `l-cluster` (computed styles identical). Grids with named areas, sticky rails, two-value gaps and fixed splits stay page CSS. Page keyframes (`pulse` ring, `grow`, `growx`) stay local: no shared equivalent. Dashboard widget titles stay on one line (ellipsis + title). Pager current page uses `--primary-text` (contrast 2.9 → ~5:1).
- Resolved 2026-12-06: `npm run lint:tokens` also checks scripts (.js/.jsx: inline `style="…"`, React style keys, quoted hex). Dashboard chart axis labels moved to `.chart__tick` in `dashboard.css`; the label-width measure reads `--text-sm`. MapLibre basemap colors in `dashboard/map.js` are allowed (`ds-allow`). Lint: 25 files, 0 errors, 0 warnings.
- Resolved 2026-12-06: timesheet period approval statuses (`.tag--st-*`) moved from `timesheets.css` to the shared tag block in `shell.css`, and shown in `/system/` (Tag, row 3).
- Resolved 2026-12-06 (user decision): Clock in keeps brand `--green` with white text (3.2:1), a documented brand exception.
