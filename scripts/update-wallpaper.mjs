// Updates a Wallpaper Engine project with this version of WordClock2.
// Usage: node update-wallpaper.mjs "<project folder>"
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Names that Angular gives to built files, such as main-ABCD1234.js or main.0123456789abcdef.js. */
const BUILT_FILE = /^(main|styles|polyfills|runtime|chunk)(-[A-Z0-9]{8}|\.[0-9a-f]{16,20})\.(js|css)$/;

const readJson = async path => JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));

/** Adds the new settings, keeping the default values and any extra settings that the project already has. */
export function mergeProperties(current, latest) {
  const merged = { ...current };
  for (const [key, property] of Object.entries(latest)) {
    const old = current[key];
    const isUsable = old?.value !== undefined && old.type === property.type && (property.options?.some(({ value }) => value === old.value) ?? true);
    merged[key] = isUsable ? { ...property, value: old.value } : property;
  }
  return merged;
}

/** Updates the project in place, after copying it to the backups folder. */
export async function updateWallpaper(projectFolder, packageFolder, backupFolder) {
  const projectFile = join(projectFolder, 'project.json');
  const project = await readJson(projectFile).catch(error => {
    throw new Error(`Can't read ${projectFile}. Choose the folder of an existing Wallpaper Engine project.`, { cause: error });
  });
  if (project.type?.toLowerCase() !== 'web' || project.file?.toLowerCase() !== 'index.html') {
    throw new Error(`${projectFile} isn't for a web wallpaper that opens index.html.`);
  }

  const appFolder = join(packageFolder, 'app');
  const latest = await readJson(join(packageFolder, 'settings.json'));
  const newFiles = await readdir(appFolder);

  await mkdir(dirname(backupFolder), { recursive: true });
  await cp(projectFolder, backupFolder, { recursive: true, errorOnExist: true, force: false });

  const oldFiles = (await readdir(projectFolder)).filter(name => BUILT_FILE.test(name) && !newFiles.includes(name));
  await Promise.all(oldFiles.map(name => rm(join(projectFolder, name))));
  await cp(appFolder, projectFolder, { recursive: true });

  project.general = { ...project.general, properties: mergeProperties(project.general?.properties ?? {}, latest) };
  await writeFile(projectFile, JSON.stringify(project, null, '\t') + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const folder = process.argv[2];
  if (!folder) {
    console.error('Usage: node update-wallpaper.mjs "<project folder>"');
    process.exit(1);
  }
  const projectFolder = resolve(folder);
  const packageFolder = dirname(fileURLToPath(import.meta.url));
  const time = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFolder = join(packageFolder, 'backups', `${basename(projectFolder)}-${time}`);
  try {
    await updateWallpaper(projectFolder, packageFolder, backupFolder);
    console.log(`Updated ${projectFolder}\nThe previous version is in ${backupFolder}`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
