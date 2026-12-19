# Attendly contribution workflow

## 1. General rules

- Read [PRODUCT.md](../PRODUCT.md), [DESIGN.md](../DESIGN.md) and relevant docs before changing behaviour.
- Inspect existing code before editing. Preserve working functionality and avoid unrelated rewrites.
- Keep changes focused and explain why.
- Do not commit real secrets, student data, database dumps, screenshots with personal data or device credentials.
- Never claim a test passed unless it was actually run.
- Update docs and tests with the implementation.

## 2. Branch and commit practice

- Use a short-lived feature branch for implementation work.
- Use pull requests for review; protect the default branch where repository settings allow.
- Commit messages should describe intent, e.g. `feat(attendance): add daily register`.
- Avoid force-pushes to shared/default branch.
- Review dependency and lockfile changes before merge.

## 3. Change requirements

Every feature PR should include:
- problem and user role;
- requirements/acceptance criteria;
- affected routes, components, API and data tables;
- permission and tenant-scope analysis;
- validation and error-state behaviour;
- migration and rollback considerations;
- tests and actual results;
- screenshots or recordings without personal data when UI changes;
- documentation updates.

## 4. Database and security review

- Migrations are versioned and reviewed.
- RLS is enabled for new exposed tables in the same change.
- Every new API/function documents authentication, authorization, validation, rate limit and audit behaviour.
- Privileged functions must not trust client-supplied tenant IDs or roles.
- Attendance events and audit events are not silently mutated.
- Security-sensitive changes receive explicit review.

## 5. UI quality

- Use semantic design tokens.
- Ensure keyboard/focus, reduced motion, labels and error states.
- Test responsive layouts and both themes.
- Every visible control must have a meaningful action.
- Avoid copying third-party source/assets without checking licence and attribution requirements.

## 6. Pull request checklist

- [ ] Scope is focused and docs updated.
- [ ] Build/lint/typecheck pass.
- [ ] Tests added/updated and run.
- [ ] RLS and permission tests included for data access changes.
- [ ] No secret or personal data in diff.
- [ ] Responsive/accessibility checks completed for UI changes.
- [ ] Migrations and rollback implications documented.
- [ ] Known limitations and untested areas stated.
