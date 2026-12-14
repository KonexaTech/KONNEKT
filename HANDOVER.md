# KONNEKT staging handover

Updated 14 December 2026. Application evidence below is pinned to `39f6b9864a0cb93516290c1d51ecea1f037befda` on `repair/beta-readiness-audit-20261205`. The handover commit is separate from the application and release refs.

## Evidence and decision

- [Repair checks](https://github.com/KonexaTech/KONNEKT/actions/runs/47784068757) and [exact-source Android CI](https://github.com/KonexaTech/KONNEKT/actions/runs/47784062211) passed, including owner-pinned signing, Android 8 emulator launch and same-signer in-place update.
- [Signing evidence](https://github.com/KonexaTech/KONNEKT/actions/runs/47784062211/artifacts/16044252351) is listed. The public repository retains evidence only on the audit build ref. Physical Android and authenticated cross-device acceptance remain open.

- Fresh local lint, web/mobile builds, 126 unit passes and 89 browser passes completed on this source. The default commands skipped one real-PostgreSQL fixture and the opt-in legacy scenario. The exact staging-mode bundle check and all four compiled Chromium checks passed separately, including the legacy scenario. The local PostgreSQL concurrency test still requires psql and a disposable konnekt_cleanup_test database. The package-lock audit reported zero findings.
- [New exact-source private-candidate run](https://github.com/KonexaTech/KONNEKT/actions/runs/49299439438) completed successfully. It passed owner signing, APK verification, Android 8 installation and launch, and pinned in-place update. [Build evidence](https://github.com/KonexaTech/KONNEKT/actions/runs/49299439438/artifacts/16758851940) is listed. No corresponding APK draft was visible to the agent in the approved private repository. A successful publication step may still record BLOCKED. Review private-publication.json or the job summary before claiming distribution.

**Physical-device readiness remains open.** Existing UI automation covers representative journeys. An exhaustive action-by-action audit across all roles and viewports is still pending. Treat build, local fixture, hosted and physical evidence as separate checks.

## Exact continuation

1. Use `npm ci`, `npm run lint`, `npm test`, `npm run build`, `npm run build:mobile` and `npm run test:browser`. Keep the documented isolated staging backend. Local browser routing uses fixtures and does not prove live account behavior.
2. Use qa-staging-apk.yml on an exact reviewed ref. Preserve the existing signing pin and use only the approved private draft publication path. The publication report can record BLOCKED even when Android CI is green. Record the actual private release asset and independently verify it before distribution.
3. On two approved devices, test account login, profile, messaging and call/notification interactions, permission denial and restart. Verify stable-signer update with retained synthetic data and leave existing installs intact.

Inspect managed cloud connectivity and credential metadata again if settings change. An HTTP 403 from the repository Secrets API prevents metadata readback. Use guarded CI or permitted management-plane checks to distinguish credential absence from authorization and network denial. Record only sanitized outcomes and exact source/run IDs. Do not expose secret values, change production or bypass distribution guards.

## Final blocker sprint

A read-only Actions job reads the original Android run's publication report and emits only an allowlisted success or blocker. It cannot publish an APK or disclose a private link. Use its result to distinguish a missing publication binding from a completed private draft.

[UI control inventory](UI-CONTROLS.tsv) lists source declarations and bindings, with file and line references. It includes legacy markup and dynamic control factories. Counts are source entries, not executed actions. Use the existing browser suites and controlled device checks for runtime role coverage.

## Verified sprint outcomes

The [private publication evidence check](https://github.com/KonexaTech/KONNEKT/actions/runs/49302873293) confirmed `missing_KONNEKT_PRIVATE_APK_PUBLISH_TOKEN`. The owner must configure only that repository secret in KONNEKT Actions using an approved credential scoped to reading the destination repository and writing releases/assets in the existing private Konexa-Delivery repository. The signed candidate previously passed Android 8 CI, but this run never retained an APK in the public repository. Rerun qa-staging-apk.yml on the exact reviewed ref after the private binding is configured, then confirm PRIVATE_DRAFT_UPLOADED and verify the downloaded bytes. Preserve existing signing keys.
