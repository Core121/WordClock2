import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { updateWallpaper } from './update-wallpaper.mjs';

let root, project, wallpaper, backup;

const PROJECT = {
  title: 'My clock',
  type: 'web',
  file: 'index.html',
  preview: 'preview.jpg',
  workshopid: '123456',
  general: {
    properties: {
      schemecolor: { type: 'color', value: '0 0 0' },
      fontsize: { type: 'slider', text: 'Old label', value: 120 },
      textalignment: { type: 'combo', value: 'justify', options: [{ label: 'Justify', value: 'justify' }] },
    },
  },
};
const SETTINGS = {
  fontsize: { type: 'slider', text: 'Text size', value: 96, min: 20, max: 300 },
  textalignment: { type: 'combo', value: 'left', options: [{ label: 'Left', value: 'left' }] },
  background: { type: 'combo', value: 'color', options: [{ label: 'Solid color', value: 'color' }] },
};

const write = async (path, text) => {
  await mkdir(join(path, '..'), { recursive: true });
  await writeFile(path, text);
};
const readProject = async () => JSON.parse(await readFile(join(project, 'project.json'), 'utf8'));

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'wordclock2-'));
  project = join(root, 'my clock');
  wallpaper = join(root, 'package');
  backup = join(root, 'backups', 'one');
  await write(join(project, 'project.json'), '\uFEFF' + JSON.stringify(PROJECT));
  await write(join(project, 'index.html'), 'old');
  await write(join(project, 'preview.jpg'), 'my preview');
  await write(join(project, 'notes.js'), 'mine');
  await write(join(project, 'main-OLDOLD12.js'), 'old');
  await write(join(project, 'main.0123456789abcdef.js'), 'older');
  await write(join(wallpaper, 'app', 'index.html'), 'new');
  await write(join(wallpaper, 'app', 'main-NEWNEW12.js'), 'new');
  await write(join(wallpaper, 'app', 'assets', 'a.svg'), 'new');
  await write(join(wallpaper, 'settings.json'), JSON.stringify(SETTINGS));
});
afterEach(() => rm(root, { recursive: true }));

test('keeps the Workshop item and other project details', async () => {
  await updateWallpaper(project, wallpaper, backup);
  const { general, ...details } = await readProject();
  const { general: _, ...before } = PROJECT;
  assert.deepEqual(details, before);
});

test('adds settings, keeping usable defaults and extra settings', async () => {
  await updateWallpaper(project, wallpaper, backup);
  const { properties } = (await readProject()).general;
  assert.deepEqual(properties.schemecolor, PROJECT.general.properties.schemecolor);
  assert.deepEqual(properties.fontsize, { ...SETTINGS.fontsize, value: 120 });
  assert.equal(properties.textalignment.value, 'left');
  assert.deepEqual(properties.background, SETTINGS.background);
});

test('replaces the app, but none of your own files', async () => {
  await updateWallpaper(project, wallpaper, backup);
  assert.equal(await readFile(join(project, 'index.html'), 'utf8'), 'new');
  assert.ok(existsSync(join(project, 'assets', 'a.svg')));
  assert.ok(!existsSync(join(project, 'main-OLDOLD12.js')));
  assert.ok(!existsSync(join(project, 'main.0123456789abcdef.js')));
  assert.equal(await readFile(join(project, 'preview.jpg'), 'utf8'), 'my preview');
  assert.equal(await readFile(join(project, 'notes.js'), 'utf8'), 'mine');
});

test('backs up the project first', async () => {
  await updateWallpaper(project, wallpaper, backup);
  assert.equal(await readFile(join(backup, 'index.html'), 'utf8'), 'old');
  assert.ok(existsSync(join(backup, 'main-OLDOLD12.js')));
});

test('changes nothing in a folder that is not a matching project', async () => {
  await writeFile(join(project, 'project.json'), JSON.stringify({ ...PROJECT, file: 'other.html' }));
  await assert.rejects(updateWallpaper(project, wallpaper, backup), /index\.html/);
  await rm(join(project, 'project.json'));
  await assert.rejects(updateWallpaper(project, wallpaper, backup), /existing Wallpaper Engine project/);
  assert.equal(await readFile(join(project, 'index.html'), 'utf8'), 'old');
  assert.ok(!existsSync(backup));
});
