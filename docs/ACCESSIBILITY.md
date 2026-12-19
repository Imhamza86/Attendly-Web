# Attendly accessibility requirements

**Target:** WCAG 2.2 AA, subject to manual and automated verification.

## Requirements

- Semantic landmarks: header, nav, main, complementary regions and footer where appropriate.
- One clear page-level heading and logical heading hierarchy.
- All controls have visible labels or accessible names; icon-only controls include descriptive labels.
- Full keyboard operation for navigation, menus, dialogs, tables, filters, charts and command palette.
- Visible focus indicator with sufficient contrast; never remove outline without an equivalent.
- Dialogs manage focus, announce title/description and restore focus on close.
- Tables use proper headers and associations; sorting state is programmatically exposed.
- Charts include a textual summary and data-table alternative.
- Status uses text/icon/shape as well as colour.
- Text and UI contrast are checked in both themes.
- Reflow at 320 CSS px and zoom to 200% without loss of essential content, except genuinely two-dimensional data where a contained accessible scroll region is needed.
- Touch targets meet WCAG 2.2 target-size guidance or use documented exceptions.
- Respect `prefers-reduced-motion`; provide non-motion state changes.
- No flashing content that can trigger photosensitive reactions.
- Form errors are associated with fields and announced; do not rely on placeholder text as label.
- Mobile navigation and floating dock must not obscure content or focus targets.
- Use meaningful alt text for informative images; decorative imagery uses empty alt.

## Test plan

1. Keyboard-only pass on every primary journey.
2. Screen-reader spot checks with at least one desktop and one mobile reader.
3. Automated axe/WCAG checks on each route.
4. Contrast tests for text, status, focus and disabled states in light/dark.
5. 320px reflow, 390×844, 768×1024 and 1440×900 layout checks.
6. Reduced-motion test.
7. Form validation and error announcement test.
8. Verify accessible chart alternatives and table navigation.

Automated tools cannot establish full WCAG conformance; manual review is required.
