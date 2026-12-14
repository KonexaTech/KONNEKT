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

## Professional application sprint

- **Before.** The Android asset installer would copy a misplaced launcher bitmap into a density folder without checking its dimensions.
- **After.** The installer validates the existing five legacy and five adaptive foreground PNG dimensions before writing any generated launcher resources, and rejects an invalid splash image header.
- **Verified locally.** Lint, all three targeted asset/permission tests, and the runtime feature census passed. All 33 fixture destinations opened with Back or main-tab navigation; 177 nested controls were observed and were left unverified unless separately exercised. These checks use mocks or disposable fixtures and do not establish hosted acceptance.
- **Configuration still required.** The existing signed emulator build passed. The private publication report still requires KONNEKT_PRIVATE_APK_PUBLISH_TOKEN. A new APK containing the requested art is not available.
- **Branding.** [Asset inventory and standards](BRANDING.md) identifies the currently shipped assets with SHA-256. The approved inline board is visually available, but its image bytes are needed before cropping and repackaging. Current artwork and signing identities were preserved.
- **Functionality register.** [Source controls with action-level evidence](UI-VERIFICATION.tsv) starts from the prior source inventory and records unexercised declarations explicitly. See [UI runtime routes](UI-RUNTIME-ROUTES.tsv) for the browser census. The final hosted and physical suites remain open.
- **Dependency audit.** Fresh npm audit reports found zero vulnerabilities across this repository’s root, Worker and Android wrapper lockfiles that are present.

Before promoting this handover branch, review the intended deployment ref, rerun the protected acceptance workflow once its configuration is correct and compare the installed APK's signer and version with the new candidate. Use the existing [five-app physical device checklist](https://github.com/KonexaTech/Konexa-Delivery/blob/a2256ca7f9d8728b86f6705b12e39a3d999c13a9/PHYSICAL-DEVICE-TESTING.md).

The final local unit run passed 127 tests and skipped the real PostgreSQL concurrency fixture. The browser run passed 89 tests and skipped its opt-in legacy bundle case. Web and mobile web builds passed. The three Android resource/permission checks also passed as a focused run.
