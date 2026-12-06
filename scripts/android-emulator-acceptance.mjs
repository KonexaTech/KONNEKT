import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { apkEvidence } from './android-apk-evidence.mjs';

export const baselinePin = Object.freeze({
  sourceCommit: 'e5563dc8b06326c514ae57f01520e4a3a8902eb0',
  apkSha256: '367a1532e39ae76b6eeb0c23ed0d93bb540675f439fd62912ae27df02a4a45bc',
  certificateSha256: 'e51bf3bd756933063b6388251209374a953fbe5376c7e41bff846072caeb31eb',
  package: 'com.konnekt.staging', minSdk: 26, versionCode: 1
});
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export function validateBaseline({ apk, metadata, current }) {
  for (const [field, expected] of Object.entries(baselinePin)) {
    if (metadata?.[field] !== expected) throw new Error('Historical baseline metadata does not match its reviewed pin.');
  }
  if (hash(apk) !== baselinePin.apkSha256) throw new Error('Historical baseline bytes do not match their reviewed checksum.');
  if (current?.package !== baselinePin.package || current.certificateSha256 !== baselinePin.certificateSha256 || current.minSdk !== 26 || current.versionCode < baselinePin.versionCode) throw new Error('Historical baseline cannot establish this candidate update identity.');
}
function execute(file, args, timeout = 120000) {
  return execFileSync(file, args, { encoding: 'utf8', timeout, maxBuffer: 8 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
}

export async function acceptEmulator({ phase, apkPath, metadataPath, output, baselinePath, baselineMetadataPath, env = process.env }) {
  if (!['fresh', 'upgrade'].includes(phase)) throw new Error('Expected fresh or upgrade acceptance phase.');
  const pkg = baselinePin.package;
  const metadata = JSON.parse(readFileSync(metadataPath, 'utf8'));
  if (!/^[a-f0-9]{64}$/.test(env.EXPECTED_STAGING_CERTIFICATE || '') || metadata.sourceCommit !== env.GITHUB_SHA || metadata.signing !== 'OWNER_CONFIGURED_KEY') throw new Error('Current owner-signed exact-source evidence is required.');
  const verified = path => apkEvidence({
    apk: readFileSync(path),
    signature: execute(env.APKSIGNER, ['verify', '--min-sdk-version', '26', '--verbose', '--print-certs', path]),
    badging: execute(env.AAPT, ['dump', 'badging', path]),
    commit: env.GITHUB_SHA, expectedPackage: pkg, expectedCertificate: env.EXPECTED_STAGING_CERTIFICATE
  });
  const verifyEmbeddedStaging = path => {
    const config = JSON.parse(execute('unzip', ['-p', path, 'assets/capacitor.config.json']));
    const bundle = execute('unzip', ['-p', path, 'assets/public/assets/*.js']);
    if (config.appId !== pkg || config.server?.url || !bundle.includes('https://oiwtfkgrnpzirghbsvim.supabase.co') || bundle.includes('itkoagpigiifodfhoujt')) throw new Error('Signed APK bytes do not contain the isolated bundled staging application.');
  };
  const current = verified(apkPath);
  verifyEmbeddedStaging(apkPath);
  for (const field of ['apkSha256', 'package', 'certificateSha256', 'minSdk', 'versionCode']) {
    if (current[field] !== metadata[field]) throw new Error('Built bytes no longer match the current verified evidence.');
  }
  const report = {
    sourceCommit: metadata.sourceCommit, apkSha256: current.apkSha256, package: pkg,
    certificateSha256: current.certificateSha256, emulatorApi: 26, phase,
    physicalAndroid: 'NOT RUN', authenticatedJourney: 'NOT RUN'
  };
  const finish = () => {
    writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
    if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `\n### KONNEKT Android 8 emulator — ${phase}\n\n\`\`\`json\n${JSON.stringify(report, null, 2)}\n\`\`\`\n`);
    console.log(JSON.stringify(report));
    return report;
  };
  const adb = args => execute(env.ADB || 'adb', ['-s', env.ANDROID_SERIAL || 'emulator-5554', ...args]);
  if (adb(['shell', 'getprop', 'ro.build.version.sdk']).trim() !== '26') throw new Error('This acceptance run requires a genuine API26 emulator.');
  report.emulatorAbi = adb(['shell', 'getprop', 'ro.product.cpu.abi']).trim();
  try {
    const info = adb(['shell', 'dumpsys', 'webviewupdate']);
    const version = /Current WebView package.*: \(([^,\n]+), ([^)\n]+)\)/.exec(info);
    if (version) report.webView = { provider: version[1], version: version[2] };
  } catch { report.webView = { version: 'unavailable' }; }
  const launch = async () => {
    const badging = execute(env.AAPT, ['dump', 'badging', apkPath]);
    const activity = /^launchable-activity: name='([^']+)'/m.exec(badging)?.[1];
    if (!activity?.startsWith(pkg + '.') || !/^[A-Za-z0-9_.]+$/.test(activity)) throw new Error('Expected the verified staging launcher activity.');
    const started = adb(['shell', 'am', 'start', '-W', '-n', pkg + '/' + activity]);
    if (!/^Status: ok\s*$/m.test(started) || /Error:|Exception/.test(started)) throw new Error('Android did not launch the verified staging activity.');
    let rendered = false;
    for (let attempt = 0; attempt < 20; attempt++) {
      await delay(1500);
      if (!/^\d+(?:\s+\d+)*$/.test(adb(['shell', 'pidof', pkg]).trim())) throw new Error('The staging app exited after launch.');
      try {
        adb(['shell', 'uiautomator', 'dump', '/sdcard/konnekt-acceptance-window.xml']);
        const screen = adb(['shell', 'cat', '/sdcard/konnekt-acceptance-window.xml']);
        rendered = screen.includes('LOG IN') && screen.includes('SIGN UP');
        if (rendered) break;
      } catch { /* Android can briefly be busy while WebView starts. */ }
    }
    if (!rendered) {
      try {
        const logs = adb(['logcat', '-d', '-t', '2000']);
        report.runtimeFailureKinds = [...new Set(logs.match(/(?:SyntaxError|ReferenceError|TypeError|net::ERR_[A-Z_]+)/g) || [])];
      } catch { report.runtimeFailureKinds = []; }
      throw new Error('The staging activity launched but its actual welcome UI did not render.');
    }
    return 'PASS';
  };
  const checkedLaunch = async () => {
    try { return await launch(); }
    catch (error) { error.emulatorReport = report; throw error; }
  };
  if (phase === 'fresh') {
    if (adb(['shell', 'pm', 'list', 'packages', pkg]).includes('package:' + pkg)) throw new Error('Fresh installation needs a separate empty emulator; never uninstall an existing app to hide a mismatch.');
    if (!/Success/.test(adb(['install', '--no-streaming', apkPath]))) throw new Error('Android refused the fresh signed APK.');
    report.freshInstall = 'PASS';
    report.launchAndWelcome = await checkedLaunch();
    return finish();
  }
  if (!baselinePath || !baselineMetadataPath) {
    report.inPlaceUpdate = 'BLOCKED'; report.reason = 'previous_pinned_signed_artifact_unavailable';
    return finish();
  }
  const previousMetadata = JSON.parse(readFileSync(baselineMetadataPath, 'utf8'));
  try {
    validateBaseline({ apk: readFileSync(baselinePath), metadata: previousMetadata, current });
    const previous = verified(baselinePath);
    verifyEmbeddedStaging(baselinePath);
    for (const field of ['apkSha256', 'package', 'certificateSha256', 'minSdk', 'versionCode']) {
      if (previous[field] !== previousMetadata[field]) throw new Error('Historical APK verifier disagrees with pinned metadata.');
    }
  } catch {
    report.inPlaceUpdate = 'BLOCKED'; report.reason = 'historical_baseline_integrity_or_signer_refused';
    return finish();
  }
  if (adb(['shell', 'pm', 'list', 'packages', pkg]).includes('package:' + pkg)) throw new Error('Upgrade testing needs its own clean baseline emulator.');
  if (!/Success/.test(adb(['install', '--no-streaming', baselinePath]))) throw new Error('Android refused the verified baseline.');
  const marker = 'konnekt-synthetic-upgrade-continuity-v1\n';
  const markerPath = resolve(dirname(output), 'synthetic-upgrade-marker.txt');
  writeFileSync(markerPath, marker, { mode: 0o600 });
  adb(['push', markerPath, '/data/local/tmp/konnekt-upgrade-marker.txt']);
  adb(['shell', 'chmod', '644', '/data/local/tmp/konnekt-upgrade-marker.txt']);
  adb(['shell', 'run-as', pkg, 'mkdir', '-p', 'files']);
  adb(['shell', 'run-as', pkg, 'cp', '/data/local/tmp/konnekt-upgrade-marker.txt', 'files/konnekt-upgrade-marker.txt']);
  if (!/Success/.test(adb(['install', '--no-streaming', '-r', apkPath]))) throw new Error('Same-certificate in-place update failed; do not uninstall or clear app data.');
  if (adb(['shell', 'run-as', pkg, 'cat', 'files/konnekt-upgrade-marker.txt']) !== marker) throw new Error('In-place update did not preserve private synthetic app data.');
  report.baselineSourceCommit = previousMetadata.sourceCommit;
  report.baselineApkSha256 = previousMetadata.apkSha256;
  report.inPlaceUpdate = 'PASS'; report.privateSyntheticDataRetained = 'PASS';
  report.updateKind = previousMetadata.apkSha256 === current.apkSha256 ? 'identical-byte same-version signed reinstall' : previousMetadata.versionCode === current.versionCode ? 'same-version in-place package replacement' : 'version-increasing in-place update';
  report.launchAndWelcome = await checkedLaunch();
  return finish();
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [phase, apkPath, metadataPath, output, baselinePath, baselineMetadataPath] = process.argv.slice(2);
  try {
    await acceptEmulator({ phase, apkPath, metadataPath, output, baselinePath, baselineMetadataPath });
  } catch (error) {
    writeFileSync(output, JSON.stringify({ ...error.emulatorReport, sourceCommit: process.env.GITHUB_SHA, phase, status: 'FAIL', reason: String(error.message).split('\n')[0], physicalAndroid: 'NOT RUN', authenticatedJourney: 'NOT RUN' }, null, 2) + '\n');
    throw new Error('KONNEKT emulator acceptance failed; inspect the sanitized phase evidence.');
  }
}
