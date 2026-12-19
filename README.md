# Attendly

**Attendance operations that are clear, accountable and connected to the classroom.**

Attendly is a role-aware attendance management platform for educational institutions. It is designed around trustworthy attendance records, clear operational workflows, auditable changes and secure institution-level boundaries.

> **Current delivery status — Phase 1:** The repository now contains the frontend engineering foundation and a workspace preview using synthetic demonstration data. Authentication, database access, RFID ingestion, live device status, exports and production deployment are not connected.

[Product requirements](PRODUCT.md) · [Design system](DESIGN.md) · [Documentation index](docs/INDEX.md) · [Project status](docs/PROJECT_STATUS.md) · [Security policy](SECURITY.md)

## Contents

- Product overview
- Current implementation
- Technology
- Getting started
- Scripts
- Repository structure
- Architecture and security
- Engineering standards
- Roadmap
- Contributing
- Security reporting
- Licence

## Product overview

Attendly brings institutional attendance workflows into one operational workspace:

- Attendance overview and daily registers.
- Student records and RFID credential lifecycle.
- Classes, sessions and faculty assignments.
- Attendance history, exceptions and auditable adjustments.
- RFID reader registry, diagnostics and device lifecycle.
- Scoped reporting and exports.
- Institution membership, roles, settings and audit history.

The intended role model includes institution owners, administrators, faculty, attendance operators and read-only auditors. Permissions must be enforced by trusted server and database policies. Hiding a button or route is never an authorisation boundary.

### Product principles

1. **Truth over theatre:** sample values and simulated states are never represented as live.
2. **Server decides:** identity, permissions, timestamps and attendance transitions are enforced outside the browser.
3. **Traceable records:** accepted events are append-only; corrections are explicit, attributable adjustments.
4. **Graceful failure:** uncertain network outcomes are not reported as success.
5. **Accessible by default:** keyboard, touch, assistive technology and reduced-motion support are first-class.
6. **Maintainable by design:** documented decisions, automated checks and reviewable changes.

## Current implementation

### Phase 1 foundation

- React, TypeScript and Vite application foundation.
- React Router route tree and responsive workspace shell.
- Attendly semantic CSS tokens and light/dark token foundations.
- Overview preview with explicitly labelled synthetic sample metrics, chart and activity.
- Workspace navigation for overview, attendance, students, classes, devices, reports, team and settings.
- Search-dialog navigation preview.
- Accessible landmarks, skip link, labelled navigation and reduced-motion handling.
- TypeScript, ESLint, Vitest and GitHub Actions quality workflow.

### Not connected yet

- Authentication, MFA, invitations or session management.
- Institution membership enforcement and database row-level security.
- Real student, faculty, class or attendance records.
- RFID reader API, device credentials or realtime subscriptions.
- Production reports, exports, notifications or audit event storage.
- Hosting, custom domain or production deployment.

A green frontend build does not mean the system is production-secure or that backend integrations have been verified.

## Technology

| Area | Current choice |
|---|---|
| Application | React 19, TypeScript, Vite |
| Routing | React Router |
| Icons | Lucide React |
| Styling | Semantic CSS custom properties and original Attendly components |
| Tests | Vitest, Testing Library, jsdom |
| Static quality | TypeScript and ESLint |
| CI | GitHub Actions |
| Proposed future identity/data | Supabase Auth and PostgreSQL, subject to approval |
| Proposed future server logic | Server-side functions and PostgreSQL functions; provider not provisioned |

The stack is intentionally small in Phase 1. New dependencies should solve a real product need and pass licence, maintenance, accessibility, security and bundle-impact review.

## Getting started

### Prerequisites

- Node.js 20.19+ (Node 20 LTS recommended).
- npm 10 or compatible.
- Git.

### Install

~~~bash
git clone https://github.com/Imhamza86/Attendly-Web.git
cd Attendly-Web
npm install
~~~

### Run locally

~~~bash
npm run dev
~~~

Vite prints the local development URL, normally http://localhost:5173.

### Verify changes

~~~bash
npm run typecheck
npm run lint
npm run test
npm run build
~~~

Or run the full local quality sequence:

~~~bash
npm run check
~~~

Preview the production bundle locally:

~~~bash
npm run preview
~~~

No backend environment variables are required for Phase 1. The .env.example file is intentionally minimal. Never put secrets in variables prefixed with VITE_; frontend variables are delivered to the browser.

## Available scripts

