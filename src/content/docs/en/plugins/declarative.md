---
title: Declarative plugins
description: Add a file type, a language server and a debugger to PrestoIDE with plugin.json alone.
section: plugins
order: 3
---

A declarative plugin names programs that already exist. PrestoIDE starts them and talks to them with the Language Server Protocol (LSP) and the Debug Adapter Protocol (DAP), which are published specifications. You write no code.

The bundled Web plugin is a good example:

```json
{
	"name": "web",
	"title": "Web (JavaScript / TypeScript)",
	"languages": [{ "id": "svelte", "extensions": [".svelte"], "lexer": "html" }],
	"languageServers": [
		{
			"languages": ["typescript", "javascript"],
			"command": ["{plugin}/tsgo/lib/tsc.exe", "--lsp", "--stdio"]
		}
	],
	"debuggers": [
		{
			"type": "pwa-node",
			"languages": ["javascript", "typescript"],
			"transport": "tcp",
			"command": [
				"{plugin}/bin/node-launch.exe",
				"{plugin}/js-debug/src/dapDebugServer.js",
				"{port}",
				"127.0.0.1"
			],
			"launch": {
				"type": "pwa-node",
				"request": "launch",
				"name": "{file}",
				"program": "{file}",
				"cwd": "{folder}"
			}
		}
	]
}
```

## Languages

`languages` makes PrestoIDE recognize a file type and color it.

| Field        | What it is                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------- |
| `id`         | The language ID, also sent to language servers. Lowercase letters, digits and `-`.                        |
| `extensions` | The file extensions, each starting with `.`, such as `[".svelte"]`.                                       |
| `lexer`      | How to color it. One of `cpp`, `cmake`, `json`, `markdown`, `python`, `asm`, `html`, `css`, `props`.      |
| `keywords`   | Optional. Word lists (an array of strings) for the lexer, such as the keywords and types of the language. |
| `properties` | Optional. Extra lexer settings, as an object from names to strings.                                       |

Your declaration is laid over PrestoIDE's own table. It does not replace the C and C++ extensions.

## Language servers

`languageServers` starts a language server for the languages you list, and PrestoIDE talks to it with LSP over the server's stdin and stdout.

| Field                   | What it is                                                     |
| ----------------------- | -------------------------------------------------------------- |
| `languages`             | The language IDs the server handles.                           |
| `command`               | The program and its arguments, as an array. Placeholders work. |
| `initializationOptions` | Optional. Sent to the server as is when it starts.             |

## Debuggers

`debuggers` adds a debug adapter, which PrestoIDE talks to with DAP, over stdin and stdout or over TCP.

| Field       | What it is                                                                                                                                               |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`      | The adapter's type name, such as `pwa-node`.                                                                                                             |
| `languages` | The language IDs it can debug.                                                                                                                           |
| `transport` | `"stdio"` (the default) or `"tcp"`. With `"tcp"`, PrestoIDE connects to the port in `{port}`, so put `{port}` in `command` for the adapter to listen on. |
| `command`   | The program and its arguments, as an array.                                                                                                              |
| `launch`    | The arguments of the launch request, as an object. Placeholders in it are replaced. `{file}` is the file being debugged.                                 |

A [target](/docs/plugins/targets/) can carry its own launch object in `debug`, for debugging that target.
