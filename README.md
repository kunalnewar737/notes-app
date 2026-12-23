# Setup
1. `npx web-push generate-vapid-keys`
2. Create a Supabase project and run supabase/schema.sql in its SQL editor.
3. `npx supabase link --project-ref REF`
4. `npx supabase secrets set VAPID_PUBLIC_KEY=.. VAPID_PRIVATE_KEY=.. VAPID_SUBJECT=mailto:you@example.com APP_ORIGIN=https://your-app.vercel.app`
   (optional: NOTIF_TITLE, NOTIF_BODY)
5. `npx supabase functions deploy push --no-verify-jwt`
6. Put the function URL and PUBLIC key in config.js.
7. Deploy this folder to Vercel as a static site (no build step). APP_ORIGIN must match it exactly, no trailing slash.

# Using it
- Same phone: enable notifications in the ••• menu.
- Two devices (needed for a silent Watch tap): copy the pairing code to both; enable only on the receiver, then lock it.
- Keep the pairing code private: anyone with it can trigger or subscribe. There is no rate limit yet.

# Test checklist
Type, Undo (one alert). Done (no alert, text kept). Background and closed app. Watch with iPhone locked. Light and dark.
