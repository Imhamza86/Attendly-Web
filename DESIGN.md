# Attendly Design System

**Status:** Proposed foundation · **Version:** 0.1 · **Surface mode:** Operate (authenticated attendance workspace)

## 1. Design thesis

Attendly should feel like a calm, precise operations workspace: approachable enough for faculty to use all day, information-dense enough for administrators, and visually distinctive without sacrificing clarity. Its visual foundation borrows the supplied Clivo reference's cool mist surfaces, Urbanist typography, indigo accent, tonal elevation, compact data typography and considered motion. The reference's CRM content, names, assets and business semantics are not part of Attendly.

The product must not look like a generic neon security dashboard. Attendance is operational information; status and exceptions need to be legible at a glance.

## 2. Reference-derived decisions

From the supplied design specification and HTML/CSS capture:
- Cool Mist canvas `#DFE5EC`, Charcoal text `#111316`, Graphite `#33383E`, muted `#5C636A`.
- Indigo `#2C4FF0` is the main accent; coral `#FF5C3D` and pale blue `#CAD3EC` are supporting reference colours.
- Urbanist is the display/UI family; ui-monospace is for technical IDs and timestamps.
- Headline reference: 37.5px, 600 weight, 1.04 line-height, -0.025em tracking; mobile headline 28px.
- Cards use tonal surfaces and restrained inset highlights, not heavy shadows.
- Radius vocabulary: 12px, 14px, 22px and pill.
- Spacing references include 8px, 10px, 18px and 34px; common page gutter 26px.
- Reference breakpoint measured at 480px. Attendly will add tablet/desktop breakpoints appropriate to data tables and navigation.
- Reference motion uses short transitions and named feedback/ambient patterns. Attendly will use motion only when it communicates state.

Source capture is third-party design evidence, not licensed assets or an instruction to copy Clivo's code. Use original Attendly components and copy. Verify the Urbanist font licence/source before bundling; do not hotlink the reference site's font.

## 3. Semantic tokens

### Light theme (reference-derived base, proposed status colours)

| Token | Value | Use |
|---|---|---|
| canvas | `#DFE5EC` | App background |
| surface | `#E9EDF1` | Cards and panels |
| surface-raised | `#F3F5F7` | Hover/raised surface |
| surface-highest | `#FFFFFF` | Dialogs/popovers |
| surface-low | `#C7E8CD` | Restrained low-level tonal accent only |
| text | `#111316` | Primary text |
| text-secondary | `#33383E` | Secondary text |
| text-muted | `#5C636A` | Metadata |
| brand | `#2C4FF0` | Primary action/focus |
| brand-hover | `#2442C1` | Hover |
| accent | `#FF5C3D` | Select highlights, sparingly |
| accent-soft | `#CAD3EC` | Supporting surfaces |
| border | `#11131614` | Hairline borders |
| border-strong | `#11131630` | Stronger dividers |
| success | `#216E45` | Success text/icon and soft background |
| warning | `#8A5A00` | Warning text/icon and soft background |
| danger | `#B42318` | Error/destructive state |
| info | `#2457A7` | Informational state |
| focus | `#2C4FF0` | Visible focus ring |

Status colours above are proposed semantic choices, not measured from the reference. Verify WCAG contrast before shipping.

### Dark theme (proposed, validate in rendered UI)

| Token | Value | Use |
|---|---|---|
| canvas | `#111316` | App background |
| surface | `#1B2026` | Cards/panels |
| surface-raised | `#252C34` | Raised controls |
| surface-highest | `#303944` | Dialogs/popovers |
| text | `#F3F5F7` | Primary text |
| text-secondary | `#CBD2DA` | Secondary text |
| text-muted | `#9AA5B1` | Metadata |
| brand | `#8EA5FF` | Accessible dark-theme brand |
| brand-hover | `#B0BEFF` | Hover |
| accent | `#E3DC55` | Supporting highlight, sparingly |
| border | `#FFFFFF1A` | Hairline borders |
| success | `#75D6A0` | Success |
| warning | `#F3C66D` | Warning |
| danger | `#FF8C83` | Error |
| info | `#8DB8FF` | Information |
| focus | `#B0BEFF` | Focus ring |

Dark values are initial design proposals; contrast and real display behaviour must be checked.

## 4. Typography

