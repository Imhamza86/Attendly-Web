# Attendly-Web project status

**Last reviewed:** 2026-12-19  
**Current phase:** Phase 1 — repository and engineering foundation.

## Repository

- Repository: [Imhamza86/Attendly-Web](https://github.com/Imhamza86/Attendly-Web)
- Branch: main
- Product, architecture and security baseline: documented in Phase 0.
- Hosting/deployment: not selected or authorised.
- README: added in Phase 1 with project overview, setup, scripts, architecture, security, roadmap and contribution guidance.

## Phase 0 — completed

- Product requirements and scope.
- Design system and reference-derived design decisions.
- Application architecture and platform ADR.
- Data model and attendance event integrity ADR.
- API contract and RFID device protocol.
- Role/permission matrix.
- Security standard and threat model.
- Privacy/data governance baseline.
- UX/navigation/page interaction specification.
- Accessibility requirements.
- QA strategy and release checklist.
- Operations, deployment plan and incident response.
- Environment/secret handling.
- Roadmap, open decisions, requirements traceability and glossary.
- Existing RFID prototype boundary and migration plan.
- Reference provenance and UI library evaluation.

## Phase 1 — implementation started

- React + TypeScript + Vite application foundation.
- React Router route tree and responsive application shell.
- Semantic Attendly CSS tokens and light/dark token foundations.
- Overview preview using explicitly labelled synthetic sample data.
- Navigation foundations for overview, attendance, students, classes, devices, reports, team and settings.
- Search-dialog navigation preview.
- TypeScript, ESLint and Vitest tooling.
- GitHub Actions quality workflow.
- Project README and .env.example.

## Not yet complete

- Dependency installation and local execution verification in a Node environment.
- Browser visual QA at 390×844, 768×1024 and 1440×900.
- Theme switching UI and full contrast verification.
- Complete module workflows and pages.
- Database migrations, RLS and server functions.
- Authentication/MFA configuration.
- Real data, RFID ingestion, reports and export queries.
- Security verification and independent review.
- Hosting/domain selection and deployment.

## Phase 1 gate

The GitHub repository contains the implementation scaffold and CI workflow. The gate is not marked passed until dependency installation, typecheck, lint, tests and production build succeed in CI, and responsive visual review is completed at the documented target viewports.

No backend provider or hosting account has been provisioned. No real student data or credentials are included.
