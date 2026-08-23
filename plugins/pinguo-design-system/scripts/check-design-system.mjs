import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const fail = (message) => failures.push(message);
const exists = (relative) => fs.existsSync(path.join(root, relative));
const text = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const json = (relative) => JSON.parse(text(relative));

const required = [
  'manifest.json', 'AGENTS.md', 'SKILL.md', 'README.md', 'metadata.json', 'library-consumption.json',
  'tokens/source.json', 'colors_and_type.css', 'css.json',
  'components/contracts.json', 'components/layout-primitives.json',
  'patterns/section-contracts.json', 'patterns/page-composition.json',
  'schemas/style-brief.schema.json', 'schemas/theme.schema.json', 'references/style-generation.md',
  'styles/components.scoped.css', 'examples/agent-demo.html', 'examples/style-brief.json',
  'scripts/generate-tokens.mjs', 'scripts/build-release.mjs'
];
for (const relative of required) if (!exists(relative)) fail(`missing ${relative}`);

let manifest;
let source;
let contracts;
let layout;
let sections;
let pages;
let styleBrief;
try {
  manifest = json('manifest.json');
  source = json('tokens/source.json');
  contracts = json('components/contracts.json');
  layout = json('components/layout-primitives.json');
  sections = json('patterns/section-contracts.json');
  pages = json('patterns/page-composition.json');
  styleBrief = json('examples/style-brief.json');
} catch (error) {
  fail(`core JSON parse failed: ${error.message}`);
}

const jsonRoots = ['manifest.json', 'metadata.json', 'library-consumption.json', 'css.json', 'tokens', 'components', 'patterns', 'themes', 'schemas', 'examples/style-brief.json'];
const jsonFiles = [];
function collectJson(relative) {
  if (!exists(relative)) return;
  const target = path.join(root, relative);
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    for (const name of fs.readdirSync(target)) collectJson(path.join(relative, name));
  } else if (target.endsWith('.json')) jsonFiles.push(relative);
}
for (const entry of jsonRoots) collectJson(entry);
for (const relative of [...new Set(jsonFiles)]) {
  try { json(relative); } catch (error) { fail(`${relative} is invalid JSON: ${error.message}`); }
}

if (manifest?.schemaVersion !== 3) fail('manifest schemaVersion must be 3');
if (source?.schemaVersion !== 3) fail('token source schemaVersion must be 3');
if (contracts?.schemaVersion !== 3) fail('component contract schemaVersion must be 3');
if (layout?.schemaVersion !== 3) fail('layout contract schemaVersion must be 3');
if (sections?.schemaVersion !== 3) fail('section contract schemaVersion must be 3');
if (pages?.schemaVersion !== 3) fail('page pattern schemaVersion must be 3');

const declaredPaths = [
  ...(manifest?.agentEntrypoints ?? []),
  manifest?.sourceOfTruth?.primitives,
  ...(manifest?.sourceOfTruth?.generated ?? []),
  ...Object.values(manifest?.contracts ?? {}),
  ...Object.values(manifest?.schemas ?? {}),
  ...(manifest?.themes ?? []),
  manifest?.productionStyles,
  manifest?.example
].filter(Boolean);
for (const relative of declaredPaths) if (!exists(relative)) fail(`manifest path does not exist: ${relative}`);

const generated = spawnSync(process.execPath, [path.join(root, 'scripts/generate-tokens.mjs'), '--check'], { cwd: root, encoding: 'utf8' });
if (generated.status !== 0) fail(`generated tokens are stale: ${(generated.stderr || generated.stdout).trim()}`);