| Command | Purpose |
|---|---|
| npm run dev | Start the Vite development server |
| npm run build | Typecheck and create a production bundle |
| npm run preview | Serve the production bundle locally |
| npm run typecheck | Run TypeScript project checks |
| npm run lint | Run ESLint |
| npm run test | Run automated tests once |
| npm run test:watch | Run Vitest in watch mode |
| npm run check | Run typecheck, lint, tests and production build |

## Repository structure

~~~text
.
├── .github/workflows/ci.yml
├── docs/                    # Product, architecture, security and delivery docs
├── src/
│   ├── app/                 # Application bootstrap, shell and route tree
│   ├── features/
│   │   ├── overview/        # Overview preview and synthetic fixtures
│   │   └── sections/        # Phase-labelled module route foundations
│   ├── styles/              # Semantic tokens, themes and global styles
│   └── test/                # Test setup
├── .env.example
├── DESIGN.md
├── PRODUCT.md
├── SECURITY.md
└── README.md
~~~

Feature modules and backend folders will be added when their roadmap phase begins. Empty directories are not created just to make the tree look complete.

## Architecture and security

Attendly treats the browser as an untrusted client. The proposed target architecture separates:

1. **Browser application:** presentation, accessible interactions and non-authoritative client-side feedback.
2. **Managed identity and server/API boundary:** session verification, tenant scope, permission checks, validation, rate limits and privileged operations.
3. **Database:** relational constraints, institution isolation, row-level security, atomic attendance transitions and protected audit history.
4. **RFID readers:** individually provisioned, revocable machine credentials and validated TLS; devices do not impersonate staff users.

The production backend provider and hosting platform are not yet approved or configured. See [Architecture](docs/ARCHITECTURE.md), [Threat model](docs/THREAT_MODEL.md), [Permissions](docs/PERMISSIONS.md), [Privacy](docs/PRIVACY.md) and [RFID protocol](docs/RFID_PROTOCOL.md).

### Security expectations

- Never commit credentials, tokens, private keys, production exports or real student data.
- Never put service-role keys, device secrets or privileged credentials in frontend code.
- Enforce authorisation server-side and at the database boundary; client-side route guards are not security controls.
- Keep accepted attendance events immutable and corrections auditable.
- Validate inputs and treat browser, device and network data as untrusted.
- Use dependency review, automated checks, least privilege and tested recovery procedures.
- Report vulnerabilities privately; do not publish exploit details before a fix and coordinated disclosure.

Security is a continuous engineering and operational process. No application can honestly be guaranteed unhackable.

## Engineering standards

- Follow [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md).
- Follow the phase scope and exit gates in [docs/ROADMAP.md](docs/ROADMAP.md).
- Preserve the distinction between demo data and verified live integrations.
- Use semantic HTML, visible focus, keyboard-operable controls and reduced-motion support.
- Keep components typed and focused; avoid unnecessary dependencies and premature abstractions.
- Add or update tests when behaviour changes.
- Update documentation when architecture, security posture, commands or product behaviour changes.
- Keep commits scoped and descriptive. Do not include generated build output or local secrets.

## Roadmap

| Phase | Scope | Status |
|---|---|---|
| 0 | Product, design, architecture, security and delivery documentation | Completed |
| 1 | Repository foundation, CI, tokens, themes and accessible app shell | In progress |
| 2 | Identity, institution boundaries and authorisation | Not started |
| 3 | Core records: students, classes and RFID credentials | Not started |
| 4 | Attendance engine and event integrity | Not started |
| 5 | Reader/device integration | Not started |
| 6 | Reports and operations | Not started |
| 7 | Security hardening and release readiness | Not started |
| 8 | Deployment, only after explicit owner approval | Not started |

See the [implementation roadmap](docs/ROADMAP.md) and [project status](docs/PROJECT_STATUS.md) for phase gates and dependencies.

## Contributing

Before opening a change, read [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md).

A useful contribution includes a clear problem statement, bounded scope, relevant tests, accessibility and responsive considerations for UI changes, documentation updates where needed, and no real personal data or secrets.

## Security reporting

Do not report exploitable vulnerabilities in public issues. Use GitHub private vulnerability reporting for this repository if enabled. If unavailable, contact the repository owner privately through a trusted channel and include only the minimum information needed to reproduce and assess the issue.

See [SECURITY.md](SECURITY.md) for the security policy and response expectations.

## Licence

No open-source licence has been selected for this repository yet. Unless and until a licence is added, standard copyright applies and reuse or redistribution is not granted by this README. Public repository visibility does not mean the code is licensed for reuse.
