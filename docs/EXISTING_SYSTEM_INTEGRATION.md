# Existing RFID prototype and Attendly integration boundary

**Reviewed:** 21 December 2026  
**Hardware/firmware repository:** [RFID-Smart-Attendance-System](https://github.com/Imhamza86/RFID-Smart-Attendance-System)  
**Staff web application:** [Attendly-Web](https://github.com/Imhamza86/Attendly-Web)

## 1. Why there are two repositories

- `RFID-Smart-Attendance-System` owns the ESP8266/RC522 firmware, circuit and component documentation, physical validation, legacy Apps Script prototype and a project dashboard.
- `Attendly-Web` owns the staff application, Supabase database/Auth, attendance engine, reports, device registry and current scan API.
- Their websites are separate: the hardware project dashboard is hosted on GitHub Pages; the staff workspace is deployed on Vercel.
- Keep source code, secrets, CI and deployment independent. Cross-link the repositories and align only the published API contract and attendance semantics.

## 2. Existing prototype facts

The hardware repository contains a Google Apps Script/Google Sheets prototype. Its `doPost` handler passed five simulated smoke assertions: first scan IN, same-request retry idempotency, second scan OUT, third scan rejection and unknown-card rejection.

Those tests invoked the Apps Script handler directly with simulated requests. They do not demonstrate a deployed Apps Script web app, external HTTPS transport or physical hardware integration. The legacy contract uses a shared key in its JSON body and remains documented as v1 prototype history.

The hardware repository now also contains ESP8266 firmware source targeting the current Attendly device API. Its PlatformIO NodeMCU build passed in Firmware CI run #2. This is compile evidence only; physical board and hardware-in-loop verification remain open.

The hardware dashboard is a separate presentation preview with illustrative data. It is not the staff workspace or live attendance backend.

## 3. Current target architecture

```text
ESP8266 + RC522
  └─ per-device bearer credential over validated HTTPS
       └─ Attendly-Web attendance-scan Edge Function
            └─ tenant-scoped Supabase Postgres transaction
                 └─ staff attendance register and reports
```

The current device request contains `deviceId`, `requestId`, `rfidUid`, `sentAt` and `firmwareVersion`. The server verifies device credentials/status, freshness, rate limits and RFID credential fingerprint, then determines the attendance event. Firmware must use the same request ID on uncertain retries and signal success only after a confirmed server response.

See [RFID protocol](RFID_PROTOCOL.md) and the hardware repository's [firmware setup](https://github.com/Imhamza86/RFID-Smart-Attendance-System/tree/main/firmware).

## 4. Security and architecture boundary

- Do not copy the Apps Script shared secret, spreadsheet ID, deployment URL or Script Properties into Attendly-Web.
- Do not copy Supabase service-role keys, Edge Function secrets or user sessions into firmware or the public hardware dashboard.
- The device receives only its own provisioned bearer credential, which can be rotated or revoked.
- Never place device credentials in Git, screenshots, serial logs or Vite `VITE_*` variables.
- RFID UIDs are cloneable identifiers; HMAC fingerprinting protects stored lookup values but does not make the card itself uncloneable.
- ESP8266 flash can be physically extracted; treat a lost or compromised device as a credential revocation event.

## 5. Integration sequence

1. Finish Attendly Auth redirect and authorized institution onboarding.
2. Add institution classes, students and RFID credential records using the staff workspace.
3. Provision a device and assign it to the intended class.
4. Put its one-time bearer credential in the ignored local firmware secrets header.
5. Configure Wi-Fi and the verified TLS trust anchor.
6. Flash the ESP8266 and test one controlled card scan.
7. Verify the server response and the corresponding event in Attendly-Web.
8. Test IN, OUT, duplicate retry, unknown/inactive card, daily limit, revoked device, Wi-Fi loss and uncertain timeout.
9. Only after acceptance, record the hardware-in-loop result and use the system in a demonstration.

The legacy Apps Script endpoint is not required for this path and must not be treated as the current firmware backend.

## 6. Data migration boundary

The existing Apps Script/Sheets test data is synthetic. Do not import it into Attendly without explicit approval and a reconciliation plan. If a future migration is needed:
- use institution-approved stable student identifiers, not names;
- preserve event IDs/timestamps and source timezone where possible;
- detect duplicate cards, request IDs and event IDs;
- do not invent missing OUT events;
- import into a controlled staging environment first;
- produce imported/skipped/conflict counts and preserve rollback evidence.

## 7. Source-of-truth rule

The legacy Apps Script backend is authoritative only for its own isolated prototype tests. Attendly-Web is the target system for the current device protocol and hosted attendance workflow. Do not dual-write or let two backends independently determine IN/OUT state.
