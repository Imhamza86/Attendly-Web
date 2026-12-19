<div align="center">

# Attendly

### Attendance, made accountable.

A modern attendance operations workspace for educational institutions — designed for clarity, reliable records, and secure workflows from the first scan to the final report.

[![Attendly CI](https://github.com/Imhamza86/Attendly-Web/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Imhamza86/Attendly-Web/actions/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![Licence](https://img.shields.io/badge/licence-not%20selected-lightgrey)](#-licence)

[**Explore documentation**](docs/INDEX.md) · [Product brief](PRODUCT.md) · [Design system](DESIGN.md) · [Roadmap](docs/ROADMAP.md) · [Security](SECURITY.md)

</div>

---

> [!IMPORTANT]
> **Current status: Phase 3 — core records in implementation.** The Phase 2 identity foundation and Phase 3 core-record schema are implemented and CI-tested. Students, Classes and faculty assignment management are merged; RFID issue/revoke code is in review. The hosted development database has not been migrated; no live student records, RFID ingestion or production attendance workflows are available. Do not enter real student information.

## ✦ What is Attendly?

Attendly is being built as an institution-focused attendance management platform. It brings everyday attendance operations into one clear workspace, while keeping identity, permissions, event integrity, privacy, and auditability behind explicit engineering rules.

| Workspace | Intended capabilities |
|---|---|
| ◫ Overview | Attendance summaries, operational signals, exceptions and reader health |
| ◷ Attendance | Daily registers, event history, filters and auditable adjustments |
| ♙ Students | Student records and RFID credential lifecycle |
| ▦ Classes & sessions | Class structure, divisions, schedules and faculty assignments |
| ◉ Devices | Reader registry, diagnostics and credential lifecycle |
| ◱ Reports | Scoped summaries, reconciliation and controlled exports |
| ⛨ Team & roles | Institution membership, invitations and role-scoped access |
| ⚙ Settings | Institution, attendance, appearance and security preferences |

These are product capabilities in the roadmap. A navigation item or preview screen does not mean its underlying production workflow is implemented.

## ✨ Product principles

- **Truth over theatre** — sample values are visibly marked; simulated states are never presented as live.
- **Server decides** — the browser never gets to grant itself access or authoritatively accept an attendance event.
- **Traceable by design** — accepted events are append-only; corrections are separate, attributable records.
- **Secure institution boundaries** — tenant isolation and permissions must be enforced server-side and at the database layer.
- **Accessible by default** — keyboard use, clear focus, responsive layouts and reduced-motion preferences matter.
- **Operational resilience** — retries, duplicate requests, device revocation, backups and incident response are designed rather than improvised.

## 🧭 Delivery status

| Phase | Scope | Status |
|---|---|---|
| 0 | Product, design, architecture, security and delivery documentation | Baseline committed |
| 1 | Frontend foundation, design tokens, responsive shell and CI | Implemented; main CI run #38 passed |
| 2 | Identity, institutions, memberships and authorization | Implemented in code; hosted migration and live verification pending |
| 3 | Students, classes, faculty and RFID credentials | Schema, Students/Classes and faculty assignment UI merged and CI-tested; RFID issue/revoke in review |
| 4 | Attendance engine, event integrity and adjustments | Not started |
| 5 | Reader/device integration and hardware verification | Not started |
| 6 | Reports, exports, settings and operations | Not started |
| 7 | Security, accessibility and release verification | Not started |
| 8 | Production deployment (explicit owner approval required) | Not authorised |

See the [implementation roadmap](docs/ROADMAP.md) and [project status](docs/PROJECT_STATUS.md) for phase gates and dependencies.

### Current foundation

- React 19 + TypeScript + Vite.
- React Router application shell and module route foundations.
- Attendly semantic CSS tokens and initial light/dark theme foundations.
- Overview preview with clearly labelled synthetic metrics, chart, activity and reader-status examples.
- Students and Classes workspace routes with Supabase-backed, institution-scoped record loading, search, admin creation and lifecycle controls; hosted database setup is still pending.
- Responsive navigation, skip link, named navigation landmarks and search-dialog preview.
- Lucide icon system.
- ESLint, TypeScript, Vitest, Testing Library and GitHub Actions CI.

### Not implemented or connected

- Hosted authentication, MFA, invitations and production session management have not been live-verified.
- Hosted database migration and live row-level security verification are pending.
- Student/class/faculty records are not yet available as a verified hosted workflow.
- RFID ingestion, device credentials or real-time reader status.
- Production reports, exports, notifications and audit storage.
- Hosting, custom domain or production deployment.

## 🖥️ Preview and screenshots

There is currently **no hosted production or public demo URL**. Run the application locally using the steps below. Screenshots will be added after responsive visual review is complete, so this README does not advertise mockups as a live product.

## 🚀 Getting started

### Prerequisites

- Node.js **20.19 or newer**.
- npm 10 or compatible.
- Git.

### 1. Clone the repository

~~~bash
git clone https://github.com/Imhamza86/Attendly-Web.git
cd Attendly-Web
~~~

### 2. Install dependencies

~~~bash
npm install
~~~

### 3. Start the development server

~~~bash
npm run dev
~~~

Open the local URL printed by Vite (normally http://localhost:5173).

### 4. Run the quality checks

~~~bash
npm run check
~~~

Or run each check separately:

~~~bash
npm run typecheck
npm run lint
npm run test
npm run build
~~~

### 5. Preview the production bundle locally

~~~bash
npm run preview
~~~

No backend environment variables are required for Phase 1. Review [.env.example](.env.example) before adding environment configuration. Never place secrets in VITE-prefixed variables: those values are exposed to browser code.

## 🧰 Technology

| Layer | Technology | Purpose |
|---|---|---|
| UI | React 19 | Component-based interface |
| Language | TypeScript | Typed application code |
| Build tooling | Vite | Development server and production bundling |
| Navigation | React Router | Client-side route structure |
| Icons | Lucide React | Consistent interface iconography |
| Styling | CSS custom properties | Semantic design tokens and themes |
| Unit/component tests | Vitest + Testing Library | Behaviour and accessible UI checks |
| Static quality | TypeScript + ESLint | Type and code-quality checks |
| CI | GitHub Actions | Automated quality pipeline |

**Future architecture candidate — not yet provisioned:** managed authentication and PostgreSQL (Supabase is one candidate), with server-side functions for privileged operations. Provider selection remains an open decision; see [Open decisions](docs/OPEN_DECISIONS.md).

## 🏗️ Architecture at a glance

The intended production boundary is deliberately simple:

~~~mermaid
flowchart TD
    A[Staff browser] -->|Authenticated request| B[Server / API boundary]
    C[RFID reader] -->|Device-authenticated event| B
    B -->|Validate identity, tenant and permission| D[(PostgreSQL)]
    B -->|Atomic attendance transition| D
    D -->|Scoped records and audit history| B
    B -->|Authorised response| A
~~~

- **Browser:** presentation and user interaction; never a trusted authority.
- **Server/API:** authentication, authorisation, tenant scoping, validation, rate limits and privileged workflows.
- **Database:** constraints, row-level security, atomic attendance transitions and protected audit history.
- **RFID devices:** separately provisioned, revocable machine identities; never staff-user credentials.

This is the target architecture, not a claim that the backend already exists. Read [Architecture](docs/ARCHITECTURE.md), [Data model](docs/DATA_MODEL.md), [API contract](docs/API_CONTRACT.md) and [RFID protocol](docs/RFID_PROTOCOL.md).

## 🔐 Security and privacy

Security is a product requirement, not a README badge.

- No credentials, private keys, device secrets, production exports or real student data in Git.
- No service-role key or privileged credential in frontend bundles.
- Server-side permission checks and database policies; hiding a button is not authorisation.
- Institution/tenant isolation tested with negative cases.
- Append-only accepted attendance events and attributable correction records.
- Input validation, replay protection, idempotency and rate limiting at trusted boundaries.
- Dependency review, backups, recovery tests, monitoring and incident response.
- Privacy and retention policies approved before real student data is processed.

The security programme targets **OWASP ASVS 5.0 Level 2** as a verification baseline. This is a target, not a certification or a claim that the current preview meets every control. The accessibility target is **WCAG 2.2 AA**, also subject to verification.

No application can honestly be guaranteed unhackable. See [Security policy](SECURITY.md), [Threat model](docs/THREAT_MODEL.md), [Privacy](docs/PRIVACY.md), and [Incident response](docs/INCIDENT_RESPONSE.md).

## ♿ Accessibility and experience

The design direction prioritises semantic landmarks, keyboard-operable controls, visible focus, readable contrast, responsive layouts, reduced motion and clear system feedback. The project targets WCAG 2.2 AA; actual conformance must be checked as features are implemented.

Design decisions and interface behaviour live in [DESIGN.md](DESIGN.md) and [UX specification](docs/UX_SPEC.md).

## 🗂️ Repository map

~~~text
Attendly-Web/
├── .github/
│   └── workflows/          # GitHub Actions quality checks
├── docs/                   # Product, engineering and operational documentation
│   └── decisions/          # Architecture decision records
├── src/
│   ├── app/                # Application shell, routes and app tests
│   ├── features/
│   │   ├── overview/       # Synthetic overview preview
│   │   └── sections/       # Module route foundations
│   ├── styles/             # Global styles, tokens and themes
│   └── test/               # Test setup
├── .env.example
├── CONTRIBUTING.md
├── DESIGN.md
├── PRODUCT.md
├── SECURITY.md
└── README.md
~~~

## 🧑‍💻 Development workflow

1. Read the product, design and relevant phase documentation before changing behaviour.
2. Keep changes scoped to the current roadmap phase.
3. Prefer small, typed, reviewable components and avoid unnecessary dependencies.
4. Add or update tests for behaviour and accessibility changes.
5. Run the full quality sequence before submitting.
6. Update docs when product behaviour, architecture, security posture or developer commands change.
7. Never include real personal data or secrets in commits, screenshots or test fixtures.

Contribution guidance: [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md).

## 🛡️ Reporting a vulnerability

Please do not publish exploit details, credentials or personal data in a public issue. Follow the private reporting instructions in [SECURITY.md](SECURITY.md). Coordinate a fix and disclosure before public technical details are shared.

## 🧩 Project governance and proposed improvements

The following are **proposals for owner review**, not claims that these systems already exist:

| Proposal | Why it helps | Recommendation |
|---|---|---|
| Code of Conduct | Sets expectations for contributors and collaboration | Keep if the repo accepts external contributors |
| Changelog + release tags | Makes releases and user-visible changes traceable | Strongly recommended before first release |
| Issue and pull-request templates | Standardises bug reports, feature requests and review context | Recommended |
| CODEOWNERS | Defines review ownership for sensitive paths | Add when maintainers/teams are established |
| Dependabot configuration | Automates dependency update proposals | Recommended after CI stabilises |
| SBOM and dependency licence report | Improves supply-chain and licence visibility | Add before release |
| Secret scanning and push protection | Helps prevent accidental credential commits | Enable in repository settings where available |
| Preview deployment | Gives reviewers a shareable build for visual QA | Add only after hosting choice and access policy |
| E2E browser tests | Exercises real navigation and key user journeys | Add when workflows become functional |
| Visual regression checks | Detects unintended UI changes across viewports | Add after baseline screenshots are approved |
| Signed releases / provenance | Improves release integrity and traceability | Consider before production distribution |

These additions should be adopted deliberately. More badges and automation are not automatically more professional if they create noise, cost, or false confidence.

## 📚 Documentation directory

Start with the [documentation index](docs/INDEX.md).

- [Product requirements](PRODUCT.md)
- [Design system](DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Data model](docs/DATA_MODEL.md)
- [API contract](docs/API_CONTRACT.md)
- [Permissions](docs/PERMISSIONS.md)
- [RFID protocol](docs/RFID_PROTOCOL.md)
- [Threat model](docs/THREAT_MODEL.md)
- [Privacy](docs/PRIVACY.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [QA strategy](docs/QA.md)
- [Deployment plan](docs/DEPLOYMENT.md)
- [Operations](docs/OPERATIONS.md)
- [Release checklist](docs/RELEASE_CHECKLIST.md)
- [Open decisions](docs/OPEN_DECISIONS.md)

## 📄 Licence

No licence has been selected or granted yet. Until a licence is added, the repository's contents are not offered under an open-source licence. Do not assume permission to reuse, redistribute or commercially exploit the code.

---

<div align="center">

**Attendly · Built for clarity, accountability and trust.**

[⬆ Back to top](#attendly) · [Open repository](https://github.com/Imhamza86/Attendly-Web) · [Read the roadmap](docs/ROADMAP.md)

</div>
