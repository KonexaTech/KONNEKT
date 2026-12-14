# KONNEKT branding handover

The founder's approved reference is the five-tile board provided on 14 December 2026. Target: Purple and gold tile with a group of people. Preserve the visual composition, wordmark, KonexaTech identity and colours. The board was visible inline. Its original pixel data was unavailable to the repository tooling. These hashes identify the **current build assets**; no board extraction or permanent replacement was performed.

## Current asset inventory

Manifest references resolve locally. The PNG dimensions match their manifest declarations.

| Path | Pixels | SHA-256 |
|---|---|---|
| `manifest.webmanifest` | — | `1ff30756a4a23b5a734e14bbcc2ad8868482c58bc8b8c451625daa2a5448f7f5` |
| `konnekt-1024.png` | 1024 × 1024 | `197fabbd5c60c5d5d5b3614cf1ce897e4b0e9faa8af14a78b4f498a8c1751e32` |
| `konnekt-192.png` | 192 × 192 | `597b99bfaec79b334b1bd4ea488b73e911e8cc6de2d1a86b34a6ce0f4ad7b0e4` |
| `konnekt-512.png` | 512 × 512 | `44106300b3310f51f680a5e19afdf802629313515b7821912e8e877566c7f875` |
| `konnekt.svg` | — | `e3a53e93128fd9b28192eedd9025d1a92c77f5bd306fd1f002a8aa483f7c94cd` |
| `splash.png` | 512 × 512 | `2e7ce440e9779365dd778c2ee4ea428155bee14ef9e5709fb9fb0c0eb03607c0` |
| `ic_launcher.xml` | — | `4c28ffc47c9f06090ef70265efa5fa13b106bb1dc09e411a8361e5ad24dc29c2` |
| `ic_launcher_round.xml` | — | `4c28ffc47c9f06090ef70265efa5fa13b106bb1dc09e411a8361e5ad24dc29c2` |
| `scripts/android-assets.mjs` | — | `6f76017d703f91f2d0041916b7a5de8c366cd276e8b947651bc6f9a3dbdb6e42` |

The staging workflow copies per-density launcher and foreground assets, adaptive/round XML and the splash bitmap with scripts/android-assets.mjs.

## Permanent update procedure

1. Obtain the original board as a downloadable image, or save the displayed board losslessly and import that file. Crop the assigned tile directly, keep a byte-preserved crop as the master, and record board and crop SHA-256. Retain the text, palette and artwork. Avoid redrawing or changing the visual identity.
2. Derive manifest PNGs at 192 and 512 pixels, favicons at 16 and 32 pixels, and a separate maskable version with all important detail in the safe area. Keep the master separate from the generated files.
3. Derive Android legacy and round PNGs at 48, 72, 96, 144 and 192 pixels. Prepare adaptive foreground/background resources with the foreground identity inside the safe area. Verify the rendered splash across Android versions. Review the results at actual launcher size before removing files.
4. Wire the approved master into the existing build paths together. Verify the web manifest, favicon and splash. Inspect the built APK resources, package ID, certificate and version before private distribution. Remove an old asset only after checking its uses across the retained app variants.
