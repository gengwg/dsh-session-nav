# dsh-session-nav

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) plugin that
moves between sessions and workspaces from the keyboard, the way Alt+Up/Down
works in some editors:

| Keys | Moves to |
| --- | --- |
| Alt+Down / Alt+Up | the next / previous session |
| Alt+Shift+Down / Alt+Shift+Up | the next / previous workspace |

On macOS, Alt is Option.

## Install

Not published to npm; install from a clone. In the app, open **Plugins**, choose
**Add plugin** and pick the cloned directory. With the CLI (needs
[pnpm](https://pnpm.io)):

```sh
git clone https://github.com/gengwg/dsh-session-nav
dsh plugin --profile web add "$PWD/dsh-session-nav"
```

Reload the page or restart dsh to load it. To remove it:
`dsh plugin --profile web remove dsh-session-nav`.

## How it moves

Sessions follow the sidebar, top to bottom, through every expanded workspace.
When the sidebar is hidden it falls back to the session list, most recently
updated first, without blank sessions or sessions started from another one
(subagents and, in newer DSH, side sessions). It stops at the first and last session instead of wrapping around.

A workspace step opens the first session of the workspace above or below. If that
workspace is collapsed or empty, it opens the workspace, which brings up its
session or starts a new one.

The keys work while you type in the composer. They do nothing while focus is
in a dialog, menu or list popup, or with Ctrl or Meta held. On macOS,
Option+Up/Down in the composer normally moves the cursor by paragraph; the
plugin takes those keys over.

## Why not the Settings shortcuts

DSH has a shortcut service that lists bindings in Settings and lets you change
them. It reserves the arrow keys outside the desktop app on Windows and macOS,
so a binding for Alt+Up would be refused in the browser and on Linux. The plugin
listens for the keys itself instead. As a result they do not appear in Settings
and cannot be rebound there.

## Compatibility and upgrades

DSH `>=0.2.2-rc.5 <0.4.0`. CI runs against the pinned release and against the
current `latest` and `alpha`, weekly as well as on every push. It checks that:

- the sidebar rows still carry the `session:` and `workspace:` keys the plugin
  reads, and the session list and workspace APIs still have the fields it uses;
- the sidebar still hides only subagent and side sessions, as the fallback does;
- the shortcut service still reserves arrow keys. When this check fails, the
  plugin should move to the shortcut service so the keys show up in Settings;
- a real `dsh` web server discovers the plugin and serves its browser half.

The discovery check accepts an `alpha` newer than that range, so a red `alpha`
run means something broke, not only that the range needs widening.

## Development

`client.js` is hand-written in the module form DSH loads; there is no build step.

```sh
npm test                                     # unit tests
DSH_NODE_MODULES=<dsh>/node_modules \
DSH_BIN=<dsh>/lib/bin.js npm test            # plus the upstream checks
```

## See also

- [dsh-message-links](https://github.com/gengwg/dsh-message-links): clickable links in the messages you send.
- [DSH for Linux](https://github.com/gengwg/dsh-linux): an unofficial Linux desktop client for DeepSeek Harness.

## License

First-party code and documentation are available under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE), a source-available license. Third-party components retain their own licenses. Earlier versions released under MIT remain under MIT.
