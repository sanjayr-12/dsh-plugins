# Linear MCP for DeepSeek Harness

This is an unofficial community plugin. It is not affiliated with Linear or
DeepSeek. DSH's official connector catalog includes `@deepseek-ai/dsh-linear`;
use that for the official integration. Do not install both plugins in one
profile.

Connects DSH to Linear's hosted MCP server, `https://mcp.linear.app/mcp`, and
shows its tools to conversations on this Host. Connection, OAuth authorization,
token refresh, and sign-out are owned by DSH's shared MCP manager.

## Install

This package is published to npm as `@oppiz/linear-mcp`.

In DSH, open **Plugins → Add plugin** and enter:

```text
@oppiz/linear-mcp
```

Or run the CLI for a non-Desktop profile:

```sh
dsh plugin --profile <profile> add @oppiz/linear-mcp
```

The Desktop `desktop` profile uses the Plugins page. If you use the CLI for it,
quit Desktop first.

## Use

1. Install the plugin as a bundle in a Web or Desktop profile.
2. Open **Plugins → Linear** and select **Connect Linear**.
3. Complete authorization in the browser on the computer running DSH. The
   plugin page then shows **Connected**.
4. Ask the agent to use Linear. Its tools are available as
   `mcp__linear__*`; each agent loads the tools it needs with
   `mcp__linear__load_tools`.

When the account is connected, **Sign out** on the same page deletes the local
grant. That does not revoke the connection in Linear; remove the application
there if needed. If the account is disconnected because its grant expired or was
rejected, use **Connect again** to replace it; Sign out is offered once the
connection is restored.

## Configuration

| Field | Default | Meaning |
| --- | --- | --- |
| `url` | `https://mcp.linear.app/mcp` | Streamable HTTP MCP endpoint. Use `https://mcp.linear.app/mcp/readonly` for a read-only connection. |
| `toolLoading` | `on-demand` | `on-demand` lists Linear's tools and loads definitions per agent; `eager` sends every definition with every request. |

The saved grant is bound to `url`. Changing it requires connecting the account
again. Authorization opens a callback on the Host, so the browser completing it
must be on the same computer as DSH. One grant covers one Linear workspace for
the whole Host.

To override a default, add an override for the `linear-mcp` row to the profile's
`cordis.patch.yml` (`$DSH_HOME/profiles/<profile>/cordis.patch.yml`):

```yaml
- id: linear-mcp
  name: "@oppiz/linear-mcp"
  config:
    url: https://mcp.linear.app/mcp/readonly
    toolLoading: eager
```

The bundle has no Config schema, so these values are not exposed in the Settings
form. The row accepts any subset of those two fields; omitted fields keep their
defaults.

## Requirements and limits

- Requires a Web or Desktop composition with the `mcpManager` and `systemPrompt`
  services. The `mcpAccounts` service, provided by Web and Desktop, adds the
  Linear account section to the plugin page; without it, the server and model
  guidance still load.
- The `linear` server name and `mcp-client/linear` credential key are shared
  with any other Linear plugin. Do not install this bundle alongside
  `@deepseek-ai/dsh-linear` or another MCP entry named `linear`.
- Turning the plugin off keeps the saved grant. To delete it through the UI,
  sign out while the plugin is on and the account is connected.
- The plugin's own title, description, account copy, and icon are English-only;
  other interface languages fall back to English for these strings.
- Linear's hosted server can read and change issues, projects, comments, and
  other workspace data. Tools run with the permissions of the connected
  account.

## Bundle

This is a DSH bundle in the `dsh-plugins` repository. Its row is `linear-mcp` in
`cordis.patch.yml`; its package name is `@oppiz/linear-mcp`. It is installed
at the profile level, so once enabled it applies to every project and
conversation in that profile; nothing is added to an individual project.

## Development

The plugin source is in `src/index.ts`. `dist/index.js` is generated and ignored
by Git; it is built before the package is published. Run:

```sh
pnpm install
pnpm run typecheck
pnpm run build
```

To load a local build in DSH, use **Plugins → Add plugin** with the absolute
path to this directory, or run:

```sh
dsh plugin --profile <profile> add file:/absolute/path/to/dsh-plugins/linear-mcp
```

Do not edit `dist/index.js` by hand; rebuild it. The npm package includes the
built output.

## License

[MIT](LICENSE)
