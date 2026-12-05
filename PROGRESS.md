# KONNEKT beta progress

**Status: HOLD — private beta is not ready for enrollment or public release.** This report records evidence available on 5 December 2026; it does not claim that a staged proposal has been applied or that a generated APK passed physical-device acceptance.

## Verified engineering work

- **PR #36 candidate** `development/voice-media-release-20261122`, head `33ffa6dde9766da6016cc5f244d5da8f2519da52`: repairs encrypted voice retries/recording lifecycle, private PDF/text attachments, private-bucket Reel/Status resolution and stale session messaging; keeps existing keys, records, six tabs, approved purple/gold UI and assets. Exact-head CI logs show 118 unit/database/security assertions passing, 89 browser tests passing, and the separate PostgreSQL concurrency job executing. CI, lint/build/audit details are linked from [PR #36](https://github.com/KonexaTech/KONNEKT/pull/36). The synthetic browser/audio tests do not establish physical-device behavior.
- **PR #40** `qa/konnekt-staging-public-key-pin-20261124`, head `a890ec9b4389f65b991aa9771d9c475997dfb5a2`: exact-source checks report 117 passed, zero failed, one locally skipped real-PostgreSQL test; the CI job separately provisions PostgreSQL and runs the race test. The stable Android job reached APK verification/artifact steps, but the available log extract does not establish a successful uploaded artifact. It is not accepted as a signed-build pass until the exact run conclusion and artifact/evidence are confirmed. See [PR #40](https://github.com/KonexaTech/KONNEKT/pull/40).
- **PR #41** `development/beta-authorization-inventory-20261123`, head `9d514ef4809e93c73dc410c586849934bcbbdfe0`: exact-source CI reported 118 passed, zero failed, one locally skipped case; browser suite 89 passed and the separate PostgreSQL concurrency test ran. The inventory is `BEGIN READ ONLY`/`ROLLBACK`, excludes aggregates from `pg_get_functiondef`, and changes no schema or data. See [PR #41](https://github.com/KonexaTech/KONNEKT/pull/41).
- Read-only staging evidence recorded in PR #36 confirms the existing Supabase architecture: Supabase Auth, PostgreSQL/RLS, private Storage buckets and Realtime on the dedicated `konnekt-staging` project. The social-object visibility migration is already installed; do not reapply it or run its permissive rollback.

## Remaining release gates

1. Owner review and staging-only approval/application of the **separate** session-revocation, passkey-backup policy/grants, and social-media cleanup proposals. Cleanup Edge Function is not deployed; no production migration is authorized or needed here.
2. Confirm PR #40 exact Android workflow conclusion, stable-signing certificate check and APK artifact/evidence for its exact commit. Do not generate or substitute a new signing key.
3. Complete real staging cleanup and focused session/passkey authorization checks only after the owner-approved changes are in place; preserve all accounts, keys, existing records and unapproved fixture media.
4. Install and same-certificate upgrade the final APK on two physical Android devices (Android 8+); test messaging/media, voice/video calls, Reels/Status, push in foreground/background/closed states, network loss/recovery, sign-out and account switching.
5. Close remaining operational, privacy/legal and recovery/restore checks; then request explicit beta/release approval.

No PR has been merged, no public release made, no production data changed, no paid service/Firebase introduced, and no replacement key generated. No final APK artifact, real-phone test, or passing live session-revocation/passkey/cleanup result is claimed here.
