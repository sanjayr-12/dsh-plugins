# AGENTS.md

This file is the single source of control for agents working in this repository.
It applies to every plugin and file here. Direct user instructions and DSH's own
system instructions take precedence over this file.

Keep repo-wide rules here; do not create per-plugin `AGENTS.md` files. If a
plugin needs different rules, add them here instead. Plugin usage belongs in
each plugin's `README.md`.

## What this repo is

A monorepo of custom DeepSeek Harness (DSH) plugins. Each top-level plugin
directory is an independently installable DSH bundle. The repository root is
not a bundle.

## Layout and package rules

- One top-level directory per plugin, named for the plugin. Each plugin is
  self-contained; do not import from sibling plugin directories.
- Standard plugin files: `package.json`, `cordis.patch.yml`, `index.js`,
  `locale/en.json`, `icon.svg`, and `README.md`.
- Host-only plugins need no build step. Add a build only for client UI or
  third-party code, and document it in the plugin README.
- Package names use the owner scope `@mclovin/<plugin>` unless another scope
  is explicitly chosen. Row names in `cordis.patch.yml` must match the package
  name; keep row ids unique and stable.
- `package.json` is ESM (`"type": "module"`), declares `engines.dsh` from a
  version that was actually tested, sets `license` (MIT unless decided
  otherwise), and sets `private: true` unless publishing to npm.
- Keep dependencies minimal and declared. A plugin installed from Git must not
  depend on sibling workspace packages; do not use `workspace:` paths.
- Third-party integrations must be labeled unofficial and unaffiliated in the
  README and locale metadata. Do not use official-only names or scopes.

## Plugin code

- Export one plugin form from `index.js`: `name`, optional `inject`, optional
  `Config`, and `apply(ctx, config)`. Register resources with `ctx.effect` or
  `ctx.on` so they unload cleanly.
- Use only services declared in `inject` or obtained through `ctx.inject`; do
  not assume optional services exist.
- Never hardcode credentials, tokens, or personal data. Use DSH services for
  credentials; do not read or write the DSH profile directly unless the task
  requires it.
- Match the existing style: ESM, 2-space indentation, single quotes, no
  semicolons, and trailing commas where the surrounding code uses them.
- Keep changes small and scoped to one plugin; do not reformat unrelated files.
- Only add comments when the code cannot explain itself. No emojis in code,
  docs, metadata, or commits. Write repository files in English.

## Docs and validation

- Root README is for users: repo overview, install, requirements, and license.
  Plugin READMEs cover install, use, configuration, limits, and compatibility.
  Update them when behavior changes.
- There is no shared build or test runner. Run `node --check` on changed JS
  files, parse changed JSON, and exercise the plugin in DSH.
- Verify the running DSH version against `engines.dsh`; do not claim
  compatibility that was not tested.
- Exercise the user-visible result, not just the code, before calling work done.
- For DSH APIs and current behavior, use the installed DSH docs and skills (the
  `dsh-doc` skill when available), not memory from another version.

## Git and public repo

- Commit only when the user asks. Do not add a remote or push without explicit
  permission.
- Commit messages are single-line, lowercase, and conventional (for example
  `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`). No emojis.
- Never commit secrets, `.env`, `node_modules`, `.plugin-manager`, DSH profile
  data, logs, or local overlay files. Everything committed is public.
- Keep commits focused; inspect `git status` and `git diff` and stage only the
  intended files.
- If this file conflicts with a direct user instruction, follow the user and
  report the conflict.
