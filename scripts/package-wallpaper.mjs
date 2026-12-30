// Gathers the built wallpaper and its update script into dist/wallpaper
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const BUILD = 'dist/wordclock2/browser';
const PACKAGE = 'dist/wallpaper';

/** The project's own details and preview stay as they are, and the rest only matter to a hosted site. */
const LEFT_OUT = [
  'project.json',
  'preview.jpg',
  'manifest.webmanifest',
  'ngsw.json',
  'ngsw-worker.js',
  'safety-worker.js',
  'worker-basic.min.js',
].map(name => join(BUILD, name));

await rm(PACKAGE, { recursive: true, force: true });
await mkdir(PACKAGE, { recursive: true });
await cp(BUILD, join(PACKAGE, 'app'), { recursive: true, filter: source => !LEFT_OUT.includes(join(source)) });

const project = JSON.parse(await readFile(join(BUILD, 'project.json'), 'utf8'));
await writeFile(join(PACKAGE, 'settings.json'), JSON.stringify(project.general.properties, null, 2) + '\n');
await cp('scripts/update-wallpaper.mjs', join(PACKAGE, 'update-wallpaper.mjs'));
await cp('LICENSE', join(PACKAGE, 'LICENSE'));
