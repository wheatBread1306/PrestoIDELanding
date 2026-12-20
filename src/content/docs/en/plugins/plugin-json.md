---
title: plugin.json reference
description: Every field of plugin.json, the rules for names, the placeholders you can use in commands, and how PrestoIDE reports mistakes.
section: plugins
order: 2
---

`plugin.json` is the only file PrestoIDE reads when it starts. It does not start any program until the plugin is needed.

```json
{
	"name": "hello",
	"title": "Hello plugin",
	"exe": "bin/plugin-hello.exe",
	"args": [],
	"commands": [
		{ "id": "show", "title": "Show Hello" },
		{ "id": "refresh", "title": "Refresh Hello" }
	]
}
```

## Fields

| Field             | Required                   | What it is                                                                                                                                   |
| ----------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`            | yes                        | The plugin's ID. Up to 64 characters: letters, digits, `_` and `-`, starting with a letter or a digit.                                       |
| `title`           | yes                        | The name shown in menus and on tabs.                                                                                                         |
| `exe`             | if `commands` is not empty | The program to start. A path relative to the folder with `plugin.json`, or absolute. It must exist.                                          |
| `args`            | no                         | Command-line arguments for `exe`, as an array of strings.                                                                                    |
| `commands`        | no                         | The commands under **≡ → Plugins**. Each is `{ "id": "...", "title": "..." }`. The `id` follows the same rules as `name` and must be unique. |
| `languages`       | no                         | File types to highlight. See [Declarative plugins](/docs/plugins/declarative/#languages).                                                    |
| `languageServers` | no                         | Language servers. See [Declarative plugins](/docs/plugins/declarative/#language-servers).                                                    |
| `debuggers`       | no                         | Debuggers. See [Declarative plugins](/docs/plugins/declarative/#debuggers).                                                                  |
| `targets`         | no                         | Items for the target list. See [Targets](/docs/plugins/targets/).                                                                            |

A command's ID becomes `plugin.<name>.<id>`, and the menu shows it as `<title>: <command title>`.

A plugin with no `commands` has no program of its own, and needs no `exe`. That is a declarative plugin.

## Placeholders

In the `command` arrays of `languageServers`, `debuggers` and `targets`, and in `launch` and `debug`, these words are replaced:

| Placeholder | Replaced with                                              |
| ----------- | ---------------------------------------------------------- |
| `{plugin}`  | The folder that holds `plugin.json`.                       |
| `{folder}`  | The folder the user has open.                              |
| `{file}`    | The file being run or debugged.                            |
| `{port}`    | A free TCP port, for a debugger with `"transport": "tcp"`. |

## When a plugin starts

PrestoIDE starts `exe` the first time the user runs one of the plugin's commands. When it starts the plugin, it:

- sets the working directory to the plugin's folder.
- sets the environment variables `PRESTOIDE_PLUGIN_DIR` and `PRESTOIDE_PROJECT_ROOT`.

## Mistakes

If `plugin.json` has a mistake, PrestoIDE does not load that plugin. It shows the reason and how to fix it. After you fix the file, choose **≡ → Plugins → Reload Plugins**.
