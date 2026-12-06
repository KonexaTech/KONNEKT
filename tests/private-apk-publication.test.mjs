import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { publishPrivateApk, verifyPublicationEvidence, verifyPrivateDestination, privateDestination } from '../scripts/publish-private-apk.mjs';
const apk = Buffer.from('only a local synthetic APK fixture');
const source = 'a'.repeat(40), certificate = 'b'.repeat(64);
const metadata = { sourceCommit: source, certificateSha256: certificate, apkSha256: createHash('sha256').update(apk).digest('hex'), package: 'com.konnekt.staging', minSdk: 26, signing: 'OWNER_CONFIGURED_KEY' };
const common = { ...metadata, emulatorApi: 26, launchAndWelcome: 'PASS' };
const fresh = { ...common, phase: 'fresh', freshInstall: 'PASS' };
const upgrade = { ...common, phase: 'upgrade', inPlaceUpdate: 'PASS', privateSyntheticDataRetained: 'PASS' };
const fixture = { apk, metadata, fresh, upgrade, source, certificate };
test('missing cross-repository credential never falls back to an ambient token or contacts GitHub', async () => {
  const result = await publishPrivateApk({ ...fixture, fetcher: () => assert.fail('No credential must mean no remote requests.') });
  assert.equal(result.status, 'BLOCKED');
});
test('private publication refuses altered bytes, stale evidence, wrong signer and missing actual emulator acceptance', () => {
  assert.doesNotThrow(() => verifyPublicationEvidence(fixture));
  for (const patch of [ { apk: Buffer.from('different bytes') }, { source: 'c'.repeat(40) }, { certificate: 'c'.repeat(64) }, { fresh: { ...fresh, launchAndWelcome: 'FAIL' } }, { upgrade: { ...upgrade, inPlaceUpdate: 'BLOCKED' } }, { metadata: { ...metadata, package: 'com.konnekt.app' } } ]) assert.throws(() => verifyPublicationEvidence({ ...fixture, ...patch }));
  for (const repo of [{ full_name: privateDestination, private: false, visibility: 'public' }, { full_name: 'KonexaTech/KONNEKT', private: true, visibility: 'private' }]) assert.throws(() => verifyPrivateDestination(repo));
});
test('publisher reads privacy before writing and never overwrites an existing draft/tag', async () => {
  const calls = [];
  const result = await publishPrivateApk({ ...fixture, token: 'synthetic-never-published', fetcher: async (url, options) => {
    calls.push({ url, method: options.method || 'GET' });
    return Response.json(calls.length === 1 ? { full_name: privateDestination, private: true, visibility: 'private' } : { id: 1 });
  } });
  assert.equal(result.reason, 'existing_private_tag_never_overwritten');
  assert(calls.every(call => call.method === 'GET'));
  const publicCalls = [];
  await assert.rejects(publishPrivateApk({ ...fixture, token: 'synthetic', fetcher: async (url, options) => { publicCalls.push(options.method || 'GET'); return Response.json({ full_name: privateDestination, private: false, visibility: 'public' }); } }), /remain private/);
  assert.deepEqual(publicCalls, ['GET']);
});
