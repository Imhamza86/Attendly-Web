# Supabase Auth setup and magic-link troubleshooting

**Reviewed:** 21 December 2026  
**App origin:** `https://attendly-web-imhamza86.vercel.app`

## 1. URL Configuration

In Supabase Dashboard, open **Authentication → URL Configuration**.

Set:
- **Site URL:** `https://attendly-web-imhamza86.vercel.app`
- **Additional Redirect URLs:** add `https://attendly-web-imhamza86.vercel.app/**`

Keep only the local development redirect needed by the Vite app, normally `http://localhost:5173/**`. Do not use `http://localhost:3000` for the production site.

Supabase uses Site URL as the default when no redirect is specified. The application currently calls `signInWithOtp` with `shouldCreateUser: false` and `emailRedirectTo: window.location.origin`.

## 2. Magic Link email template

Open **Authentication → Email Templates → Magic Link**.

Review the link in the template. When the application sends an explicit redirect URL, the link should use the redirect supplied by the request:

```html
<a href="{{ .RedirectTo }}">Sign in to Attendly</a>
```

If the template constructs its URL with `{{ .SiteURL }}`, it may ignore the requested production redirect and use the Site URL instead. Keep the template's token/code handling consistent with Supabase's current template guidance; do not remove the required verification parameters.

Supabase documentation: [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) and [Passwordless email sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless).

## 3. PKCE tab handoff

The web client uses PKCE and `window.localStorage` for the auth verifier/session. This allows the browser tab opened from the email link to access the verifier created when the sign-in request was made. This increases session persistence compared with tab-scoped sessionStorage; sign out when finished on shared devices. Browser storage is still JavaScript-readable, so prevent XSS and do not add untrusted scripts.

## 4. Safe test procedure

1. Save the URL Configuration and Magic Link template.
2. Wait until Supabase's email rate limit has cleared; do not repeatedly request links.
3. Open the Vercel app in the browser you intend to use.
4. Request one sign-in link for an invited account.
5. Open that email link in the same browser profile.
6. Confirm the browser remains on the Vercel origin and the app receives a session.
7. Confirm the account reaches the expected membership/onboarding state.
8. For owner/admin, complete TOTP enrollment and challenge before privileged actions.

Do not share the magic-link URL, OTP, access token, refresh token or screenshots containing them.


## 6. First institution owner bootstrap

The invited owner account currently has no active membership. The app supports a guarded first-institution flow, but it appears only when a trusted administrator grants the account the `can_create_institution` **app metadata** flag.

In Supabase Dashboard → **Authentication → Users**, open the invited owner account and edit **app_metadata** to add:

```json
{
  "can_create_institution": true
}
```

Preserve existing app metadata keys such as `provider` and `providers`; merge this flag rather than replacing the entire object. Do not put this flag in user-editable `user_metadata`.

Then:
1. The owner signs in after the redirect configuration is corrected.
2. The app requires TOTP enrollment and a successful authenticator challenge (AAL2).
3. The owner sees the first-institution form.
4. The app calls the guarded `create_institution_with_owner` RPC.
5. The Auth provider refreshes memberships and opens the new owner workspace.

Do not set the flag for ordinary invited users. Do not bypass the RPC with direct SQL or manually insert an owner membership.

## 7. Current unresolved state

A prior click opened `http://localhost:3000`. A later email request was logged with the production redirect, so it is not yet proven whether the clicked link was stale or the email template used `SiteURL`. No new link should be requested until the URL Configuration and template are reviewed and the rate limit has cleared.
