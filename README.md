# Pinguo Design System Codex Plugin

Public Codex plugin marketplace containing the Pinguo Design System.

## Add to Codex

Add this GitHub repository as a plugin marketplace:

```bash
codex plugin marketplace add Gejinmiao/pinguo-design-system-plugin --ref main \
  --sparse .agents/plugins \
  --sparse plugins/pinguo-design-system
codex plugin add pinguo-design-system@pinguo-design-system-plugin
```

The plugin provides Pinguo design tokens, themes, accessible component contracts,
page patterns, scoped CSS, and an agent skill for generating responsive websites.
