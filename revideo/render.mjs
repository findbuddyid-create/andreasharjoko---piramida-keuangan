// Pakai: npm run render -- videos/contoh.json   ->  out/contoh.mp4
import {existsSync, readFileSync} from 'node:fs';
import {basename} from 'node:path';

process.env.DISABLE_TELEMETRY ??= 'true';
const {renderVideo} = await import('@revideo/renderer');

const input = process.argv[2] ?? 'videos/contoh.json';
const video = JSON.parse(readFileSync(input, 'utf8'));
const cloudChrome = '/opt/pw-browsers/chromium';

const file = await renderVideo({
  projectFile: `./src/${video.template ?? 'project'}.ts`,
  variables: {video},
  settings: {
    outFile: `${basename(input, '.json')}.mp4`,
    outDir: './out',
    workers: 2,
    puppeteer: existsSync(cloudChrome)
      ? {executablePath: cloudChrome, args: ['--no-sandbox']}
      : {},
  },
});
console.log(`Selesai: ${file}`);
process.exit(0);
