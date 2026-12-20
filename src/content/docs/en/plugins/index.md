---
title: Writing a plugin
description: The two kinds of PrestoIDE plugin, declarative and program, where a plugin lives, and which one to use for what you want to build.
section: plugins
order: 1
---

A plugin adds features to PrestoIDE without changing PrestoIDE itself. There are two kinds, and one `plugin.json` can use both.

## Declarative plugins

A declarative plugin is only a `plugin.json`. It tells PrestoIDE about programs that already exist:

- a file type to highlight (`languages`)
- a language server for completion and diagnostics (`languageServers`)
- a debugger (`debuggers`)
- build, run and test items for the target list (`targets`)

The bundled GLSL and WGSL plugins are only a `plugin.json`. See [Declarative plugins](/docs/plugins/declarative/) and [Targets](/docs/plugins/targets/).

## Program plugins

A program plugin has an `exe` and `commands`. PrestoIDE starts the program when the user runs one of its commands, and the two talk over stdin and stdout with JSON-RPC. The program can:

- add commands to the **≡ → Plugins** menu.
- show its own window in an editor tab, such as a viewer, a tool panel, or a graph.
- read what the user is doing: the open files, the current selection, and diagnostics.
- act on the editor: open files, show diffs, save documents, close tabs, and color lines.
- react to builds, and find the files each build makes.
- show messages in the notification bar.

You build the window's interface either by drawing it yourself with Win32, or with HTML, CSS and JavaScript in WebView2. See [Native plugins](/docs/plugins/native/) and [WebView2 plugins](/docs/plugins/webview2/). The messages are in [Protocol](/docs/plugins/protocol/).

## Which one to use

| You want to                                      | Use               |
| ------------------------------------------------ | ----------------- |
| Highlight a new file type                        | `languages`       |
| Get completion and errors from a language server | `languageServers` |
| Debug a language                                 | `debuggers`       |
| Add build, run or test items to the target list  | `targets`         |
| Add a menu command, or draw your own window      | A program plugin  |
| Read or change the editor, or color lines        | A program plugin  |

## Where to put a plugin

Make a folder for each plugin, and put a `plugin.json` file in it:

```
%LOCALAPPDATA%\wheatBread1306\PrestoIDE\plugins\<folder name>\plugin.json
```

To open this location, choose **≡ → Plugins → Open Plugins Folder**. After you change a `plugin.json`, choose **≡ → Plugins → Reload Plugins**. If the file is wrong, PrestoIDE shows what is wrong and how to fix it.

PrestoIDE also reads the `plugins\` folder next to `PrestoIDE.exe`. That folder holds the plugins that ship with PrestoIDE. If both places have a plugin with the same `name`, PrestoIDE uses yours (the one in the location above).

## The plugin list

Click **Plugins** in the icon bar on the far left to open the plugin list in the left panel. **≡ → Plugins → Show Plugins** opens it too.

For each plugin in the list, you can run it, stop it, see its output, and open its folder.

## Start from a template

Choose **≡ → Plugins → New Plugin…**. PrestoIDE creates a native program plugin with `CMakeLists.txt`, `main.cpp`, `plugin.json`, and `sdk/presto_plugin.h`, and opens it in a new window. A fuller sample is in `samples/plugin-hello/`.
