# KONNEKT controlled-beta audit — 5 December 2026

NO-GO. This isolated branch preserves the approved purple/gold six-tab application, existing accounts/encryption/provider data and signing identity. No live deployment, migration, enrollment, account creation/deletion or paid service activation occurred.

## Inspected baseline

- Latest development candidate: `33ffa6dde9766da6016cc5f244d5da8f2519da52` (PR42 merge); source CI run45374507945 PASS. PR36 remains an open draft against main; historical draft PR40/41 are not separate new application defects.
- Last verified signed staging artifact: run45328936486, source `e5563dc8b06326c514ae57f01520e4a3a8902eb0`. Its signing/package evidence must be read before using it; it is not an APK of this new repair commit and not physical acceptance.
- Connected Cloudflare account has no KONNEKT Pages project; no exact-source Cloudflare deployment can be claimed.
- Connected Neon name search finds no KONNEKT project. The current source and APK use the separate historical Supabase staging project, not Neon. See [Neon cutover plan](NEON_CUTOVER_PLAN.md).

## Repairs

1. Reproduced `KONNEKT_BUILD_TARGET=staging npm run build:mobile` succeeding in Vite production mode and embedding the production backend. Vite now refuses a staging native target without `--mode staging`, before compiling. Staging mode also uses the exact existing staging-origin/public-integration validator instead of accepting an arbitrary non-production Supabase project. Production/default builds retain their existing selection.
2. Added an exact-source manual staging APK rebuild entry point and explicit candidate-branch/source checks. Main, unreviewed branches, tags, malformed commits and mismatched requested SHA are refused. Existing stable key, package, API26, certificate and embedded-source checks remain mandatory. The isolated audit branch can exercise the same build through its push trigger.
3. New manual/audit builds upload signing/source metadata only; no APK is retained in this public repository. The prior historical QA-branch behavior remains unchanged. An approved private APK delivery destination is required before distributing a new signed candidate. No replacement signing keys or upload credentials were invented.

## Fresh read-only backend findings

All31 public tables have RLS; both media buckets remain private with50MiB limits. The current installed Storage policy is `social objects require visible content`; passkey backups require an authorized session; `konnekt_private.session_allowed` exists; cleanup-social-media Edge Function is ACTIVE. Four security migrations from24November are installed. Older22/23November reports describing these proposals as absent are historical and must not be repeated as current findings.

The 14-day beta control is disabled with null start/end and zero enrolled testers. This is not an active20-person controlled beta. Read-only catalog presence is not fresh three-account/live media proof. No fixture identity, credential, media path or private catalog dump is published in this document.

## Remaining acceptance

Required separate-Neon/private-Cloudflare migration; final-source live three-account authorization and encrypted messaging/media/recovery; reviewed enrollment/expiry activation; two-phone voice/video/group calls and relay/reconnect; no-Firebase Android push architecture; private APK distribution; same-certificate install/upgrade; backup/restore/deletion operations evidence. Physical tests must use authorized fixtures and preserve existing app storage and keys.
