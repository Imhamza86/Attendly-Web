# Attendly UX and interaction specification

**Surface:** Operate · **Status:** Product design baseline, not implemented UI.

## 1. Navigation shell

Desktop:
- Collapsible left rail with persistent active state and tooltips for icon-only mode.
- Workspace/institution context visible.
- Top bar contains page context, global search/command palette, notification centre and profile menu.
- Main content uses a consistent page header, primary action and content grid.
- Floating quick-navigation dock may supplement navigation; it must not obscure content or replace the accessible primary navigation.

Mobile:
- Compact top bar with page title and high-priority actions.
- Bottom navigation for a small set of most-used areas; overflow route list remains accessible.
- Filters and table actions move into accessible sheets/popovers.
- No horizontal page overflow.

## 2. Page specifications

### Overview
- Header: greeting/context, institutional date and last-updated state.
- Metrics: present IN, pending OUT, absent/unknown only if data supports those concepts, active students, active devices.
- Attendance trend and class breakdown with explicit range and timezone.
- Recent accepted events and exceptions.
- Device health panel with last-seen, not a fake live light.
- Every metric links to the filtered underlying records.

### Live Attendance
- Live connection state (connected/reconnecting/offline) and last event time.
- Filter by class, device, date/session and event type.
- Feed rows show student, class, IN/OUT, server time and reader.
- Unknown/inactive/rejected scans are visible only to authorised roles and with privacy minimisation.
- Provide manual refresh fallback and clear stale-state notice.

### Students
- Search by student number/name; filter class and active status.
- Bulk import with preview, validation report, duplicate handling and rollback-safe job.
- Student profile shows permitted details, class, card status and attendance history.
- Card assign/revoke actions are admin-only and audited.
- Deactivation does not delete historical attendance.

### Classes & Sessions
- Class/division list, academic year, faculty assignments.
- Session schedule is future scope unless institution policy is confirmed.
- Class detail shows roster and attendance summary.

### Attendance
- Daily register with institutional date, IN and OUT columns and explicit missing OUT.
- History filters with bounded date range.
- Correction flow captures reason, actor and approval where required.
- Original events remain visible in history; corrected state is distinguished.

### Reports
- Attendance by date, class, student and period.
- Explain how percentages and denominator are calculated.
- Empty and partial data states are explicit.
- Export preview, row count, permission check, audit event and expiring download.

### Devices
- Device registry, assignment, state, last seen, firmware, credential status.
- Device detail shows connection tests and redacted event diagnostics.
- Provisioning displays a credential once; no later reveal.
- Rotate/revoke actions require confirmation and audit.

### Team & Roles
- Invite, resend, revoke, suspend and change role according to policy.
- Show class scope for faculty.
- Owner transfer requires strong re-authentication and explicit confirmation.
- Never display invitation tokens.

### Notifications
- Read/unread state persists server-side.
- Mark one/all read; notification preferences are per user.
- Notification text avoids unnecessary student personal data.

### Settings
- Institution profile and timezone.
- Academic calendar.
- Attendance policy.
- Appearance: system/light/dark, density and motion preference.
- Account/security: MFA, sessions, recovery.
- Integrations and connection status.
- Data export/retention controls according to approved policy.

## 3. Interaction rules

- Every visible control has a real action or is visibly disabled with an explanation.
- Confirm destructive or privilege-changing operations.
- Use optimistic UI only when rollback/error is reliable; otherwise wait for server confirmation.
- Search has keyboard navigation, clear query and no-results state.
- Command palette supports keyboard and screen-reader announcement.
- Dialog focus is trapped/restored; Escape closes only when safe.
- Tables preserve filters during detail navigation where practical.
- Toasts confirm completed actions; important errors also appear inline.
- Live status must reflect a real subscription/heartbeat and show stale/disconnected state when lost.
- Dates display in institution timezone; store event instants in UTC.

## 4. Data states

Every data-driven page must handle:
- initial loading/skeleton;
- no records yet (onboarding guidance);
- no results for current filters;
- partial data;
- stale data;
- network/offline;
- server error with retry;
- permission denied;
- expired session;
- successful mutation;
- validation failure;
- conflict or duplicate request.

## 5. Search and keyboard shortcuts

- Ctrl/Cmd+K: open command palette.
- Esc: close palette/menu/dialog where safe.
- /: focus page search only when not typing in an input/textarea/contenteditable.
- Navigation shortcuts must be discoverable and configurable or removable.
- All shortcut actions must have visible UI alternatives and not conflict with assistive technology/browser defaults.

## 6. Reference adaptation

Use the supplied reference's compact top navigation, tonal card surfaces, subtle depth, strong typographic hierarchy, command search, status animation and floating navigation as inspiration. Replace all CRM entities and sample copy with attendance semantics. Avoid copying brand marks, people imagery, code or unlicensed assets.
