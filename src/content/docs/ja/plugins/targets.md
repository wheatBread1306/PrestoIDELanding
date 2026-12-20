---
title: ターゲット
description: presto/listTargets の要求に答えて、PrestoIDE のターゲットの一覧に、ビルド、実行、サーバーの項目を足します。
section: plugins
order: 4
---

ターゲットは、PrestoIDE のターゲットの一覧にある項目で、CMake のターゲットの隣に並びます。ビルド、テストの実行、開発サーバーなどです。プラグインは、要求に答えることで、それを足します。

```json
"targets": {
  "when": ["package.json"],
  "command": ["{plugin}/bin/node-launch.exe", "{plugin}/targets.mjs"]
}
```

- `when`: ファイル名。フォルダーにそのどれかがあると、PrestoIDE がターゲットを尋ね、そのどれかが変わると、もう一度尋ねます。ファイル名には、`*.sln` のように `*` が使えます。
- `command`: 尋ねるプログラム。プレースホルダーが使えます。

## 要求

PrestoIDE はプログラムを起動し、標準入力に要求を 1 つ書いて、答えを最長 10 秒待ちます。答えたら、プログラムは終了してください。

ターゲットは、[プラグインのプロトコル](/ja/docs/plugins/protocol/)とは違う枠で話します。各メッセージは、ヘッダーと本体で、Language Server Protocol と同じです。

```
Content-Length: 87\r\n
\r\n
{"jsonrpc":"2.0","id":1,"method":"presto/listTargets","params":{"folder":"C:/project"}}
```

同じ枠で、メッセージを 1 つ返します。`result` はターゲットの配列です。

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

## ターゲット 1 つ

| フィールド | 内容                                                                                                                        |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| `name`     | 必須。一覧に出る名前。                                                                                                      |
| `command`  | 必須。プログラムと引数（配列）。プレースホルダーが使えます。                                                                |
| `kind`     | `"build"`、`"run"`、`"serve"` のどれか。一覧には、ビルド、実行、開発サーバーと出ます。既定は `"run"` です。                 |
| `cwd`      | 作業フォルダー。既定は開いているフォルダー。相対パスは、開いているフォルダーからです。                                      |
| `problems` | 出力の行を問題パネルの項目にするパターン。下を参照。                                                                        |
| `url`      | サーバー用。アドレスを取る、グループが 1 つの正規表現。行が一致すると、PrestoIDE がブラウザーで開くリンクを出力に出します。 |
| `debug`    | `debuggers` のデバッガー用の launch オブジェクト。ユーザーがこのターゲットをデバッグするときに使われます。                  |

## 問題のパターン

ターゲットが出力する各行を、各パターンと照合します。パターンはオブジェクトです。

| フィールド            | 内容                                                                                                |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| `regex`               | JavaScript の正規表現。                                                                             |
| `file`、`line`、`col` | ファイル、行、列が入るグループの番号。                                                              |
| `severity`            | `error` か `warning` が入るグループの番号。                                                         |
| `message`             | メッセージが入るグループの番号。                                                                    |
| `messageBefore`       | 省略可。メッセージを先に出力するツール用に、一致した行の何行前（0 から 20）からメッセージを取るか。 |
| `messageSkip`         | 省略可。さかのぼるときに飛ばす行の正規表現。                                                        |

ファイルの相対パスは、ターゲットのフォルダーからです。
