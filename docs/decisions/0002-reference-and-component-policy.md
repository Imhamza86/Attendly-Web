# ADR 0002 — Reference adaptation and UI component policy

- **Status:** Accepted as documentation policy
- **Date:** 2026-12-19

## Context

Supplied references include a large extracted Clivo HTML/CSS capture, a measured design system, and public UI component libraries. They contain useful design craft, but also unrelated CRM content, third-party code/assets, licensing differences and multiple competing design systems.

## Decision

Attendly owns its semantic design tokens, content, components and interaction logic. Extract visual principles and measured tokens; do not wholesale copy the third-party page or import its HTML/CSS as the product implementation.

Evaluate Bencho, BoardUI, Transitions.dev and Beautiful UI component-by-component only after the application stack and core primitives are selected. Verify each component's licence, accessibility, dependencies, maintenance and security before adoption. Avoid mixing component libraries that create inconsistent primitives or duplicate dependencies.

## Consequences

- The design system remains coherent and product-specific.
- Third-party code and assets are not assumed to be reusable.
- Some visual details will be interpreted rather than pixel-copied.
- Library integration requires a documented reason and provenance.
