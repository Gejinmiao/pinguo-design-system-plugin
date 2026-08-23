# Component library integrations

Pinguo owns the page semantics, responsive layout, accessibility rules, and `pg-*` contract. A component library integration supplies the visual/runtime implementation for shared controls.

Use `library-adapters.json` as the source of truth for package names, style entry points, semantic mappings, and compatible themes.

## Runtime rule

Keep one semantic adapter API in the product code (`Button`, `Input`, `Select`, `Tag`, `Table`, `Dialog`). Switch the underlying implementation by the selected library. Do not branch the page structure or table semantics per library.

The official package layers are:

- TDesign React: install `tdesign-react` and its style entry.
- Arco React: install `@arco-design/web-react` and its style entry.
- Semi UI: install `@douyinfe/semi-ui`; import the exported base CSS path rather than the CDN/minified path in bundlers with package export checks.
- Ant Design: install `antd` and `antd/dist/reset.css`.
- shadcn/ui: copy source primitives into the product, keeping their dependencies local and editable.

Use the compatible Pinguo theme JSON for tokens and preserve the Pinguo component contract for focus, touch targets, status text, table semantics, and reduced motion.

