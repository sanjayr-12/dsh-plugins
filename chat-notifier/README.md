# Chat notifier for DeepSeek Harness

Plays a sound and shows a system notification when an agent finishes a chat.
It watches chat sessions in the open DSH client and alerts when a session goes
from running to idle.

## Install

This package is published to npm as `@oppiz/chat-notifier`.

In DSH, open **Plugins → Add plugin** and enter:

```text
@oppiz/chat-notifier
```

Or run the CLI for a non-Desktop profile:

```sh
dsh plugin --profile <profile> add @oppiz/chat-notifier
```

The Desktop `desktop` profile uses the Plugins page. If you use the CLI for it,
quit Desktop first.

## Configuration

Open **Plugins → Chat notifier**. The page provides:

- **Play a sound when a chat finishes** — on by default.
- **Show a notification when a chat finishes** — on by default; the browser
  or app must grant notification permission.
- **Notification sound** — choose Chime, Bell, Success, or Soft.
- **Upload your own sound** — choose an audio file, up to 10 MB. The file is
  decoded in the browser and stored in this browser only.
- **Test sound and notification** — plays the selected sound and shows a test
  notification, requesting notification permission when needed.
- **Remove custom sound** — removes the uploaded sound and returns the
  selection to Chime.

Settings are stored in this browser's local storage. The custom sound is stored
in this browser's IndexedDB. Nothing is sent to the network.

## Behavior and limits

- A notification fires when a main chat session's running state changes from
  `true` to `false`. This includes completed, failed, and cancelled runs.
- Subagent sessions do not trigger notifications.
- Alerts appear only while the DSH Web or Desktop client is open and connected.
  A page that was closed during the completion does not replay old alerts.
- Notifications require permission. When permission is not granted, the sound
  still plays. The settings page shows the permission state and an
  **Allow notifications** button.
- Browsers may block audio until the page has received a user gesture. If a
  test sound does not play, click anywhere in the page and try again.
- The plugin's own interface text is English-only; other interface languages
  fall back to English for these labels.
- Each open DSH client tab runs its own watcher. Multiple open tabs can produce
  more than one alert for the same completion.
- The plugin has no model-facing tools, sends no messages to the agent, and does
  not change the conversation. It needs the DSH Web/Desktop client.

## Development

The plugin source is in `src/index.ts` (Host entry) and `src/client.ts` (browser
entry). `dist/` is generated and ignored by Git; it is built before the package
is published. Run:

```sh
pnpm install
pnpm run typecheck
pnpm run build
```

To load a local build in DSH, use **Plugins → Add plugin** with the absolute
path to this directory, or run:

```sh
dsh plugin --profile <profile> add file:/absolute/path/to/dsh-plugins/chat-notifier
```

## License

[MIT](LICENSE)
