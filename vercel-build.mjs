import { cp, mkdir, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { siteConfig } from './site-config.mjs';

const output = new URL('./.vercel/output/', import.meta.url);
const staticOutput = new URL('static/', output);
const functionOutput = new URL('functions/_catalog.func/', output);

await mkdir(functionOutput, { recursive: true });
await cp(new URL('./public/', import.meta.url), staticOutput, { recursive: true });
await writeFile(new URL('site-config.js', staticOutput), siteConfig());

for (const name of ['vercel-handler.mjs', 'catalog.mjs', 'data']) {
  await cp(new URL(name, import.meta.url), new URL(name, functionOutput), { recursive: true });
}
await writeFile(new URL('.vc-config.json', functionOutput), JSON.stringify({
  runtime: 'nodejs22.x',
  handler: 'vercel-handler.mjs',
  launcherType: 'Nodejs',
}, null, 2));

const audioFiles = await readdir(new URL('objects/uploads/', staticOutput), { withFileTypes: true });
const overrides = Object.fromEntries(audioFiles.filter(entry => entry.isFile()).map(entry => [
  `objects/uploads/${entry.name}`, { contentType: 'audio/mpeg' },
]));
await writeFile(new URL('config.json', output), JSON.stringify({
  version: 3,
  routes: [
    { src: '^/api/([a-z0-9/-]+)$', dest: '/_catalog?__catalog_path=$1' },
    { src: '^/personvern/?$', dest: '/personvern.html' },
    { src: '^/(?:|artiklar/?|om-oss/?|(?:artikel|kategori)/[^/]+/?)$', dest: '/index.html' },
    { handle: 'filesystem' },
  ],
  overrides,
}, null, 2));
console.log(`Vercel build written to ${fileURLToPath(output)}`);