- Primary family: **Urbanist**, if an appropriately licensed official font file is available. Otherwise use a locally hosted licensed equivalent; never rely on a third-party reference site's font URL.
- Fallback: `system-ui, -apple-system, "Segoe UI", sans-serif`.
- Data/code: `ui-monospace, SFMono-Regular, Consolas, monospace`.
- Display title: 36–38px desktop / 28px mobile, 600, line-height 1.04, tracking -0.025em.
- Page heading: 26–30px, 600.
- Section heading: 15–17px, 600.
- Body: 14px, 500, line-height 1.45.
- Compact label: 12–13.5px, 600.
- Numeric metrics: tabular numerals; technical IDs and timestamps use monospace.
- Keep long explanatory text at a readable line length; do not use compact body text for critical instructions.

## 5. Layout and responsive behaviour

- Content max-width: 1500px (reference capture used 1622px; dashboard data density should be capped for scanability).
- Desktop page gutter: 26px; tablet 20px; mobile 16px.
- Spacing scale: 2, 4, 8, 10, 14, 18, 24, 34, 40, 48px.
- Desktop navigation: collapsible icon rail / expanded sidebar, plus contextual top bar.
- Mobile: compact top bar and bottom/floating navigation; tables become labelled cards or controlled horizontal data regions, not squeezed unreadable grids.
- Breakpoints: 480px mobile boundary; 768px tablet; 1024px compact desktop; 1280px wide desktop. Use content-driven CSS where possible.
- Avoid fixed-height dashboard layouts that clip data or dialogs.

## 6. Component rules

Every interactive component must define default, hover, active, focus-visible, disabled, loading, error and selected states where relevant.

- Primary button: indigo fill, white label, 40–44px minimum height, pill radius.
- Secondary button: charcoal or tonal fill, clear hierarchy.
- Destructive action: danger treatment and explicit confirmation for irreversible actions.
- Ghost button: transparent until hover/focus; accessible label required for icon-only.
- Card: tonal surface, 18px padding, 22px radius, subtle border/inset highlight.
- Inputs: visible label, help/error text, clear focus ring, validation on server and client.
- Tables: sticky header only when useful; sortable headers announce sort state; row actions have accessible names.
- Status chips: text + icon/shape; never colour alone.
- Dialogs: focus trap, Escape close where safe, restore focus to trigger.
- Toasts: concise feedback; important failures persist in page content too.
- Dock: floating navigation may be used as a secondary quick-access control, never the only way to navigate.
- Search/command palette: Ctrl/Cmd+K, keyboard navigable, with ordinary navigation fallback.
- Charts: real query data, accessible summary/table alternative and explicit date range.

## 7. Motion

- Fast feedback: 120–180ms.
- Standard menu/dialog/page transition: 180–260ms.
- Larger layout transition: 260–360ms only when it clarifies change.
- Easing: `cubic-bezier(.22, 1, .36, 1)` for entrances; ease-out for exits.
- Use count-up only on newly loaded/changed metrics and avoid distracting looping.
- Live indicator may pulse slowly only while a verified stream is connected.
- Honour `prefers-reduced-motion: reduce`; remove nonessential movement and preserve state feedback.
- Avoid perpetual ambient animation, layout shifts, blur-heavy transitions and animation on every element.

## 8. Icons and imagery

Use one coherent outline icon family (Lucide is the current candidate); keep stroke weights and optical sizes consistent. Avoid emoji as core navigation. Use original Attendly wordmark/icon; do not use Clivo logo, people photo, or copied assets. Dashboard visuals should primarily be data, not decorative stock imagery.

## 9. Accessibility and quality

Target WCAG 2.2 AA. Verify text, controls, focus indicators, keyboard operation, target sizes, zoom/reflow, reduced motion and screen-reader semantics. Status must be conveyed by text/icon as well as colour. Test both themes at 390×844, 768×1024 and 1440×900.

## 10. CSS token contract

Implement semantic variables (not raw colour literals scattered through components), e.g.:

```css
:root {
  color-scheme: light;
  --color-canvas: #dfe5ec;
  --color-surface: #e9edf1;
  --color-surface-raised: #f3f5f7;
  --color-text: #111316;
  --color-text-secondary: #33383e;
  --color-text-muted: #5c636a;
  --color-brand: #2c4ff0;
  --color-border: #11131614;
  --radius-card: 22px;
  --radius-control: 9999px;
  --space-1: 2px;
  --space-2: 4px;
  --space-3: 8px;
  --space-4: 10px;
  --space-5: 14px;
  --space-6: 18px;
  --motion-fast: 150ms;
  --motion-standard: 220ms;
  --ease-out: cubic-bezier(.22, 1, .36, 1);
}
```

Dark theme overrides semantic values under an explicit theme attribute/class. Tokens are proposals until implemented and visually verified.
