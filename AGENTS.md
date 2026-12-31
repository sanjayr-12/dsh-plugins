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

DSH plugins are Node ES modules. Only TypeScript and JavaScript can implement
an in-process DSH plugin. This repository uses TypeScript as the plugin source
language and publishes the compiled JavaScript from npm. Integrations in other
languages must run out of process, such as an MCP server or CLI.

## Layout and package rules

- One top-level directory per plugin, named for the plugin. Each plugin is
  self-contained; do not import from sibling plugin directories.
- Standard plugin files: `package.json`, `cordis.patch.yml`, `tsconfig.json`,
  `src/*.ts`, generated `dist/*.js` (gitignored), `locale/en.json`, `icon.svg`,
  `LICENSE`, `pnpm-lock.yaml`, and `README.md`.
- TypeScript is the source of truth. Build to `dist/` with the plugin's
  `pnpm run build`; `package.json` `main` and exports point to `dist/`. Do not
  commit `dist/` and never hand-edit it. The npm publish path rebuilds it.
- Web UI bundles declare `dsh.client` in `package.json`, export `./client`,
  and compile their browser entry to a plain loader script in `dist/`. Browser
  entries need an import-free script and minimal local service interfaces;
  they register UI through `ctx.slots` and route text through `ctx.locale`.
- Package names use the owner scope `@oppiz/<plugin>` unless another scope
  is explicitly chosen. Row names in `cordis.patch.yml` must match the package
  name; keep row ids unique and stable.
- `package.json` is ESM (`"type": "module"`), points `main` and exports at
  `dist/`, declares `engines.dsh` from a version that was actually tested, sets
  `license` (MIT unless decided otherwise), and omits `private` for published
  plugins.
- Published plugins set `publishConfig.access` to `public`, include a
  `repository` object whose URL exactly matches this GitHub repository
  (`git+https://github.com/sanjayr-12/dsh-plugins.git`) with the plugin
  `directory`, and run `typecheck` and `build` in `prepublishOnly`.
- Keep TypeScript and DSH type packages in `devDependencies` with type-only
  imports; they are not runtime dependencies. Keep dependencies minimal and
  declared. A published plugin must not depend on sibling workspace packages;
  do not use `workspace:` paths.
- Third-party integrations must be labeled unofficial and unaffiliated in the
  README and locale metadata. Do not use official-only names or scopes.

## Plugin code

- Write plugin source in TypeScript under `src/`. Export one plugin form from
  the source entry: `name`, optional `inject`, optional `Config`, and
  `apply(ctx, config)`. Register resources with `ctx.effect` or `ctx.on` so
  they unload cleanly.
- Host entries type DSH APIs through `@deepseek-ai/cordis` and the relevant
  `@deepseek-ai/dsh-*` packages using `import type`; emitted code must not
  import type-only packages. Browser entries that must stay import-free declare
  the minimal client service interfaces they use locally.
- Use only services declared in `inject` or obtained through `ctx.inject`; do
  not assume optional services exist.
- Never hardcode credentials, tokens, or personal data. Use DSH services for
  credentials; do not read or write the DSH profile directly unless the task
  requires it.
- Match the existing source style: TypeScript ESM, 2-space indentation, single
  quotes, no semicolons, and trailing commas where the surrounding code uses
  them. With `NodeNext`, use `.js` extensions on relative imports in `.ts`
  files.
- Keep changes small and scoped to one plugin; do not reformat unrelated files.
- Only add comments when the code cannot explain itself. No emojis in code,
  docs, metadata, or commits. Write repository files in English.

## Docs and validation

- Root README is for users: repo overview, install, requirements, and license.
  Plugin READMEs cover install, use, configuration, limits, and compatibility.
  Update them when behavior changes.
- Each plugin owns its TypeScript build. In the plugin directory run
  `pnpm install`, `pnpm run typecheck`, and `pnpm run build`. Parse changed
  JSON and exercise the plugin in DSH. Do not commit `dist/`.
- A changed package entry point may need the bundle re-enabled or reinstalled
  in the DSH profile before DSH resolves the new entry.
- Verify the running DSH version against `engines.dsh`; do not claim
  compatibility that was not tested.
- Exercise the user-visible result, not just the code, before calling work done.
- For DSH APIs and current behavior, use the installed DSH docs and skills (the
  `dsh-doc` skill when available), not memory from another version.

## Publishing

- Plugins are npm packages under the owner scope. `.github/workflows/publish.yml`
  publishes the plugin named by a `<plugin>-v<version>` tag only when the tag
  matches that plugin's `package.json` version.
- Use npm trusted publishing (OIDC); do not add npm tokens to the repository.
  Each package needs its own trusted publisher configuration on npmjs.com. The
  first version of a new package is published manually before trusted
  publishing can be configured. Do not push tags or publish unless the user
  asks.

## Git and public repo

- Commit only when the user asks. Do not add a remote or push without explicit
  permission.
- Commit messages are single-line, lowercase, and conventional (for example
  `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`). No emojis.
- Never commit secrets, `.env`, `node_modules`, `dist`, `.plugin-manager`, DSH
  profile data, logs, or local overlay files. Everything committed is public.
- Keep commits focused; inspect `git status` and `git diff` and stage only the
  intended files.
- If this file conflicts with a direct user instruction, follow the user and
  report the conflict.
