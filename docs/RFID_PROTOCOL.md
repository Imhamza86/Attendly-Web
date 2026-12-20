# RFID reader protocol and firmware contract

**Status (21 December 2026):** Web-side device registry and scan endpoint are merged and hosted; the companion [RFID-Smart-Attendance-System](https://github.com/Imhamza86/RFID-Smart-Attendance-System) repository now contains ESP8266 firmware source and a green PlatformIO NodeMCU compile. Physical wiring, live device provisioning, TLS trust-anchor verification and hardware-in-loop tests remain outstanding.

## 1. Hardware assumptions

Known purchased parts: NodeMCU ESP8266 D1, RC522 reader, two RFID tags/cards, LEDs, buzzer, jumper wires, 16×2 I2C LCD. Confirm exact board, module revisions, buzzer type/current and LCD backpack voltage before final wiring.

Electrical safety:
- RC522 supply is **3.3V only**. Do not connect its VCC to 5V.
- Bare LEDs need suitable series resistors.
- Do not put a resistor in series with RC522 supply.
- Some I2C LCD backpacks pull SDA/SCL to 5V. Verify logic levels and use appropriate level shifting if required.
- Check buzzer current and drive it through a transistor if the GPIO cannot safely drive it.
- Verify all grounds are common and power budget is adequate.
- Confirm cards are compatible 13.56 MHz MIFARE-family tags for the selected RC522 library.

## 2. Proposed pin map (must verify exact board)

| RC522 pin | NodeMCU label | ESP8266 GPIO |
|---|---|---:|
| SDA / SS | D2 | GPIO4 |
| SCK | D5 | GPIO14 |
| MISO | D6 | GPIO12 |
| MOSI | D7 | GPIO13 |
| RST | D1 | GPIO5 |
| 3.3V | 3V3 | — |
| GND | GND | — |
| IRQ | Not connected | — |

LCD I2C pins and buzzer/LED pins are intentionally not finalised until the exact module, pin conflicts and voltage levels are checked.

## 3. Scan lifecycle

1. Detect a card and read UID into volatile memory.
2. Apply local debounce/cooldown and require card removal before another scan.
3. Create a UUID request ID once per physical presentation.
4. Send request over Wi-Fi/TLS to `POST /functions/v1/attendance-scan` with a UUID request ID in the JSON body. The server caches the response by device/request ID.
5. Wait for an authoritative server response.
6. Show IN/OUT success only for `RECORDED_IN` / `RECORDED_OUT`.
7. Show clear rejection for unknown/inactive/limit/revoked device.
8. For timeout or ambiguous 5xx, display “Not confirmed — retrying” and resend the same request ID with bounded backoff.
9. Never generate a new request ID for a retry of the same scan.
10. Clear the UID from working memory after processing where feasible.

The reader cannot infer a physical direction. First accepted scan is IN and second is OUT according to the approved initial rule.

## 4. Device authentication

- Each device gets a random, high-entropy credential at provisioning.
- Credential is transmitted only over validated TLS and stored as a hash server-side.
- The credential is unique per device, revocable and rotatable.
- No fleet-wide shared secret and no credential in frontend source.
- Device ID is not a secret.
- Use a server-checked timestamp/freshness window and unique request ID to reduce replay.
- Do not disable certificate validation to “make HTTPS work.”
- Physical flash extraction remains a residual risk on ESP8266. Revoke/rotate if device is lost or tampered with. Stronger hardware/secure element is needed for stronger key protection.

## 5. Request and response

See [API contract](API_CONTRACT.md), device scan endpoint.

Device sends `deviceId` (provisioned UUID), `requestId` (UUID), `rfidUid`, `sentAt` (timezone-qualified ISO-8601) and `firmwareVersion`. Server derives student, institution, attendance date and IN/OUT event type. The request timestamp must be within five minutes of server time; the endpoint enforces 60 requests/minute per device.

## 6. Server state machine

For each student/institution/day:
- first accepted event → IN;
- second accepted event → OUT;
- subsequent scan → DAILY_LIMIT_REACHED.

Server transaction/lock and database uniqueness constraints are authoritative. Firmware cooldown is only a usability measure.

## 7. Offline policy

V1 does not silently queue attendance as confirmed while offline. If network is unavailable:
- show offline/unconfirmed state;
- do not display success;
- retain at most the minimal pending request metadata needed for a same-ID retry;
- avoid storing raw UID longer than necessary;
- make queue size and expiry explicit;
- require a safe reconciliation policy before any offline attendance mode is introduced.

Offline acceptance would require a new threat model, trusted clock, signed event protocol, secure storage and conflict reconciliation.

## 8. Device lifecycle

- Provision → assign institution/class → test connection → active.
- Monitor last-seen, firmware version and rejected request counts.
- Rotate credential on suspicion or scheduled policy.
- Revoke immediately when lost/retired.
- Retain audit event for provision, assignment, rotation and revocation.
- OTA firmware updates are out of scope until signed update integrity and rollback are designed.

## 9. Companion firmware and hardware validation

- [x] Companion firmware source added in the separate hardware repository; PlatformIO NodeMCU compile passed in Firmware CI run #2.
- [ ] Confirm board and pin labels with exact NodeMCU revision.
- [ ] Confirm RC522 voltage and SPI wiring.
- [ ] Confirm LCD backpack SDA/SCL voltage.
- [ ] Confirm buzzer active/passive type and current.
- [ ] Confirm LED resistors and GPIO current limits.
- [ ] Test card read stability and supported card family.
- [ ] Test Wi-Fi reconnect and TLS certificate validation.
- [ ] Test duplicate request after response loss.
- [ ] Test device restart does not reset attendance state.
- [ ] Test revoked credential and unknown card.
- [ ] Test concurrent scans from two readers.
- [ ] Verify user-visible status is never success before server confirmation.
