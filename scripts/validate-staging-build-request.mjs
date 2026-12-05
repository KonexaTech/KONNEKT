import { pathToFileURL } from 'node:url';

const candidates = new Set([
  'development/voice-media-release-20261122',
  'qa/konnekt-exact-source-staging-apk-20261123',
  'qa/konnekt-staging-public-key-pin-20261124',
  'qa/konnekt-integrated-staging-20261124',
  'repair/beta-readiness-audit-20261205'
]);
export function validateStagingBuildRequest({ event, ref, source, expected }) {
  if (!['push', 'workflow_dispatch'].includes(event) || !ref?.startsWith('refs/heads/') || !candidates.has(ref.slice(11))) {
    throw new Error('Only reviewed isolated staging candidate branches may build this package.');
  }
  if (!/^[a-f0-9]{40}$/.test(source || '')) throw new Error('An exact source commit is required.');
  if (event === 'workflow_dispatch' && expected !== source) {
    throw new Error('Requested source SHA must match the selected branch HEAD exactly.');
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  validateStagingBuildRequest({ event: process.env.GITHUB_EVENT_NAME, ref: process.env.GITHUB_REF, source: process.env.GITHUB_SHA, expected: process.env.KONNEKT_EXPECTED_SOURCE_SHA });
  console.log('PASS isolated staging branch and exact requested source');
}
