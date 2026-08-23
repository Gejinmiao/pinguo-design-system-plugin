---
name: pinguo-design-system
description: Generate or theme responsive websites with Pinguo's token, component, section, and page-pattern system. Use for Pinguo-style web interfaces or when deriving a new coherent visual theme from this system; do not use for unrelated brand systems.
metadata:
  short-description: Build Pinguo websites and themes
---

# Pinguo Design System

Read `manifest.json` and `AGENTS.md`, then load only the resources required by the request.

- For ordinary page creation, use the token source, component/layout contracts, section contracts, selected theme, and the closest page pattern.
- For a new visual direction, also read `references/style-generation.md` and validate the resulting theme against `schemas/theme.schema.json`.
- For plain HTML/CSS, reuse `styles/components.scoped.css` and the generated theme variables in `colors_and_type.css`.

Run `node scripts/check-design-system.mjs` after changes. Run `node scripts/build-release.mjs` when preparing a folder to hand to another agent.

Preserve the user's functional and content requirements. Extend the system only when an existing contract cannot express the requested result, and document any extension in the handoff.
