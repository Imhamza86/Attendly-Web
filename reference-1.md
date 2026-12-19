Use this DESIGN.md as the design system. Save it as DESIGN.md in the project root and follow its tokens and rules on every screen.

---
version: alpha
name: Overview
description: "Light interface measured from demo.codeandchill.store: Urbanist type, vivid indigo accents, tonal surfaces and pill-shaped controls."
colors:
  background: "#DFE5EC"
  surface: "#DFE5EC"
  on-surface: "#111316"
  on-background: "#111316"
  on-surface-variant: "#33383E"
  on-surface-muted: "#5C636A"
  surface-container-low: "#C7E8CD"
  surface-container: "#E9EDF1"
  surface-container-high: "#F3F5F7"
  surface-container-highest: "#FFFFFF"
  overlay: "#1113160E"
  overlay-strong: "#FFFFFF1F"
  outline: "#11131614"
  outline-variant: "#FFFFFF"
  primary: "#2C4FF0"
  on-primary: "#FFFFFF"
  secondary: "#FF5C3D"
  tertiary: "#CAD3EC"
typography:
  headline-display:
    fontFamily: Urbanist
    fontSize: 37.5px
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: -0.025em
  label-lg:
    fontFamily: Urbanist
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.005em
  label-md:
    fontFamily: Urbanist
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.45
  label-sm:
    fontFamily: Urbanist
    fontSize: 13.5px
    fontWeight: 600
    lineHeight: 1.45
  code:
    fontFamily: ui-monospace
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: 0.06em
  headline-display-mobile:
    fontFamily: Urbanist
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: -0.025em
rounded:
  sm: 12px
  md: 14px
  lg: 22px
  xl: 99px
  full: 9999px
spacing:
  xs: 2px
  sm: 8px
  md: 10px
  lg: 18px
  xl: 34px
  gutter: 8px
  margin: 26px
  container: 1622px
components:
  button-primary:
    backgroundColor: "{colors.secondary}"
    textColor: "#161616"
    typography: "{typography.code}"
    rounded: 0px
    padding: 0px 14px
    height: 44px
  button-primary-hover:
    backgroundColor: "#FF7A5F"
  button-secondary:
    backgroundColor: "{colors.on-surface}"
    textColor: "#F6F7F8"
    typography: "{typography.label-sm}"
    rounded: "{rounded.xl}"
    padding: 0px 16px
    height: 40px
  button-secondary-hover:
    backgroundColor: "#323538"
  button-outline:
    backgroundColor: "#C6E1FF"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    padding: 0px
    height: 44px
  button-ghost:
    textColor: "#B9BDB4"
    typography: "{typography.label-sm}"
    rounded: "{rounded.xl}"
    padding: 0px
  card:
    backgroundColor: "{colors.surface-container}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.lg}"
    padding: 18px
  link:
    textColor: "{colors.on-surface}"
---

# Overview Design System

## Overview

