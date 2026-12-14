# KONNEKT agent guidance

- Read [HANDOVER.md](HANDOVER.md) and verify the remote and source SHA before work. Continue from the current reviewed ref listed there. Update the evidence only after checking the actual results.
- Keep scope to private staging and existing features. Use isolated fixtures and preserve existing accounts, records, application IDs, owner signers, and approved designs. Keep credentials scoped and out of logs and Git. Preserve the existing platform and security controls.
- Follow existing lockfiles, workflow guards and deployment refs. Use named TEST fixtures for hosted writes. Avoid enabling public artifact delivery. Verify the exact APK bytes and installed signing baseline before device upgrades.
- Record source SHA, test command and outcome, deployment identifier and private artifact evidence. Record skipped or blocked checks explicitly. Preserve completed evidence in the handover after each milestone.

- Read [BRANDING.md](BRANDING.md) before changing any icon, manifest or splash asset. Derive resources from the approved source artwork, verify the recorded asset provenance and preserve the owner signing identity.
- Use [UI-VERIFICATION.tsv](UI-VERIFICATION.tsv) for action-level evidence. Move a row out of NOT_EXERCISED only when a matching automated test or controlled-device result proves the action for its role and surface.
