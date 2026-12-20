# Attendly documentation

This is the documentation home for the Attendly Web application. It is intentionally separate from the hardware/firmware repository.

## Product and experience
- [Current project status](PROJECT_STATUS.md)
- [Supabase Auth setup and magic-link redirect](AUTH_SETUP.md)
- [Existing RFID prototype and migration boundary](EXISTING_SYSTEM_INTEGRATION.md)
- [Product requirements](../PRODUCT.md)
- [Design system](../DESIGN.md)
- [UX and interaction specification](UX_SPEC.md)
- [Reference audit and provenance](REFERENCE_AUDIT.md)
- [Roadmap and phase gates](ROADMAP.md)
- [Open decisions and dependencies](OPEN_DECISIONS.md)
- [Requirements traceability](REQUIREMENTS_TRACEABILITY.md)

## Engineering
- [Architecture](ARCHITECTURE.md)
- [Architecture decision record: proposed stack](decisions/0001-platform-architecture.md)
- [Design/reference component policy](decisions/0002-reference-and-component-policy.md)
- [Attendance event integrity decision](decisions/0003-attendance-event-integrity.md)
- [Data model](DATA_MODEL.md)
- [Role and permission matrix](PERMISSIONS.md)
- [Domain glossary](GLOSSARY.md)
- [API contract](API_CONTRACT.md)
- [RFID device protocol](RFID_PROTOCOL.md)
- [Companion hardware/firmware integration](HARDWARE_INTEGRATION.md)
- [Environment and configuration](ENVIRONMENT.md)
- [Deployment plan](DEPLOYMENT.md)
- [External references](REFERENCES.md)

## Security and privacy
- [Security standard](SECURITY.md)
- [Threat model](THREAT_MODEL.md)
- [Privacy and data governance](PRIVACY.md)
- [Incident response](INCIDENT_RESPONSE.md)

## Quality and operations
- [Accessibility](ACCESSIBILITY.md)
- [Quality assurance](QA.md)
- [Operations and recovery](OPERATIONS.md)
- [Release checklist](RELEASE_CHECKLIST.md)
- [Contribution workflow](CONTRIBUTING.md)

## Documentation rules

- Requirements are normative only where marked **MUST** or **MUST NOT**.
- **Proposed** decisions are not deployed facts.
- **Verified** means the implementation or external service has actually been tested and evidence is recorded.
- Update relevant docs in the same pull request as behaviour or schema changes.
- Never put real secrets, student personal data, production URLs containing credentials, or private exports in Git.
- This documentation does not constitute legal advice or a third-party security certification.
