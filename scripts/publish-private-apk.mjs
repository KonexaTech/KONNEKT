import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const privateDestination = 'KonexaTech/Konexa-Delivery';
const packageId = 'com.konnekt.staging';
export function verifyPublicationEvidence({ apk, metadata, fresh, upgrade, source, certificate }) {
  if (!/^[a-f0-9]{40}$/.test(source || '') || metadata?.sourceCommit !== source || metadata.package !== packageId || metadata.minSdk !== 26 || metadata.signing !== 'OWNER_CONFIGURED_KEY') throw new Error('Current exact-source owner-signed staging evidence is required.');
  if (!/^[a-f0-9]{64}$/.test(certificate || '') || metadata.certificateSha256 !== certificate || metadata.apkSha256 !== createHash('sha256').update(apk).digest('hex')) throw new Error('Current APK bytes or approved signer do not match their evidence.');
  for (const [phase, report] of [['fresh', fresh], ['upgrade', upgrade]]) {
    if (report?.phase !== phase || report.sourceCommit !== source || report.apkSha256 !== metadata.apkSha256 || report.certificateSha256 !== certificate || report.package !== packageId || report.emulatorApi !== 26 || report.launchAndWelcome !== 'PASS') throw new Error('Exact-source Android8 emulator acceptance is incomplete.');
  }
  if (fresh.freshInstall !== 'PASS' || upgrade.inPlaceUpdate !== 'PASS' || upgrade.privateSyntheticDataRetained !== 'PASS') throw new Error('Fresh installation and retained-data replacement must both pass before private publication.');
}
export function verifyPrivateDestination(repo) {
  if (repo?.full_name !== privateDestination || repo.private !== true || repo.visibility !== 'private') throw new Error('The fixed APK destination must remain private.');
}
export async function publishPrivateApk({ apk, metadata, fresh, upgrade, source, certificate, token, fetcher = fetch, date = new Date() }) {
  if (!token) return { status: 'BLOCKED', reason: 'missing_KONNEKT_PRIVATE_APK_PUBLISH_TOKEN', destination: privateDestination, sourceCommit: source };
  verifyPublicationEvidence({ apk, metadata, fresh, upgrade, source, certificate });
  const request = async (path, options = {}, allowed = []) => {
    const response = await fetcher('https://api.github.com/repos/' + privateDestination + path, {
      ...options,
      headers: { authorization: 'Bearer ' + token, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', ...(options.body ? { 'content-type': 'application/json' } : {}) }
    });
    if (allowed.includes(response.status)) return null;
    if (!response.ok) throw new Error('Private GitHub publication refused with HTTP ' + response.status + '.');
    return response.json();
  };
  const repo = await request('');
  verifyPrivateDestination(repo);
  const day = date.toLocaleDateString('en-CA', { timeZone: 'Africa/Johannesburg' }).replaceAll('-', '');
  const tag = 'konnekt-private-candidate-' + day + '-' + source.slice(0, 12);
  if (await request('/releases/tags/' + encodeURIComponent(tag), {}, [404])) return { status: 'BLOCKED', reason: 'existing_private_tag_never_overwritten', destination: privateDestination, sourceCommit: source, tag };
  let inventoryComplete = false;
  for (let page = 1; page <= 10; page++) {
    const releases = await request('/releases?per_page=100&page=' + page);
    if (!Array.isArray(releases)) throw new Error('Private draft inventory could not be verified.');
    if (releases.some(item => item.tag_name === tag)) return { status: 'BLOCKED', reason: 'existing_private_tag_never_overwritten', destination: privateDestination, sourceCommit: source, tag };
    if (releases.length < 100) { inventoryComplete = true; break; }
  }
  if (!inventoryComplete) throw new Error('Private draft inventory exceeded the safe bound; manual review is required.');
  const reference = await request('/git/ref/heads/' + encodeURIComponent(repo.default_branch));
  if (!/^[a-f0-9]{40}$/.test(reference?.object?.sha || '')) throw new Error('Private artifact repository anchor could not be verified.');
  const release = await request('/releases', {
    method: 'POST',
    body: JSON.stringify({
      tag_name: tag, target_commitish: reference.object.sha,
      name: 'KONNEKT private Android8 candidate ' + source.slice(0, 12), draft: true, prerelease: true,
      body: 'Private artifact handoff only. APK generated directly in the exact KONNEKT CI checkout ' + source + '. Its bytes, owner signer and API26 emulator installation/replacement evidence are attached. This release tag anchors the private artifact repository, not the KONNEKT application source. No physical-device, live-account or beta-readiness acceptance is claimed. Never replace an existing asset.'
    })
  });
  if (!Number.isSafeInteger(release?.id) || release.id < 1 || release.draft !== true) throw new Error('Expected a new private draft release.');
  const upload = async (name, bytes, type) => {
    const response = await fetcher('https://uploads.github.com/repos/' + privateDestination + '/releases/' + release.id + '/assets?name=' + encodeURIComponent(name), {
      method: 'POST', headers: { authorization: 'Bearer ' + token, accept: 'application/vnd.github+json', 'content-type': type }, body: bytes
    });
    if (!response.ok) throw new Error('Private artifact upload refused with HTTP ' + response.status + '.');
    const asset = await response.json();
    return { id: asset.id, name: asset.name, size: asset.size, url: asset.browser_download_url };
  };
  const evidence = { sourceCommit: source, apk: metadata, fresh, upgrade, origin: 'current signed-build job output; never historical artifact bytes', physicalAndroid: 'NOT RUN', authenticatedJourney: 'NOT RUN' };
  const binary = await upload('KONNEKT-private-' + source.slice(0, 12) + '.apk', apk, 'application/vnd.android.package-archive');
  await upload('KONNEKT-evidence-' + source.slice(0, 12) + '.json', Buffer.from(JSON.stringify(evidence, null, 2) + '\n'), 'application/json');
  return { status: 'PRIVATE_DRAFT_UPLOADED', destination: privateDestination, sourceCommit: source, tag, releaseUrl: release.html_url, apk: binary, apkSha256: metadata.apkSha256, physicalAndroid: 'NOT RUN', authenticatedJourney: 'NOT RUN' };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const folder = resolve('android/app/build/outputs/apk/debug');
  const output = resolve(folder, 'private-publication.json');
  // Only this job's freshly generated output path is eligible; no baseline fallback.
  const report = process.env.KONNEKT_PRIVATE_APK_PUBLISH_TOKEN
    ? await publishPrivateApk({
      apk: readFileSync(resolve(folder, 'app-debug.apk')),
      metadata: JSON.parse(readFileSync(resolve(folder, 'apk-evidence.json'), 'utf8')),
      fresh: JSON.parse(readFileSync(resolve(folder, 'android-emulator-fresh.json'), 'utf8')),
      upgrade: JSON.parse(readFileSync(resolve(folder, 'android-emulator-upgrade.json'), 'utf8')),
      source: process.env.GITHUB_SHA, certificate: process.env.EXPECTED_STAGING_CERTIFICATE,
      token: process.env.KONNEKT_PRIVATE_APK_PUBLISH_TOKEN
    })
    : { status: 'BLOCKED', reason: 'missing_KONNEKT_PRIVATE_APK_PUBLISH_TOKEN', destination: privateDestination, sourceCommit: process.env.GITHUB_SHA };
  writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, '\n### Private APK handoff\n\n' + report.status + ': ' + (report.reason || report.releaseUrl) + '\n');
  console.log(JSON.stringify(report));
}
