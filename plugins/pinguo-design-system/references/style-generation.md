# Style generation

Read this reference only when creating or substantially changing a theme.

## Input

Capture the request as a style brief conforming to `schemas/style-brief.schema.json`. Preserve concrete product, audience, content, and accessibility constraints. Convert references to another brand into abstract qualities such as contrast, density, type character, imagery, and motion; do not copy trademarks, product names, logos, or proprietary layouts.

## Stable system layer

Do not change these when creating a theme:

- semantic component anatomy and roles;
- keyboard focus and interaction states;
- minimum 44×44px touch targets;
- page reading order and responsive behavior;
- form labels, error relationships, table semantics, and image alternatives;
- the `pg-*` class contract.

## Theme decisions

Choose one clear value for each dimension:

- **Mode:** light or dark.
- **Density:** compact, balanced, or airy.
- **Shape:** map precise → `0.5rem`, soft → `0.8rem`, expressive → `1.2rem`; pill actions remain pill-shaped.
- **Contrast:** body text must reach 4.5:1; large display text and non-text controls must reach 3:1.
- **Color:** one primary action color, neutral backgrounds, semantic success/error/warning colors. Do not rely on hue alone for state.
- **Motion:** minimal disables decorative motion; restrained uses the system timing bands; expressive may add one intentional reveal pattern while respecting reduced motion.
- **Imagery and copy:** describe art direction and voice in plain language; do not encode them as decorative color tokens.

## Output

1. Create a theme JSON matching `schemas/theme.schema.json`.
2. Add its relative path to `manifest.json`.
3. Run `node scripts/generate-tokens.mjs`.
4. Run `node scripts/check-design-system.mjs`.
5. Review at 1280px and 390×844px, including focus, empty, disabled, error, loading, and overlay states that the page uses.

If contrast or content clarity conflicts with the requested mood, preserve readability and explain the adjustment.
