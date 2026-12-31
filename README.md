# dsh-plugins

A collection of community plugins for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness), published to npm under the `@oppiz` scope.

## Plugins

| Plugin | Package | Description |
| --- | --- | --- |
| [Linear MCP](linear-mcp/README.md) | `@oppiz/linear-mcp` | Connects DSH to Linear's hosted MCP server. |
| [Sentry MCP](sentry-mcp/README.md) | `@oppiz/sentry-mcp` | Connects DSH to Sentry's hosted MCP server. |
| [Chat notifier](chat-notifier/README.md) | `@oppiz/chat-notifier` | Plays a sound and shows a notification when a chat finishes. |

## Install

Each plugin is an independent DSH bundle published to npm. Install the package you need by name; the repository root is not a bundle.

Open **Plugins → Add plugin** in DSH and enter:

```text
@oppiz/linear-mcp
```

Or run:

```sh
dsh plugin --profile <profile> add @oppiz/linear-mcp
```

Replace `<profile>` with your DSH profile name. The Desktop `desktop` profile uses the Plugins page; if you use the CLI instead, quit Desktop first.

## Requirements

- A Web or Desktop DSH profile that provides the services each plugin declares.
- A DSH version within each plugin's `engines.dsh` range. The current plugins target DSH `0.4.0-rc.2`.
- `pnpm` for local development and package operations.

## Development

Plugin source is TypeScript under `src/`. `dist/` is generated and ignored by Git; it is built before the package is published to npm.

In a plugin directory:

```sh
pnpm install
pnpm run typecheck
pnpm run build
```

To load a local build in DSH, open **Plugins → Add plugin** and enter the absolute path to the plugin directory, or run:

```sh
dsh plugin --profile <profile> add file:/absolute/path/to/dsh-plugins/linear-mcp
```

## License

[MIT](LICENSE)
