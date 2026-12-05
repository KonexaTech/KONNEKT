import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateStagingBuildRequest } from '../scripts/validate-staging-build-request.mjs';
const source = 'a'.repeat(40);
const request = { event: 'workflow_dispatch', ref: 'refs/heads/repair/beta-readiness-audit-20261205', source, expected: source };
test('manual staging rebuild refuses wrong source, production branches, tags and untrusted events', () => {
  assert.doesNotThrow(() => validateStagingBuildRequest(request));
  for (const patch of [{ expected: 'b'.repeat(40) }, { expected: '' }, { source: 'latest' }, { ref: 'refs/heads/main' }, { ref: 'refs/tags/staging' }, { ref: 'refs/heads/unreviewed' }, { event: 'pull_request' }]) {
    assert.throws(() => validateStagingBuildRequest({ ...request, ...patch }));
  }
  assert.doesNotThrow(() => validateStagingBuildRequest({ ...request, event: 'push', expected: undefined }));
});
