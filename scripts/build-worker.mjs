import { readFile, readdir, mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import { createHash } from 'node:crypto';

const types = { '.webmanifest': 'application/manifest+json', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const assets = {};
async function collect(directory) {
  for (const item of await readdir(directory, { withFileTypes: true })) {
    if (item.name === 'server' || item.name === '.openai') continue;
    const file = path.join(directory, item.name);
    if (item.isDirectory()) await collect(file);
    else {
      const contentType = types[path.extname(file)];
      if (!contentType) throw new Error(`Unsupported embedded asset type: ${file}`);
      const binary = ['.png', '.webp'].includes(path.extname(file));
      assets[`/${path.relative('dist', file).split(path.sep).join('/')}`] = { body: await readFile(file, binary ? 'base64' : 'utf8'), contentType, ...(binary ? { encoding: 'base64' } : {}) };
    }
  }
}
await collect('dist');
if (!assets['/index.html']) throw new Error('Build the Vite client before the Worker.');
const buildId = createHash('sha256').update(JSON.stringify(Object.fromEntries(Object.entries(assets).sort(([a], [b]) => a.localeCompare(b))))).digest('hex');
if (!assets['/index.html'].body.includes('</head>')) throw new Error('HTML entry is missing its head element.');
assets['/index.html'].body = assets['/index.html'].body.replace('</head>', `<meta name="app-build" content="${buildId}" /></head>`);
await build({
  stdin: { contents: `import { createWorker } from './server/worker.ts'; export default createWorker(${JSON.stringify(assets)});`, resolveDir: process.cwd(), sourcefile: 'worker-entry.ts', loader: 'ts' },
  bundle: true, format: 'esm', platform: 'browser', target: 'es2022', outfile: 'dist/server/index.js', minify: true,
});
await mkdir('dist/.openai', { recursive: true });
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');
console.log(`Built Sites Worker with ${Object.keys(assets).length} embedded assets.`);
