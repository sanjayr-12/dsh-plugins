import type { Context } from '@deepseek-ai/cordis'
import type { McpAccountCopy } from '@deepseek-ai/dsh-mcp-account'
import type {} from '@deepseek-ai/dsh-mcp-manager'
import type {} from '@deepseek-ai/dsh-system-prompt'

export const name = 'sentry-mcp'
export const inject = ['mcpManager', 'systemPrompt']

const SERVER_NAME = 'sentry'
const CREDENTIAL_KEY = 'mcp-client/sentry'
const PACKAGE_NAME = '@oppiz/sentry-mcp'
const DEFAULT_URL = 'https://mcp.sentry.dev/mcp'
const DEFAULT_TOOL_LOADING = 'on-demand'
const GUIDANCE = 'Tools named `mcp__sentry__*` come from the Sentry plugin. In user-facing replies, call it the Sentry plugin, not MCP.'
  + ' If Sentry tools are unavailable in this conversation, Sentry may not be connected yet; ask the user to connect it on the Sentry plugin page in Plugins.'

const COPY: McpAccountCopy = {
  title: { en: 'Sentry account' },
  connect: { en: 'Connect Sentry' },
  activation: {
    title: { en: 'Connect your Sentry account' },
    body: { en: 'The Sentry plugin is on. Connect your Sentry account to use it in conversations. Authorization completes in a browser on this computer.' },
  },
  detail: {
    disconnected: { en: 'Connect your Sentry account to search errors, investigate issues, and work with projects from a conversation.' },
    waitingBrowser: { en: 'The Sentry authorization page is open. Confirm in Sentry, then come back here to see the result.' },
    authorizing: { en: 'Finishing authorization with Sentry.' },
    connecting: { en: 'Connecting to Sentry.' },
    connected: { en: 'Ask the agent to use Sentry directly in a conversation. This connection follows the Sentry account you authorized; use Authorize again to switch accounts.' },
    rejected: { en: 'Sentry no longer accepts the current authorization. Connect again.' },
    scope: { en: 'The current authorization lacks required permissions. Confirm them in Sentry when you connect again.' },
  },
  signOut: {
    title: { en: 'Sign out of Sentry?' },
    body: { en: 'This deletes the Sentry authorization DSH saved, so conversations can no longer use Sentry. To revoke the connection on Sentry\'s side, use Sentry\'s account settings.' },
  },
  notice: {
    connected: { en: 'Sentry connected' },
    signedOut: { en: 'Signed out of Sentry' },
  },
}

interface SentryConfig {
  url?: string
  toolLoading?: 'on-demand' | 'eager'
}

export function apply(ctx: Context, config: SentryConfig = {}): void {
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
      'sentry-mcp: Plugins page account',
    )
  })
}
