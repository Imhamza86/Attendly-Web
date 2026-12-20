# Attendly-Web and RFID hardware integration

**Last reviewed:** 21 December 2026

## Separate project responsibilities

| Repository | Responsibility | Deployment |
|---|---|---|
| [Attendly-Web](https://github.com/Imhamza86/Attendly-Web) | Staff workspace, Supabase Auth/database, attendance engine, reports, device registry and scan API | [Vercel](https://attendly-web-imhamza86.vercel.app) |
| [RFID-Smart-Attendance-System](https://github.com/Imhamza86/RFID-Smart-Attendance-System) | ESP8266/RC522 firmware, circuit/hardware documentation, physical tests, project dashboard and legacy Apps Script prototype | [GitHub Pages dashboard](https://imhamza86.github.io/RFID-Smart-Attendance-System/) |

These are independent repositories and deployments. The GitHub Pages dashboard is a presentation preview, not the staff application. The hardware repository's legacy Google Apps Script/Sheets backend is retained as prototype history and is not the current firmware target.

## Current device API

Endpoint:

```text
POST https://naueetpouqmhchyepxix.supabase.co/functions/v1/attendance-scan
```

Headers:
- `Authorization: Bearer <per-device credential>`
- `Content-Type: application/json`

Request body fields:
- `deviceId`: provisioned device UUID
- `requestId`: UUID generated once per physical presentation; reused for retries
- `rfidUid`: normalized hexadecimal card UID
- `sentAt`: timezone-qualified ISO-8601 timestamp
- `firmwareVersion`: firmware version string

The server verifies the device credential and status, freshness, rate limit and card fingerprint. It performs the attendance transition atomically and returns the authoritative result. Firmware must only signal success for `ok=true` and `RECORDED_IN` or `RECORDED_OUT`.

Full contract and safety details: [RFID protocol](RFID_PROTOCOL.md).

## Device onboarding

1. Complete the owner sign-in, TOTP MFA and institution bootstrap in Attendly-Web.
2. Create the institution's classes, students and RFID credential records.
3. Provision a device and assign it to the correct class.
4. Copy the one-time device bearer credential into the ignored local `firmware/include/secrets.h` in the hardware repository.
5. Configure Wi-Fi and the verified TLS root CA locally.
6. Flash the firmware and run the physical acceptance tests.

Never put device credentials, Supabase service-role keys or Edge Function secrets in the dashboard or public repository. If a one-time credential is lost, rotate it in Attendly-Web.

## Verification status

- [x] Device registry and scan endpoint implemented in Attendly-Web.
- [x] Hosted device migration and `attendance-scan` Edge Function deployed.
- [x] Hardware repository firmware source implemented and PlatformIO NodeMCU build passed.
- [ ] Auth redirect and first institution onboarding live-verified.
- [ ] Device provisioned against a real institution.
- [ ] TLS root CA validated on the physical ESP8266.
- [ ] Physical RC522 scan accepted by the hosted endpoint.
- [ ] IN/OUT, unknown card, inactive card, revoked device, daily limit and uncertain retry tested end-to-end.
- [ ] Attendance visible in the staff workspace and reports.

The integration is not complete until the physical device and hosted backend have been exercised together.
