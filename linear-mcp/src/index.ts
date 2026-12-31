import type { Context } from '@deepseek-ai/cordis'
import type { McpAccountCopy } from '@deepseek-ai/dsh-mcp-account'
import type {} from '@deepseek-ai/dsh-mcp-manager'
import type {} from '@deepseek-ai/dsh-system-prompt'

export const name = 'linear-mcp'
export const inject = ['mcpManager', 'systemPrompt']

const SERVER_NAME = 'linear'
const CREDENTIAL_KEY = 'mcp-client/linear'
const PACKAGE_NAME = '@oppiz/linear-mcp'
const DEFAULT_URL = 'https://mcp.linear.app/mcp'
const DEFAULT_TOOL_LOADING = 'on-demand'
const GUIDANCE = 'Tools named `mcp__linear__*` come from the Linear plugin. In user-facing replies, call it the Linear plugin, not MCP.'
  + ' If Linear tools are unavailable in this conversation, Linear may not be connected yet; ask the user to connect it on the Linear plugin page in Plugins.'

const COPY: McpAccountCopy = {
  title: { en: 'Linear account' },
  connect: { en: 'Connect Linear' },
  activation: {
    title: { en: 'Connect your Linear account' },
    body: { en: 'The Linear plugin is on. Connect your Linear account to use it in conversations. Authorization completes in a browser on this computer.' },
  },
  detail: {
    disconnected: { en: 'Connect your Linear account to find, create, and update issues, projects, and comments from a conversation.' },
    waitingBrowser: { en: 'The Linear authorization page is open. Confirm in Linear, then come back here to see the result.' },
    authorizing: { en: 'Finishing authorization with Linear.' },
    connecting: { en: 'Connecting to Linear.' },
    connected: { en: 'Ask the agent to use Linear directly in a conversation. This connection covers one Linear workspace; use Authorize again to switch.' },
    rejected: { en: 'Linear no longer accepts the current authorization. Connect again.' },
    scope: { en: 'The current authorization lacks required permissions. Confirm them in Linear when you connect again.' },
  },
  signOut: {
    title: { en: 'Sign out of Linear?' },
    body: { en: 'This deletes the Linear authorization DSH saved, so conversations can no longer use Linear. To revoke the connection on Linear\'s side, use Linear\'s settings.' },
  },
  notice: {
    connected: { en: 'Linear connected' },
    signedOut: { en: 'Signed out of Linear' },
  },
}

interface LinearConfig {
  url?: string
  toolLoading?: 'on-demand' | 'eager'
}

export function apply(ctx: Context, config: LinearConfig = {}): void {
  const url = typeof config.url === 'string' ? config.url : DEFAULT_URL
  const toolLoading = config.toolLoading === 'eager' ? 'eager' : DEFAULT_TOOL_LOADING
  ctx.mcpManager.register(SERVER_NAME, {
    transport: 'streamable-http',
    url,
    oauth: { credentialKey: CREDENTIAL_KEY },
    toolLoading,
  })
  ctx.systemPrompt.section({
    name: SERVER_NAME,
    order: ctx.systemPrompt.getSectionOrder('MCP_SERVERS'),
    text: GUIDANCE,
  })
  ctx.inject(['mcpAccounts'], (scope) => {
    scope.effect(
      () => scope.mcpAccounts.register({ server: SERVER_NAME, packageName: PACKAGE_NAME, copy: COPY }),
      'linear-mcp: Plugins page account',
    )
  })
}
