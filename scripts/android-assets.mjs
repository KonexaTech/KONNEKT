import { copyFile, mkdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';

const root = 'android/app/src/main/res';
const icons = {
  mdpi: ['ic_launcher (8).png', 'ic_launcher_foreground (7).png', 48, 108],
  hdpi: ['ic_launcher (2).png', 'ic_launcher_foreground (1).png', 72, 162],
  xhdpi: ['ic_launcher (6).png', 'ic_launcher_foreground (5).png', 96, 216],
  xxhdpi: ['ic_launcher (4).png', 'ic_launcher_foreground (3).png', 144, 324],
  xxxhdpi: ['ic_launcher.png', 'ic_launcher_foreground.png', 192, 432]
};
async function verifyPng(file, expectedSize) {
  const png = await readFile(file);
  if (png.length < 24 || png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
    || png.toString('ascii', 12, 16) !== 'IHDR') {
    throw Error(file + ' must be a PNG asset.');
  }
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  if (expectedSize ? width !== expectedSize || height !== expectedSize : !width || !height) {
    throw Error(file + ' has unexpected launcher dimensions.');
  }
}

await Promise.all([
  verifyPng('splash.png'),
  ...Object.values(icons).flatMap(([icon, foreground, iconSize, foregroundSize]) => [
    verifyPng(icon, iconSize),
    verifyPng(foreground, foregroundSize),
  ]),
]);

for (const [density, [icon, foreground]] of Object.entries(icons)) {
  const directory = join(root, `mipmap-${density}`);
  await mkdir(directory, { recursive: true });
  for (const name of ['ic_launcher.png', 'ic_launcher_round.png']) await copyFile(icon, join(directory, name));
  await copyFile(foreground, join(directory, 'ic_launcher_foreground.png'));
}
for (const directory of ['mipmap-anydpi-v26', 'values', 'drawable', 'drawable-nodpi']) await mkdir(join(root, directory), { recursive: true });
for (const name of ['ic_launcher.xml', 'ic_launcher_round.xml']) await copyFile(name, join(root, 'mipmap-anydpi-v26', name));
// Replace the generated launcher color instead of defining it in two files.
await rm(join(root, 'values', 'ic_launcher_background.xml'), { force: true });
await copyFile('colors.xml', join(root, 'values', 'konnekt_colors.xml'));
for (const directory of ['drawable', 'drawable-nodpi']) await copyFile('splash.png', join(root, directory, 'splash.png'));
console.log('Installed existing KONNEKT launcher and splash assets.');
