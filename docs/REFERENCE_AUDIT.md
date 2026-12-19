# Supplied reference audit and provenance

**Audit date:** 2026-12-19  
**Repository at audit:** `Imhamza86/Attendly-Web`, branch `main`  
**Purpose:** Preserve useful design/engineering guidance before temporary source captures are removed.

## 1. Files inspected

| File | Observed content | Disposition |
|---|---|---|
| `prompt.md` | 94 KB Sitepeel extraction instructions, Clivo overview HTML sections, design notes and animation observations | Extracted relevant principles; raw captured source is not required in final product repo |
| `reference.html` | 57 KB HTML snapshot of Clivo overview; no original runtime scripts included | Reference only; not production source |
| `Reference.css` | 39 KB full extracted CSS, tokens, layouts and components | Token/style evidence only; do not transplant wholesale |
| `Reference1.css` | 1.8 KB measured Tailwind-style colour token subset | Supporting palette evidence; partial overlap with full CSS |
| `design-1.md` | Structured design-system specification measured from reference | Source for initial DESIGN.md tokens and rationale |
| `reference-1.md` | Same design-system content as design-1.md, preceded by an instruction wrapper | Duplicate of design-1.md; no independent design facts |

The repository tree contained these six files at audit time. Earlier placeholder files named `reference-2.md` through `reference-5.md` were not present in the current branch tree.

## 2. Main design observations extracted

- Cool Mist `#DFE5EC` background, Charcoal `#111316` text, Graphite `#33383E`, muted `#5C636A`.
- Indigo `#2C4FF0` accent; coral `#FF5C3D`; pale blue `#CAD3EC`; secondary yellow `#EBE44C` appears in the captured theme tokens.
- Urbanist + ui-monospace typography; compact 14px body; large tight-tracked heading.
- Tonal surfaces, subtle inset rings and low shadows.
- Rounded cards and pill controls.
- Responsive source capture at 1440×900 and 390×844; reference breakpoint around 480px.
- Search/command shortcut, notification/profile menus, floating/rail navigation, animation and state behaviour were identified as interaction patterns to implement independently.
- Source extraction explicitly warns that scripts were not included and frozen HTML states do not contain original interaction logic.

## 3. What is not being copied

- Clivo brand, CRM content, people imagery, logo, commercial text or unrelated CRM pages.
- Third-party source code, proprietary scripts, inaccessible runtime behaviour or licensed assets.
- Reference site font file URL. Font must be sourced and licensed independently.
- The reference's exact DOM/CSS as a global stylesheet. Attendly gets its own semantic components and tokens.

## 4. Adaptation to Attendly

- CRM navigation and data cards become Overview, Live Attendance, Students, Classes, Attendance, Reports, Devices, Team, Notifications and Settings.
- Dashboard charts must be driven by actual attendance queries and have accessible alternatives.
- Live indicator is shown only when a real event stream/heartbeat is connected.
- Dock is supplementary navigation, not the sole route system.
- Animations are reduced and state-oriented for an operational product.
- Reference palette is adapted with explicit semantic status colours and contrast testing.

## 5. External UI libraries evaluated (public documentation, 2026-12-19)

- **Bencho** describes interactive React components/micro-interactions, with free blocks under MIT and paid source/MCP offerings. Candidate for selectively borrowing licensed interaction patterns; inspect each component's licence and dependencies. [About](https://bencho.dev/about) · [Docs](https://bencho.dev/docs)
- **BoardUI** describes a React 19 + Tailwind v4 dashboard design system, source-file components, React Aria foundations and semantic tokens. It is a substantial visual system; adopting it wholesale could conflict with Attendly's own reference-derived design. Evaluate individual components only after stack selection. [Getting started](https://www.boardui.com/getting-started)
- **Transitions.dev** describes reusable CSS/React transitions and motion tokens, with free/pro distinctions. Useful as motion reference; avoid adding motion library solely for decoration. [Introduction](https://transitions.dev/detail.html?doc=introduction)
- **Beautiful UI / Notchset** describes source-file components, React 19 and Tailwind v4 requirements, with Base UI/Radix variants and free/pro components. It may introduce a second visual language; select only if compatible with chosen primitives and licence. [Docs](https://beautiful-ui.dev/docs) · [Installation](https://beautiful-ui.dev/docs/installation)

No library has been installed or integrated. Component licensing, accessibility, package provenance, maintenance, security and compatibility must be checked before use.

## 6. Temporary reference cleanup

After this audit and design/UX requirements have been committed, the six raw reference files are no longer needed for implementation and may be deleted from the repository:
`prompt.md`, `reference.html`, `Reference.css`, `Reference1.css`, `design-1.md`, `reference-1.md`.

The audit, product brief and design system preserve the relevant project decisions. Deleting these raw reference files does not delete Git history; prior commits may still contain their content.
