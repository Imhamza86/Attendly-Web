# Engineering and design references

**Last reviewed:** 2026-12-19. Re-check versions and terms before implementation/release.

## Security

- [OWASP Application Security Verification Standard (ASVS)](https://asvs.owasp.org/) — use stable 5.0.0 as the application verification baseline; Level 2 is the proposed target for Attendly, not a certification claim.
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) — implementation guidance for authentication, sessions, authorization, validation, CSRF, CSP, logging, uploads and other controls.
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
- [NIST SP 800-218 Secure Software Development Framework](https://csrc.nist.gov/pubs/sp/800/218/final) — integrate secure development practices into the SDLC.
- [GitHub security features](https://docs.github.com/en/code-security) — secret scanning, dependency review, Dependabot and code scanning; availability depends on repository plan/settings.

## Accessibility and web platform

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) — target AA, with automated and manual evaluation.
- [React documentation](https://react.dev/learn) — component and application implementation guidance.
- [Vite documentation](https://vite.dev/guide/) — build and environment configuration; all client-exposed values are public.

## Data platform candidate

- [Supabase architecture](https://supabase.com/docs/guides/getting-started/architecture)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase backups](https://supabase.com/docs/guides/platform/backups)

Provider docs explain platform capabilities, not Attendly's configured security. Attendly must implement and test its own policies, functions, secret handling and backup procedures.

## India privacy references

- [Digital Personal Data Protection Act, 2023 — India Code](https://www.indiacode.nic.in/bitstream/123456789/22037/1/a2023-22.pdf)
- [Digital Personal Data Protection Rules, 2025 — Gazette of India, G.S.R. 846(E)](https://egazette.gov.in/WriteReadData/2025/267650.pdf)
- [MeitY official copy of DPDP Rules, 2025](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf)
- [PIB backgrounder on DPDP Rules notification](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190655)

The Act and Rules have phased commencement provisions. Check the latest Gazette notifications and obtain qualified legal review before processing real student data; do not treat a generic software checklist as a legal compliance opinion.

## UI component and motion research

- [Bencho](https://bencho.dev/about) · [Documentation](https://bencho.dev/docs) — interactive React blocks; free blocks are described as MIT-licensed, while paid offerings differ.
- [BoardUI](https://www.boardui.com/getting-started) — React 19 + Tailwind v4 dashboard system, source components and React Aria foundation.
- [Transitions.dev](https://transitions.dev/detail.html?doc=introduction) — CSS/React motion patterns and shared motion tokens.
- [Beautiful UI / Notchset](https://beautiful-ui.dev/docs) · [Installation requirements](https://beautiful-ui.dev/docs/installation) — source components, React 19 and Tailwind v4 compatibility.

No third-party library is approved by this list. Review exact component licence, dependencies, security, accessibility, maintenance and visual consistency before adoption.
