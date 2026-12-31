# Sentry MCP for DeepSeek Harness

This is an unofficial community plugin. It is not affiliated with Sentry or
DeepSeek. Do not install it alongside another MCP entry named `sentry`.

Connects DSH to Sentry's hosted MCP server, `https://mcp.sentry.dev/mcp`, and
shows its tools to conversations on this Host. Connection, OAuth authorization,
token refresh, and sign-out are owned by DSH's shared MCP manager.

## Install

This package is published to npm as `@oppiz/sentry-mcp`.

In DSH, open **Plugins → Add plugin** and enter:

```text
@oppiz/sentry-mcp
```

Or run the CLI for a non-Desktop profile:

```sh
dsh plugin --profile <profile> add @oppiz/sentry-mcp
```

The Desktop `desktop` profile uses the Plugins page. If you use the CLI for it,
quit Desktop first.

## Use

1. Install the plugin as a bundle in a Web or Desktop profile.
2. Open **Plugins → Sentry** and select **Connect Sentry**.
3. Complete authorization in the browser on the computer running DSH. The
   plugin page then shows **Connected**.
4. Ask the agent to use Sentry. Its tools are available as
   `mcp__sentry__*`; each agent loads the tools it needs with
   `mcp__sentry__load_tools`.

The first connection registers DSH as an OAuth client with Sentry
automatically, so no Sentry application has to be created. Review the
permissions on Sentry's pages before approving. Sentry's hosted server first
shows its own consent screen for MCP access, then sends you to Sentry to sign
in.

The consent screen lists its access groups — **Inspect Issues & Events**
(read-only), **Seer**, **Triage Issues**, **Manage Projects & Teams**, and
**Approve Snapshots** — and selects all of them by default when this browser
has no earlier choice for DSH. Uncheck the groups you do not want before
approving. This plugin does not select or change those access groups.

Sentry's hosted server also requests its shared Sentry scope set when it
authorizes with Sentry. That set includes write-capable scopes such as
`project:write`, `team:write`, `event:write`, `alerts:write`, `dashboard:write`,
and `saved_query:write`, alongside `org:read` and read scopes. The access groups
above decide which tools the server exposes for the grant.

When the account is connected, **Sign out** on the same page deletes the local
grant. That does not revoke the connection in Sentry; remove the application in
Sentry's account settings if needed. If the account is disconnected because its
grant expired or was rejected, use **Connect again** to replace it; Sign out is
offered once the connection is restored.

## Configuration

| Field | Default | Meaning |
| --- | --- | --- |
| `url` | `https://mcp.sentry.dev/mcp` | Streamable HTTP MCP endpoint. Use Sentry's scoped paths to limit the connection: `https://mcp.sentry.dev/mcp/<organizationSlug>` or `https://mcp.sentry.dev/mcp/<organizationSlug>/<projectSlug>`. |
| `toolLoading` | `on-demand` | `on-demand` lists Sentry's tools and loads definitions per agent; `eager` sends every definition with every request. |

By default the endpoint is unscoped, and Sentry's tools can work with every
organization and project the connected account can access. A scoped endpoint
defaults tools to that organization or project and hides unnecessary discovery
tools. Sentry's hosted server also documents query parameters, such as
`?experimental=1`, that can be added to `url`. Its `?access=` and
`?disable-access=` parameters apply to direct Sentry token connections, not
this plugin's OAuth connection; choose access groups on Sentry's consent
screen.

The saved grant is bound to `url`, including any query parameters. Changing it
requires connecting the account again. Authorization opens a callback on the
Host, so the browser completing it must be on the same computer as DSH. One
grant covers the Sentry account you authorize for the whole Host.

To override a default, add an override for the `sentry-mcp` row to the profile's
`cordis.patch.yml` (`$DSH_HOME/profiles/<profile>/cordis.patch.yml`):

```yaml
- id: sentry-mcp
  name: "@oppiz/sentry-mcp"
  config:
    url: https://mcp.sentry.dev/mcp/my-org/my-project
    toolLoading: eager
```

The bundle has no Config schema, so these values are not exposed in the Settings
form. The row accepts any subset of those two fields; omitted fields keep their
defaults.

## Requirements and limits

- Requires a Web or Desktop composition with the `mcpManager` and `systemPrompt`
  services. The `mcpAccounts` service, provided by Web and Desktop, adds the
  Sentry account section to the plugin page; without it, the server and model
  guidance still load.
- This plugin targets Sentry's hosted MCP server. It does not configure the
  local Sentry CLI (`sentry mcp`) or legacy `@sentry/mcp-server` stdio servers,
  and self-hosted Sentry is not supported through the hosted endpoint. Add a
  separate MCP entry for those; do not reuse the `sentry` server name.
- The `sentry` server name and `mcp-client/sentry` credential key are shared
  with any other Sentry MCP connector. Do not install this bundle alongside
  another MCP entry named `sentry`.
- The connection uses OAuth only. The plugin exposes no Sentry token or header
  setting, so Sentry's explicit `Sentry-Bearer` token mode is not available
  through this bundle.
- Turning the plugin off keeps the saved grant. To delete it through the UI,
  sign out while the plugin is on and the account is connected.
- Tools run as the connected Sentry account. Sentry's hosted server can read
  data the account can access and, when you enable its write access groups, can
  change projects, teams, issues, alerts, dashboards, and other data. Sentry's
  shared scope set also includes write-capable scopes regardless of which
  access groups you enable.
- Tool calls and their results are handled by Sentry's hosted MCP server and
  Sentry's API; Sentry's terms and privacy policy apply. Sentry's API rate
  limits also apply; when a call reports rate limiting, run Sentry tool calls
  one at a time.
- The plugin's own title, description, account copy, and icon are English-only;
  other interface languages fall back to English for these strings.
- The account section and authorization need DSH's browser-based profile. The
  authorization browser must be able to reach the Host's callback; a browser
  that reaches DSH only through a reverse proxy or another computer cannot
  finish authorization.
- Finish browser authorization within DSH's authorization timeout (10 minutes
  by default). If the attempt expires, start **Connect Sentry** again.

## Bundle

This is a DSH bundle in the `dsh-plugins` repository. Its row is `sentry-mcp` in
`cordis.patch.yml`; its package name is `@oppiz/sentry-mcp`. It is installed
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
dsh plugin --profile <profile> add file:/absolute/path/to/dsh-plugins/sentry-mcp
```

Do not edit `dist/index.js` by hand; rebuild it. The npm package includes the
built output.

## License

[MIT](LICENSE)
