---
title: プロトコル
description: PrestoIDE とプログラム型のプラグインの間の JSON-RPC のメッセージ。だれが何を送るか、プラグインから呼べるツール、行の色、プラグインの出力。
section: plugins
order: 7
---

[SDK](/ja/docs/plugins/native/) が、これを全部処理します。プロトコルを自分で書くとき、または各呼び出しの意味を知りたいときに、このページを読んでください。

## メッセージの流れ

メッセージは JSON-RPC 2.0 で、プラグインの標準入出力で、1 行に 1 メッセージ、区切りは `\n` です。MCP の stdio トランスポートと同じ形式です。

| 向き                        | 種類 | メッセージ                                                              |
| --------------------------- | ---- | ----------------------------------------------------------------------- |
| プラグインから PrestoIDE へ | 要求 | `initialize`。そのあと `tools/call` を何度でも。`id` は自分で決めます。 |
| プラグインから PrestoIDE へ | 通知 | `notifications/initialized`。`initialize` に答えが来たあと、1 回だけ。  |
| PrestoIDE からプラグインへ  | 応答 | 要求ごとに 1 つ。同じ `id` が付きます。                                 |
| PrestoIDE からプラグインへ  | 通知 | `presto/command`、`presto/buildFinished`、`presto/shutdown`。           |

プラグインは、起動したら、`protocolVersion`、`capabilities`、`clientInfo` を付けて `initialize` を送り、そのあと `notifications/initialized` を送ります。

## PrestoIDE からの通知

- `presto/command` `{ "id": "<コマンド ID>" }`: ユーザーがプラグインのコマンドを実行した。
- `presto/buildFinished` `{ "ok": bool }`: ビルドが終わった。成功なら `ok` は true、失敗なら false です。ユーザーがビルドを中止したときは、この通知は来ません。
- `presto/shutdown` `{}`: PrestoIDE がプラグインに終了を求める。2 秒たっても動いていると、PrestoIDE が強制終了します。

標準入力が閉じたら、PrestoIDE はもういません。終了してください。

## プラグインから呼べるツール（`tools/call`）

ツールは、`tools/call` に `{ "name": "<ツール>", "arguments": { ... } }` を付けて呼びます。答えには `result` が付きます。その `content` は配列で、`content[0].text` にツールの出力が入ります（多くは JSON の文字列）。`result.isError` が true なら、呼び出しは失敗です。要求自体が失敗したときは、`result` の代わりに `error` が付きます。

次の IDE ツールは、MCP と同じです。

- `getWorkspaceFolders`、`getOpenEditors`、`getCurrentSelection`、`getLatestSelection`、`openFile`、`getDiagnostics`、`checkDocumentDirty`、`saveDocument`、`openDiff`、`close_tab`、`closeAllDiffTabs`

次のツールは、プラグイン専用です。

- `presto_attachWindow { "hwnd": <HWND を 10 進数で>, "title"?: "<タブの名前>" }`: エディタのタブの中にウィンドウを表示します。ウィンドウは、自分のプロセスのトップレベルウィンドウである必要があります。
- `presto_detachWindow {}`: 取り付けたウィンドウを外し、そのタブを閉じます。
- `presto_notify { "text": "<メッセージ>", "level"?: "info"|"warning"|"error" }`: エディタ上部のバーにメッセージを表示します。
- `presto_buildTargets {}`: 現在のプロジェクトのビルド構成、ターゲット、各ビルドが作るファイルのパスを返します。
- `presto_setDecorations { "file": "<パス>", "lines": [{ "line": <1 始まり>, "color": "#RRGGBB" }, ...] }`: ファイルの行の背景に色を付けます。たとえばプロファイラーで遅かった行です。そのファイルにこのプラグインが前に付けた色は置き換えられ、`lines` が空なら消えます。色はユーザーが編集してもテキストに付いてきて、エディタの右端の帯にも出ます。[行の色](#行の色)を参照してください。
- `presto_clearDecorations { "file"?: "<パス>" }`: このプラグインが付けた行の色を消します。`file` を指定するとそのファイルだけ、省略するとすべてのファイルです。

`openFile` は、`"line": <1 始まり>` も受け取り、キャレットをその行に置きます。`startText` を指定したときは無視されます。

## 行の色

`presto_setDecorations` は、プロファイラーの結果やカバレッジなど、行に印を付けるものに使えます。デバッグとは関係ありません。

- `file` は絶対パス、またはプロジェクトフォルダーからのパスです。開いていなくてもよく、そのファイルを開いたときに色が出ます。
- ファイルの末尾より先の行は無視されます。
- 1 つのファイルに同時に出る色は、最大 10 色です。それより多く送ると近い色がまとめられるので、10 段階ほどのグラデーションで足ります。
- 複数のプラグインが同じ行に色を付けたときは、最後に色を設定したものが優先されます。プラグインが止まると、そのプラグインの色は消えます。
- SDK では: `plugin.setDecorations("src/main.cpp", {{12, 0xC04040}, {13, 0x803030}});` と `plugin.clearDecorations();`。

## プラグインの出力

PrestoIDE は、各プラグインが `stderr` に書いた直近の 200 行を保持します。**≡ → プラグイン → プラグインの出力を表示** で見られます。標準出力にほかのものを書くとプロトコルが壊れるので、ログは `stderr` に書いてください。
