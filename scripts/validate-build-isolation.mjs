import { validateStagingIntegrations } from './validate-staging-integrations.mjs';

// Native package selection and Vite provider selection are independent inputs.
// Refuse an accidentally production-backed staging package before compilation.
export function validateBuildIsolation({ mode, target, env }) {
  if (target === 'staging' && mode !== 'staging') {
    throw new Error('A staging Android target requires Vite --mode staging; refusing a production-backed staging package.');
  }
  if (mode === 'staging') validateStagingIntegrations(env);
}