Overview describes itself as: “Clivo is a sales CRM for a commercial solar installer: client profiles with deal tiles, a touchpoint calendar and a stage funnel, accounts, revenue and invoices, a drag-and-drop pipeline, an inbox, install projects, call” The interface is light, built on **Cool Mist (#DFE5EC)** with **Charcoal (#111316)** text, and **Vivid Indigo (#2C4FF0)** as the main accent.

Type is set in **Urbanist**, with **ui-monospace** for code. Headlines run large with tight negative tracking; body text is compact. Depth comes from hairline borders and inset highlights rather than drop shadows. Controls are pill-shaped.

Measured from [demo.codeandchill.store](https://demo.codeandchill.store/clivo/overview) on December 19, 2026 at 1440×900 and 390×844 from 306 rendered elements. Values are computed styles from the live page, not the original source files.

## Colors

The palette has 16 roles.

- **Cool Mist (#DFE5EC):** Page background, seen 2 times. Token `background`, CSS `--bg`.
- **Charcoal (#111316):** Primary text and headings, seen 29 times. Token `on-surface`, CSS `--tip-bg`.
- **Cool Graphite (#33383E):** Secondary text, seen 7 times. Token `on-surface-variant`, CSS `--ink-2`.
- **Cool Slate (#5C636A):** Muted text and metadata, seen 5 times. Token `on-surface-muted`, CSS `--muted`.
- **Light Green (#C7E8CD):** Raised areas one step from the page, seen 1 time. Token `surface-container-low`.
- **Cool Mist (#E9EDF1):** Cards and panels, seen 7 times. Token `surface-container`, CSS `--card`.
- **Snow (#F3F5F7):** Hover and pressed fills, seen 1 time. Token `surface-container-high`, CSS `--card-2`.
- **White (#FFFFFF):** Highest raised elements, seen 1 time. Token `surface-container-highest`, CSS `--t-blue-ink`.
- **Charcoal 6% (#1113160E):** Translucent fill for cards and controls, seen 4 times. Token `overlay`, CSS `--card-3`.
- **White 12% (#FFFFFF1F):** Stronger translucent fill, seen 1 time. Token `overlay-strong`.
- **Charcoal 8% (#11131614):** Borders and dividers, seen 9 times. Token `outline`, CSS `--line`.
- **White (#FFFFFF):** Secondary dividers, seen 1 time. Token `outline-variant`, CSS `--t-blue-ink`.
- **Vivid Indigo (#2C4FF0):** Brand accent (CSS variable), seen 4 times. Token `primary`, CSS `--accent`.
- **White (#FFFFFF):** Text and icons on primary. Token `on-primary`.
- **Vivid Red (#FF5C3D):** Secondary buttons. Token `secondary`.
- **Light Blue (#CAD3EC):** Accent (CSS variable). Token `tertiary`.

## Typography

**Urbanist** and **ui-monospace** (monospace) share the interface. Fallback stack: `Urbanist, system-ui, -apple-system, Segoe UI`.

- **headline-display:** Urbanist 37.5px at weight 600, line height 1.04, tracking -0.025em (28px on mobile). Page title (h1).
- **label-lg:** Urbanist 15px at weight 600, line height 1.25, tracking -0.005em. Large buttons and tabs.
- **label-md:** Urbanist 14px at weight 500, line height 1.45. Buttons, navigation and labels.
- **label-sm:** Urbanist 13.5px at weight 600, line height 1.45. Small labels and badges.
- **code:** ui-monospace 12px at weight 600, line height 1, tracking 0.06em. Code and technical values.

## Layout

Spacing does not follow a strict grid: 42% of measured values are multiples of 4px, so match the measured steps rather than rounding to a grid.

- **Scale:** xs 2px, sm 8px, md 10px, lg 18px, xl 34px.
- **Gaps:** 8px is the most common gap in flex and grid layouts.
- **Container:** content is capped at 1622px.
- **Page margin:** 26px on each side of full-width sections.
- **Breakpoints:** 480px.

## Elevation & Depth

Depth comes mostly from hairline rings and inset highlights on tonal surfaces (#C7E8CD → #E9EDF1 → #F3F5F7 → #FFFFFF):

- `rgba(17, 19, 22, 0.15) 0px 0px 0px 1px inset`
- `rgba(17, 19, 22, 0.15) 0px 0px 0px 1.5px inset`
- `rgba(17, 19, 22, 0.08) 0px 0px 0px 1px inset`

A few raised panels add a soft drop shadow: `rgba(255, 255, 255, 0.7) 0px 0px 0px 1px inset, rgba(30, 45, 60, 0.04) 0px 1px 2px 0px, rgba(30, 45, 60, 0.22) 0px 12px 30px -22px`.

## Shapes

Interactive controls are pill-shaped. Measured radii, most used first:

- **full (9999px):** 176 elements.
- **xl (99px):** 128 elements.
- **md (14px):** 60 elements.
- **lg (22px):** 44 elements.
- **sm (12px):** 20 elements.

## Components

Measured from the rendered page. Token values reference the tokens above.

- **button-primary (“BUY THIS TEMPLATE →”):** #FF5C3D fill, #161616 text, 12px/600, padding 0px 14px, border 2px solid #FFFFFF, shadow `rgba(0, 0, 0, 0.35) 4px 4px 0px 0px`.
- **button-primary-hover:** background #FF7A5F, text #161616 on hover.
- **button-secondary (“New deal”):** #111316 fill, #F6F7F8 text, 13.5px/600, 99px radius, padding 0px 16px, shadow `rgba(0, 0, 0, 0.6) 0px 10px 22px -14px, color(srgb 0.172549 0.309804 0.941177 / 0.7) 0px 0px 0px 0px`.
- **button-secondary-hover:** background #323538, text #F6F7F8 on hover.
- **button-outline (“Maya Lindqvist — account”):** #C6E1FF fill, #111316 text, 14px/500, 50% radius, padding 0px.
- **button-ghost (“Search ⌘K”):** transparent fill, #B9BDB4 text, 13.5px/600, 99px radius, padding 0px.
- **card:** #E9EDF1 fill, #111316 text, 14px/500, 22px radius, padding 18px, shadow `rgba(255, 255, 255, 0.7) 0px 0px 0px 1px inset, rgba(30, 45, 60, 0.04) 0px 1px 2px 0px, rgba(30, 45, 60, 0.22) 0px 12px 30px -22px`.
- **link:** transparent fill, #111316 text, padding 0px.

## Do's and Don'ts

- Do use #DFE5EC for the page and lift surfaces in small steps: #C7E8CD, #E9EDF1, #F3F5F7, #FFFFFF.
- Do keep text in 3 levels: #111316, #33383E, #5C636A.
- Do use #2C4FF0 as the brand accent: header, logo and key highlights.
- Do set headlines in Urbanist with tight tracking (-0.025em).
- Do reuse the measured spacing steps (8px, 10px, 18px).
- Do make buttons and chips fully rounded (9999px); most other elements use 99px corners.
- Don't use heavy drop shadows; keep depth to hairline rings and tonal surfaces.
- Don't introduce new font families beyond Urbanist and ui-monospace.
- Don't use #2C4FF0 for large backgrounds or body text.

Generated by [Sitepeel](https://sitepeel.dev/design-md/demo.codeandchill.store/clivo/overview/), the free DESIGN.md generator (engine 2026.10.29+9867fba6dd0c).
