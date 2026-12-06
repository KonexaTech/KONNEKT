import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveConfig } from 'vite';
import { validateBuildIsolation } from '../scripts/validate-build-isolation.mjs';
import { STAGING_ORIGIN } from '../scripts/validate-staging-integrations.mjs';
const env = { VITE_SUPABASE_URL: STAGING_ORIGIN, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture' };

test('native staging selection cannot silently compile a production provider', async () => {
  const previous = process.env.KONNEKT_BUILD_TARGET;
  process.env.KONNEKT_BUILD_TARGET = 'staging';
  try {
    await assert.rejects(resolveConfig({ logLevel: 'silent' }, 'build', 'production'), /requires Vite --mode staging/);
  } finally {
    if (previous === undefined) delete process.env.KONNEKT_BUILD_TARGET;
    else process.env.KONNEKT_BUILD_TARGET = previous;
  }
});

test('staging compilation binds the existing isolated backend and validates public integrations', () => {
  assert.doesNotThrow(() => validateBuildIsolation({ mode: 'staging', target: 'staging', env }));
  for (const origin of ['https://itkoagpigiifodfhoujt.supabase.co', 'https://other.supabase.co']) {
    assert.throws(() => validateBuildIsolation({ mode: 'staging', env: { ...env, VITE_SUPABASE_URL: origin } }), /existing konnekt-staging backend/);
  }
  assert.throws(() => validateBuildIsolation({ mode: 'staging', env: { ...env, VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_fixture' } }), /publishable key/);
  assert.throws(() => validateBuildIsolation({ mode: 'staging', env: { ...env, VITE_TURN_CREDENTIALS_URL: 'https://elsewhere.invalid/turn' } }), /authenticated staging endpoint/);
  assert.doesNotThrow(() => validateBuildIsolation({ mode: 'production', env: {} }));
});
