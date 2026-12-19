# Security policy

Attendly is under active development. A security policy does not imply that the application is deployed, independently audited or certified.

## Supported versions

There are no production releases yet. Security fixes will target the current default branch until a release/support policy is established.

## Reporting a vulnerability

Please do not publish exploitable details, credentials, student information or proof-of-concept data in a public GitHub issue.

Use GitHub's private vulnerability reporting / Security Advisories feature for this repository if it is enabled. If private reporting is unavailable, contact the repository owner through a private channel already known to you and request a secure reporting method. Do not include secrets or personal data in an initial report.

Include:
- affected commit/branch and component;
- concise impact and conditions required;
- safe reproduction steps, avoiding real student data;
- suggested mitigation, if known.

## Response expectations

The project is currently maintained by an individual owner; no guaranteed response or remediation SLA is promised. Reports will be assessed, severity and scope documented, and fixes prioritised according to impact and feasibility. Do not test against production or third-party systems without explicit authorisation.

## Scope

The intended scope includes Attendly-Web source, application APIs, database policies, authentication integration and approved RFID device integration. Provider infrastructure vulnerabilities should be reported to the relevant provider through its own disclosure programme.

## Data handling

Never include real student records, passwords, API keys, device credentials, database dumps or private deployment URLs in vulnerability reports. Redact sensitive values.
