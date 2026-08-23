# Pinguo Design System

A portable, agent-ready design system for responsive websites and coherent theme generation.

## Use it

Give another agent this repository together with the website brief. The repository root is already the clean release package.

For source development:

```bash
node scripts/generate-tokens.mjs
node scripts/check-design-system.mjs
node scripts/build-release.mjs
```

Open `examples/agent-demo.html` through a local server to review the reference implementation.

## Architecture

| Layer | Source |
|---|---|
| Package and routing | `manifest.json`, `AGENTS.md`, `SKILL.md` |
| Canonical primitives | `tokens/source.json` |
| Semantic themes | `themes/*.json` |
| Generated token outputs | `colors_and_type.css`, `css.json` |
| Components and states | `components/contracts.json` |
| Layout primitives | `components/layout-primitives.json` |
| Reusable page sections | `patterns/section-contracts.json` |
| Page compositions | `patterns/page-composition.json` |
| Theme-generation contract | `references/style-generation.md`, `schemas/*.json` |
| Production CSS | `styles/components.scoped.css` |
| Reference implementation | `examples/agent-demo.html` |
| Component library adapters | `integrations/library-adapters.json`, `integrations/README.md` |

## Design invariants

- Responsive-web first, with a 12-column desktop grid and 4-column mobile grid.
- Minimum 44×44px interactive targets and visible keyboard focus.
- Semantic tokens instead of arbitrary visual values.
- Border-first, shadow-light surfaces; one dominant action per surface.
- Clear content hierarchy, concise copy, and product-led imagery.
- New themes may change expression, but not interaction semantics or accessibility.
- Official component libraries are implementation layers, not replacements for Pinguo page semantics; use the integration registry to keep package names, style entry points, source templates, and compatible themes consistent.

The repository intentionally contains only the Pinguo design-system package; the historical Apple-specific compatibility material is not part of this release.
