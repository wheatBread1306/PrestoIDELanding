---
title: Protocol
description: The JSON-RPC messages between PrestoIDE and a program plugin: who sends what, the tools a plugin can call, line colors, and plugin output.
section: plugins
order: 7
---

The [SDK](/docs/plugins/native/) handles all of this for you. Read this page if you write the protocol yourself, or want to know what each call does.

## How messages flow

Messages are JSON-RPC 2.0, one message per line, separated by `\n`, over the plugin's stdin and stdout. This is the same format as MCP's stdio transport.

| Direction           | Kind         | Messages                                                                    |
| ------------------- | ------------ | --------------------------------------------------------------------------- |
| Plugin to PrestoIDE | Request      | `initialize`, then `tools/call` as often as you like. You choose each `id`. |
| Plugin to PrestoIDE | Notification | `notifications/initialized`, once, after `initialize` is answered.          |
| PrestoIDE to plugin | Response     | One for each request, with the same `id`.                                   |
| PrestoIDE to plugin | Notification | `presto/command`, `presto/buildFinished`, `presto/shutdown`.                |

When the plugin starts, it sends `initialize` with `protocolVersion`, `capabilities` and `clientInfo`, and then `notifications/initialized`.

## Notifications from PrestoIDE

- `presto/command` `{ "id": "<command id>" }`: The user ran one of your commands.
- `presto/buildFinished` `{ "ok": bool }`: A build finished. `ok` is true if it succeeded and false if it failed. You do not get this notification when the user cancels a build.
- `presto/shutdown` `{}`: PrestoIDE asks the plugin to exit. If it is still running after 2 seconds, PrestoIDE kills it.

When stdin closes, PrestoIDE has gone. Exit.

## Tools a plugin can call (`tools/call`)

Call a tool with `tools/call` and `{ "name": "<tool>", "arguments": { ... } }`. The answer has a `result`. Its `content` is an array, and `content[0].text` holds the tool's output, usually as JSON text. If `result.isError` is true, the call failed. A failed request has an `error` instead.

These IDE tools are the same as in MCP:

- `getWorkspaceFolders`, `getOpenEditors`, `getCurrentSelection`, `getLatestSelection`, `openFile`, `getDiagnostics`, `checkDocumentDirty`, `saveDocument`, `openDiff`, `close_tab`, `closeAllDiffTabs`

These tools are only for plugins:

- `presto_attachWindow { "hwnd": <HWND as a decimal number>, "title"?: "<tab name>" }`: Shows a window inside an editor tab. The window must be a top-level window of your own process.
- `presto_detachWindow {}`: Removes the window you attached and closes its tab.
- `presto_notify { "text": "<message>", "level"?: "info"|"warning"|"error" }`: Shows a message in the bar at the top of the editor.
- `presto_buildTargets {}`: Returns the current project's build configurations, targets, and the paths of the files each build makes.
- `presto_setDecorations { "file": "<path>", "lines": [{ "line": <1-based>, "color": "#RRGGBB" }, ...] }`: Colors the background of lines in a file, for example the slowest lines from a profiler. It replaces what your plugin set on that file before, and an empty `lines` removes it. The colors follow the text when the user edits, and show on the strip at the right edge of the editor. See [Line colors](#line-colors).
- `presto_clearDecorations { "file"?: "<path>" }`: Removes the line colors your plugin set, on one file or (without `file`) on all files.

`openFile` also takes `"line": <1-based>` to put the caret on a line. It is ignored when `startText` is given.

## Line colors

`presto_setDecorations` is for anything that marks lines: profiler results, coverage, and so on. It is not tied to debugging.

- `file` is an absolute path or a path from the project folder. It does not have to be open: the colors show when the file is opened.
- Lines past the end of the file are ignored.
- One file shows at most 10 different colors at a time. If you send more, close colors are merged into one, so a gradient of about 10 steps is enough.
- If several plugins color the same line, the one that set its colors last wins. When your plugin stops, its colors are removed.
- With the SDK: `plugin.setDecorations("src/main.cpp", {{12, 0xC04040}, {13, 0x803030}});` and `plugin.clearDecorations();`.

## Plugin output

PrestoIDE keeps the last 200 lines that each plugin writes to `stderr`. To see them, choose **≡ → Plugins → Show Plugin Output**. Anything else you write to stdout breaks the protocol, so log to `stderr`.
