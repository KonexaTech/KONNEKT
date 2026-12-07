import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { startServer, setup } from './helpers.mjs';

const enabled = process.env.KONNEKT_TEST_LEGACY_BUILD === '1';
let server;
before(async () => { if (enabled) server = await startServer({ preview: true }); });
after(() => server?.stop());
test('compiled self-hosted legacy bundle renders welcome and preserves login and six-tab navigation', { skip: !enabled }, async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const tags = [...html.matchAll(/<script\b([^>]*)>/g)].map(match => Object.fromEntries([...match[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(attribute => [attribute[1], attribute[2]])));
  const polyfill = tags.find(tag => tag.id === 'vite-legacy-polyfill')?.src;
  const entry = tags.find(tag => tag.id === 'vite-legacy-entry')?.['data-src'];
  assert.match(polyfill || '', /^[./\w-]+\.js$/);
  assert.match(entry || '', /^[./\w-]+\.js$/);
  const app = await setup(server.base, { signedIn: false });
  const consoleErrors = [];
  app.page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  try {
    // Exercise the actual compiled fallback chunks even on current Chromium.
    // The API26 emulator separately exercises the unmodified generated HTML.
    const css = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(match => match[0]).join('');
    await app.page.route(server.base, route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + css + '</head><body><div id="root"></div><script src="' + polyfill + '"></script><script>System.import(' + JSON.stringify(entry) + ')</script></body></html>' }));
    await app.page.reload();
    await app.page.getByText('SIGN UP', { exact: true }).waitFor();
    await app.page.getByText('LOG IN', { exact: true }).click();
    await app.page.getByPlaceholder('Email address').fill('fixture@example.test');
    await app.page.getByPlaceholder('Password', { exact: true }).fill('synthetic-local-password');
    await app.page.getByRole('button', { name: 'LOG IN', exact: true }).click();
    for (const name of ['Chats', 'Reels', 'Status', 'Discover', 'Calls', 'Profile']) {
      await app.page.getByRole('tab', { name, exact: true }).click();
      assert.equal(await app.page.getByRole('tab', { name, exact: true }).getAttribute('aria-selected'), 'true');
    }
    assert.deepEqual(app.errors, []);
    assert.deepEqual(consoleErrors, []);
  } finally { await app.close(); }
});
