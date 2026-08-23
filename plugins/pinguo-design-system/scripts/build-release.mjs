import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));

if (manifest.releaseBundle === '.') {
  const checked = spawnSync(process.execPath, [path.join(root, 'scripts/check-design-system.mjs')], { cwd: root, encoding: 'utf8' });
  process.stdout.write(checked.stdout);
  process.stderr.write(checked.stderr);
  if (checked.status !== 0) process.exit(checked.status ?? 1);
  console.log(`READY ${root} is already a release bundle.`);
  process.exit(0);
}

const output = path.resolve(root, manifest.releaseBundle);
const distRoot = path.resolve(root, 'dist');

if (!output.startsWith(`${distRoot}${path.sep}`)) throw new Error(`Refusing to build outside ${distRoot}`);

const generated = spawnSync(process.execPath, [path.join(root, 'scripts/generate-tokens.mjs'), '--check'], { encoding: 'utf8' });
if (generated.status !== 0) {
  process.stderr.write(generated.stdout);
  process.stderr.write(generated.stderr);
  process.exit(generated.status ?? 1);
}

const entries = [
  'AGENTS.md', 'README.md', 'SKILL.md', 'manifest.json', 'metadata.json', 'library-consumption.json',
  'colors_and_type.css', 'css.json',
  'tokens/source.json',
  'components/contracts.json', 'components/layout-primitives.json',
  'patterns/section-contracts.json', 'patterns/page-composition.json',
  ...manifest.themes,
  'schemas/style-brief.schema.json', 'schemas/theme.schema.json',
  'references/style-generation.md',
  'styles/components.scoped.css',
  'examples/agent-demo.html', 'examples/style-brief.json',
  'assets/icons',
  'scripts/generate-tokens.mjs', 'scripts/check-design-system.mjs', 'scripts/build-release.mjs'
];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const relative of entries) {
  const source = path.join(root, relative);
  const target = path.join(output, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.cpSync(source, target, { recursive: true });
}

const releaseManifestPath = path.join(output, 'manifest.json');
const releaseManifest = JSON.parse(fs.readFileSync(releaseManifestPath, 'utf8'));
releaseManifest.releaseBundle = '.';
releaseManifest.releaseExcludes = [];
fs.writeFileSync(releaseManifestPath, `${JSON.stringify(releaseManifest, null, 2)}\n`);

const checked = spawnSync(process.execPath, [path.join(output, 'scripts/check-design-system.mjs')], { cwd: output, encoding: 'utf8' });
process.stdout.write(checked.stdout);
process.stderr.write(checked.stderr);
if (checked.status !== 0) process.exit(checked.status ?? 1);
console.log(`BUILT ${output}`);
