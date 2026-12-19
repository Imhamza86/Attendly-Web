# Attendly-Web project status

**Last reviewed:** 2026-12-19  
**Current phase:** Documentation baseline completed; application implementation not started.

## Repository

- Repository: [Imhamza86/Attendly-Web](https://github.com/Imhamza86/Attendly-Web)
- Branch: `main`
- Application code: not yet scaffolded in this repository.
- Hosting/deployment: not selected or authorised.
- README: intentionally left for the project owner to create.

## Completed in this documentation phase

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

## Reference cleanup

The temporary raw design/reference captures were removed from the current branch after their relevant findings were captured in `DESIGN.md` and `docs/REFERENCE_AUDIT.md`. Git history is not rewritten; deletion from the current tree does not erase earlier commits.

## Not yet complete

- React/TypeScript application scaffold.
- CI workflow for Attendly-Web.
- UI components, routes and pages.
- Database migrations, RLS and server functions.
- Authentication/MFA configuration.
- Real data and report queries.
- RFID production endpoint and firmware integration.
- Automated tests and browser QA.
- Security verification and independent review.
- Hosting/domain selection and deployment.

## Next phase

Phase 1 in [ROADMAP.md](ROADMAP.md): inspect repository state, establish application foundation and CI, implement tokens/themes and accessible app shell, then verify build and target viewports. No backend provider or hosting account should be provisioned without approval.