const themeRequired = ['background', 'surface', 'surfaceStrong', 'foreground', 'mutedForeground', 'primary', 'primaryForeground', 'border', 'success', 'error', 'warning', 'radius', 'density', 'motionIntensity', 'imageTreatment', 'copyTone'];
const colorPattern = /^#[0-9a-f]{6}$/i;
function luminance(hex) {
  const channels = hex.match(/[a-f\d]{2}/gi).map((value) => parseInt(value, 16) / 255).map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2];
}
function contrast(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
for (const relative of manifest?.themes ?? []) {
  if (!exists(relative)) continue;
  const theme = json(relative);
  if (theme.schemaVersion !== 3) fail(`${relative} schemaVersion must be 3`);
  for (const key of themeRequired) if (!(key in (theme.tokens ?? {}))) fail(`${relative} missing tokens.${key}`);
  for (const key of ['background', 'surface', 'surfaceStrong', 'foreground', 'mutedForeground', 'primary', 'primaryForeground', 'border', 'success', 'error', 'warning']) {
    if (!colorPattern.test(theme.tokens?.[key] ?? '')) fail(`${relative} tokens.${key} must be a six-digit hex color`);
  }
  const pairs = [
    ['foreground', 'background'], ['mutedForeground', 'background'], ['foreground', 'surface'],
    ['primaryForeground', 'primary'], ['success', 'background'], ['error', 'background'], ['warning', 'background']
  ];
  for (const [front, back] of pairs) {
    const ratio = contrast(theme.tokens[front], theme.tokens[back]);
    if (ratio < 4.5) fail(`${relative} contrast ${front}/${back} is ${ratio.toFixed(2)}, below 4.5`);
  }
}

const productionCss = exists('styles/components.scoped.css') ? text('styles/components.scoped.css') : '';
if (!productionCss.includes('.pg-system')) fail('production CSS must define .pg-system');
if (/\n\.(card|dark|title|row|label|divider)\b/.test(productionCss)) fail('production CSS contains an unsafe generic selector');
if (!productionCss.includes('@media (max-width: 560px)')) fail('production CSS is missing mobile behavior');
if (!productionCss.includes('@media (prefers-reduced-motion: reduce)')) fail('production CSS is missing reduced-motion behavior');

for (const [slug, component] of Object.entries(contracts?.components ?? {})) {
  if (!component.className?.startsWith('pg-')) fail(`${slug} must declare a pg-* className`);
  for (const selector of component.requiredSelectors ?? []) if (!productionCss.includes(selector)) fail(`${slug} missing CSS state selector ${selector}`);
}
for (const [slug, primitive] of Object.entries(layout?.primitives ?? {})) {
  if (!productionCss.includes(`.${primitive.className}`)) fail(`layout primitive ${slug} is missing .${primitive.className}`);
}
for (const [slug, section] of Object.entries(sections?.sections ?? {})) {
  if (!productionCss.includes(`.${section.className}`)) fail(`section ${slug} is missing .${section.className}`);
  for (const component of section.allowedComponents ?? []) if (!(component in (contracts?.components ?? {}))) fail(`section ${slug} references unknown component ${component}`);
}
const availableContracts = new Set([...Object.keys(contracts?.components ?? {}), ...Object.keys(sections?.sections ?? {})]);
for (const page of pages?.patterns ?? []) {
  for (const item of page.sections ?? []) {
    if (!availableContracts.has(item.contract)) fail(`page ${page.slug} references unknown contract ${item.contract}`);
  }
}

function declarationsFor(selector) {
  for (const match of productionCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((value) => value.trim());
    if (selectors.includes(selector)) return match[2].replace(/\s+/g, '');
  }
  return '';
}
for (const selector of ['.pg-brand', '.pg-nav-link', '.pg-footer a', '.pg-breadcrumb a', '.pg-pagination a', '.pg-btn', '.pg-input', '.pg-select', '.pg-tab']) {
  const declarations = declarationsFor(selector);
  if (!declarations.includes('min-height:44px')) fail(`${selector} must have min-height: 44px`);
}
for (const selector of ['.pg-brand', '.pg-nav-link', '.pg-footer a', '.pg-breadcrumb a', '.pg-pagination a', '.pg-btn', '.pg-tab']) {
  const declarations = declarationsFor(selector);
  if (!declarations.includes('display:inline-flex')) fail(`${selector} must use inline-flex so its touch target is effective`);
}

const html = exists('examples/agent-demo.html') ? text('examples/agent-demo.html') : '';
if (!/<html\s+lang="[^"]+"/i.test(html)) fail('example must declare a language');
if ((html.match(/<h1\b/gi) ?? []).length !== 1) fail('example must contain exactly one h1');
for (const tag of ['main', 'nav', 'footer', 'table', 'caption', 'dialog']) if (!new RegExp(`<${tag}\\b`, 'i').test(html)) fail(`example is missing semantic <${tag}>`);
for (const ref of [...html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)].map((match) => match[1])) {
  if (/^https?:/i.test(ref)) fail(`example contains external dependency ${ref}`);
  else if (!exists(path.normalize(path.join('examples', ref)))) fail(`example reference is missing: ${ref}`);
}
for (const requiredClass of ['pg-nav', 'pg-hero', 'pg-product-grid', 'pg-card', 'pg-compare', 'pg-support', 'pg-tabs', 'pg-accordion', 'pg-alert', 'pg-dialog']) {
  if (!html.includes(requiredClass)) fail(`example is missing ${requiredClass}`);
}

const canonicalTextFiles = ['manifest.json', 'AGENTS.md', 'SKILL.md', 'README.md', 'metadata.json', 'library-consumption.json', 'tokens/source.json', ...manifest?.themes ?? [], 'components/contracts.json', 'components/layout-primitives.json', 'patterns/section-contracts.json', 'patterns/page-composition.json', 'styles/components.scoped.css', 'examples/agent-demo.html'];
const banned = /Apple (Inc\.|Store|Intelligence|Card|Watch|TV|Trade In)|iPhone|MacBook|dl_builtin_apple|pinguo-apple|#007aff/i;
for (const relative of canonicalTextFiles) if (exists(relative) && banned.test(text(relative))) fail(`canonical file contains legacy Apple material: ${relative}`);

if (styleBrief?.platform !== 'responsive-web' || !Array.isArray(styleBrief?.mood) || styleBrief.mood.length === 0) fail('example style brief does not satisfy the required core fields');

if (manifest?.releaseBundle === '.') {
  for (const legacy of ['components.css', 'preview', 'ui_kits', '.last_refreshed']) if (exists(legacy)) fail(`release bundle contains excluded legacy path: ${legacy}`);
}

if (failures.length) {
  for (const message of failures) console.error(`FAIL ${message}`);
  console.error(`FAILED ${failures.length} design-system checks.`);
  process.exitCode = 1;
} else {
  console.log(`PASS design-system checks: ${jsonFiles.length} JSON files, ${Object.keys(contracts.components).length} components, ${Object.keys(sections.sections).length} sections, ${pages.patterns.length} page patterns, ${manifest.themes.length} themes.`);
}
