---
title: Targets
description: Add build, run and serve items to PrestoIDE's target list by answering a presto/listTargets request.
section: plugins
order: 4
---

Targets are the items in PrestoIDE's target list, next to the CMake targets: a build, a test run, a dev server. A plugin adds them by answering a request.

```json
"targets": {
  "when": ["package.json"],
  "command": ["{plugin}/bin/node-launch.exe", "{plugin}/targets.mjs"]
}
```

- `when`: file names. PrestoIDE asks for targets when the folder has one of them, and asks again when one of them changes. `*` works in a file name, as in `*.sln`.
- `command`: a program to ask. Placeholders work.

## The request

PrestoIDE starts the program, writes one request to stdin, and waits up to 10 seconds for the answer. Then the program should exit.

Targets use a different framing from the [plugin protocol](/docs/plugins/protocol/). Each message is a header and a body, the same as in the Language Server Protocol:

```
Content-Length: 87\r\n
\r\n
{"jsonrpc":"2.0","id":1,"method":"presto/listTargets","params":{"folder":"C:/project"}}
```

Reply with one message in the same framing. `result` is an array of targets:

```js
import { readFileSync } from 'node:fs';

const input = readFileSync(0, 'utf8');
const request = JSON.parse(input.slice(input.indexOf('\r\n\r\n') + 4));

const targets = [
	{
		name: 'hello',
		kind: 'run',
		command: ['node', '-e', 'console.log("hello")'],
		cwd: request.params.folder
	}
];

const reply = JSON.stringify({ jsonrpc: '2.0', id: request.id, result: targets });
process.stdout.write(`Content-Length: ${Buffer.byteLength(reply)}\r\n\r\n${reply}`);
```

## A target

| Field      | What it is                                                                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`     | Required. The name in the list.                                                                                                                      |
| `command`  | Required. The program and its arguments, as an array. Placeholders work.                                                                             |
| `kind`     | `"build"`, `"run"` or `"serve"`. The list shows them as build, run and development server. The default is `"run"`.                                   |
| `cwd`      | The working directory. The default is the opened folder. A relative path starts from the opened folder.                                              |
| `problems` | Patterns that turn lines of the output into entries in the Problems panel. See below.                                                                |
| `url`      | For a server: a regular expression with one group that captures the address. When a line matches, PrestoIDE prints a link to open it in the browser. |
| `debug`    | A launch object for a debugger from `debuggers`. It is used when the user debugs this target.                                                        |

## Problem patterns

Each line the target prints is tested against each pattern. A pattern is an object:

| Field                 | What it is                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `regex`               | A JavaScript regular expression.                                                                                    |
| `file`, `line`, `col` | The numbers of the groups that hold the file, the line and the column.                                              |
| `severity`            | The number of the group that holds `error` or `warning`.                                                            |
| `message`             | The number of the group that holds the message.                                                                     |
| `messageBefore`       | Optional. Take the message from this many lines before the match (0 to 20), for tools that print the message first. |
| `messageSkip`         | Optional. A regular expression for lines to skip while looking back.                                                |

Relative file paths start from the target's folder.
