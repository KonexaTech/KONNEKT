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

## Validation of the repair branch

Existing unit/database/security suite:118 PASS,0 FAIL,1 explicit local PostgreSQL-concurrency skip. The two new build/source test files pass. Correct staging-mode mobile compilation and the production-reference exclusion verifier pass; the formerly unsafe default-mode staging command now fails before compilation. Initial browser rerun was interrupted/incomplete and had profile/320px timeouts under shared load; both affected cases were independently rerun with unchanged assertions and passed (profile1/1,320px1/1). This is not a claim that the complete current89-case local browser suite passed. Exact-source CI remains the complete-suite acceptance source.

The freshly disclosed build-tool advisories were repaired without changing Capacitor major version:cross-spawn7.1.2,minimatch11.0.10 and an explicit tar8.0.5 override. Clean locked installation, full dependency audit(0 vulnerabilities), lint, staging native project generation and Capacitor Android synchronization pass. Generated staging package identity remainscom.konnekt.staging. No replacement signing key was generated.

The pre-lock-repair source3a47b6f signed-build workflow47536299298 succeeded with the existing owner-key/pin checks and API26/package/source verification. Its retained artifact contains build evidence only; it is not an APK of the later dependency-repair commit. A fresh final-source signing run must pass before claiming an updated signed candidate.

## Later master scope and additional acceptance work

The later master instruction explicitly preserves KONNEKT's existing Supabase architecture and forbids migration in this workstream. The earlier Neon cutover document is historical planning only, not a current migration action or a provider substitution. No migration was started. The Android8 emulator and restricted private-publication increment is documented in ANDROID_EMULATOR_ACCEPTANCE.md; take actual install/reinstall results from the exact new CI run rather than inferring them from code or unit tests.

Supported normal provider invitations are not exposed by the connected tooling, and no server-role credential/owner browser session is available for invitation or ordinary login. For authorized missing users, an owner must use the existing provider's normal invitation or the installed staging application's normal registration followed by mailbox confirmation and correct private-staging redirect. Do not write Auth rows directly, set another person's password, reset an existing account or silently promote a user to moderation administrator. Account-catalog checks and unauthenticated API rejection are not successful three-account acceptance. Current unauthenticated Edge checks observed cleanup401 and unconfigured TURN/push503; no personal records were changed by these probes.

The actual owner-signed API26 run47565041906 proved installation/activity launch but FAILED welcome rendering. Staging-only official legacy output and pinned URL API compatibility now pass the compiled fallback login/six-tab browser test without reducing assertions. New source must pass actual API26 and complete exact-source CI; no private publication or physical readiness is claimed before that evidence. No new key, Supabase configuration, user record or application design was changed.
