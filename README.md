# dsh-plugins

A collection of community plugins for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness).

## Plugins

| Plugin | Package | Description |
| --- | --- | --- |
| [Linear MCP](linear-mcp/README.md) | `@sanjayr-12/linear-mcp` | Connects DSH to Linear's hosted MCP server. |

## Install

Each plugin is an independent DSH bundle. Install the plugin directory you need; the repository root is not a bundle.

To install from this Git repository, include the plugin directory in the install spec:

```sh
dsh plugin --profile <profile> add 'github:sanjayr-12/dsh-plugins#<40-character-commit>&path:linear-mcp'
```

Or open **Plugins → Add plugin** in DSH and enter:

```text
github:sanjayr-12/dsh-plugins#<40-character-commit>&path:linear-mcp
```

Replace `<profile>` with your DSH profile name and replace `<40-character-commit>` with a full commit hash for a reproducible install. The Desktop `desktop` profile uses the Plugins page; if you use the CLI instead, quit Desktop first.

For a local clone, open **Plugins → Add plugin** and enter the absolute path to the plugin directory, or run:

```sh
dsh plugin --profile <profile> add file:/absolute/path/to/dsh-plugins/linear-mcp
```

The plugins are not published to npm.

## Requirements

- A Web or Desktop DSH profile that provides the services each plugin declares.
- `pnpm` for package operations, and access to GitHub (or a local clone) for Git installs.
- A DSH version within each plugin's `engines.dsh` range. The Linear plugin is tested with DSH `0.4.0-rc.2`.

## License

[MIT](LICENSE)
