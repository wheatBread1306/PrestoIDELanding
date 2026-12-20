---
title: 宣言型のプラグイン
description: plugin.json だけで、ファイルの種類、言語サーバー、デバッガーを PrestoIDE に足します。
section: plugins
order: 3
---

宣言型のプラグインは、すでにあるプログラムの名前を挙げるだけです。PrestoIDE がそれを起動し、公開されている仕様の Language Server Protocol（LSP）と Debug Adapter Protocol（DAP）で話しかけます。コードは書きません。

同梱の Web プラグインが、よい例です。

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

## 言語

`languages` で、PrestoIDE がファイルの種類を認識し、色を付けます。

| フィールド   | 内容                                                                                                 |
| ------------ | ---------------------------------------------------------------------------------------------------- |
| `id`         | 言語 ID。言語サーバーにも送られます。英小文字、数字、`-`。                                           |
| `extensions` | 拡張子。`[".svelte"]` のように、`.` で始めます。                                                     |
| `lexer`      | 色付けの方式。`cpp`、`cmake`、`json`、`markdown`、`python`、`asm`、`html`、`css`、`props` のどれか。 |
| `keywords`   | 省略可。字句解析に渡す単語リスト（文字列の配列）。その言語のキーワードや型など。                     |
| `properties` | 省略可。字句解析の追加設定。名前から文字列へのオブジェクト。                                         |

宣言は、PrestoIDE 本体の表の上に重ねられます。C と C++ の拡張子は上書きしません。

## 言語サーバー

`languageServers` は、挙げた言語のための言語サーバーを起動し、PrestoIDE がサーバーの標準入出力で LSP を話します。

| フィールド              | 内容                                                   |
| ----------------------- | ------------------------------------------------------ |
| `languages`             | サーバーが扱う言語 ID。                                |
| `command`               | プログラムと引数（配列）。プレースホルダーが使えます。 |
| `initializationOptions` | 省略可。サーバーの起動時に、そのまま送られます。       |

## デバッガー

`debuggers` は、デバッグアダプターを足し、PrestoIDE が DAP で、標準入出力か TCP を使って話します。

| フィールド  | 内容                                                                                                                                                              |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`      | アダプターの種類の名前。`pwa-node` など。                                                                                                                         |
| `languages` | デバッグできる言語 ID。                                                                                                                                           |
| `transport` | `"stdio"`（既定）か `"tcp"`。`"tcp"` のときは、PrestoIDE が `{port}` のポートに接続するので、アダプターがそこで待ち受けるよう、`command` に `{port}` を入れます。 |
| `command`   | プログラムと引数（配列）。                                                                                                                                        |
| `launch`    | launch リクエストの引数（オブジェクト）。中のプレースホルダーは置き換えられます。`{file}` はデバッグするファイルです。                                            |

[ターゲット](/ja/docs/plugins/targets/)は、`debug` に自分用の launch オブジェクトを持てます。そのターゲットをデバッグするときに使われます。
