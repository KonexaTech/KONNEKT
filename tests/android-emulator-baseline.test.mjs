import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baselinePin, validateBaseline } from '../scripts/android-emulator-acceptance.mjs';

test('downloaded historical metadata cannot authorize altered APK bytes', () => {
  assert.throws(() => validateBaseline({ apk: Buffer.from('an unverified APK'), metadata: { ...baselinePin }, current: { ...baselinePin } }), /bytes do not match/);
});
test('upgrade baseline binds original source, package, SDK, certificate and version before installation', () => {
  for (const [field, value] of [ ['sourceCommit', 'f'.repeat(40)], ['apkSha256', '0'.repeat(64)], ['package', 'com.konnekt.app'], ['certificateSha256', '0'.repeat(64)], ['minSdk', 25], ['versionCode', 0] ]) {
    assert.throws(() => validateBaseline({ apk: Buffer.from('untrusted'), metadata: { ...baselinePin, [field]: value }, current: { ...baselinePin } }), /metadata does not match/);
  }
});
