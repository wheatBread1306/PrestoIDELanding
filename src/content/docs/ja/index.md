---
title: PrestoIDE ドキュメント
description: PrestoIDE のプラグインの作り方、同梱プラグインの説明、C++・WebAssembly・Node.js を組み合わせて開発するためのガイド。
---

PrestoIDE は、Windows 向けの小さくて速い IDE です。ここでは、エディタ本体の説明ではなく、拡張のしかたと、複数の言語を混ぜたプロジェクトでの使い方を説明します。

## プラグインを作る

プラグインを使うと、PrestoIDE 本体を変えずに機能を足せます。

- [プラグインの作り方](/ja/docs/plugins/): 2 種類のプラグインと、置き場所。
- [plugin.json のリファレンス](/ja/docs/plugins/plugin-json/): すべてのフィールドと、プレースホルダー。
- [宣言型のプラグイン](/ja/docs/plugins/declarative/): `plugin.json` だけで、ファイルの種類、言語サーバー、デバッガーを足します。
- [ターゲット](/ja/docs/plugins/targets/): ターゲットの一覧に、ビルド、実行、サーバーの項目を足します。
- [ネイティブのプラグイン](/ja/docs/plugins/native/): SDK を使う Win32 のプログラム。
- [WebView2 のプラグイン](/ja/docs/plugins/webview2/): インターフェースを HTML、CSS、JavaScript で作る。
- [プロトコル](/ja/docs/plugins/protocol/): メッセージ、プラグインから呼べるツール、行の色。

## 同梱プラグイン

- [Python](/ja/docs/plugins/bundled/python/)
- [Web (JavaScript / TypeScript)](/ja/docs/plugins/bundled/web/)
- [C#](/ja/docs/plugins/bundled/csharp/)
- [GLSL と WGSL](/ja/docs/plugins/bundled/shaders/)（シェーダーのプレビューを含む）
- [VTune](/ja/docs/plugins/bundled/vtune/)
- [DSP スコープ](/ja/docs/plugins/bundled/dsp-scope/)

## ガイド

- [C++ の WebAssembly と Node.js を一緒に開発する](/ja/docs/guides/wasm-and-node/): C++ を Wasm にビルドし、Node.js から呼び、両方をまたいでデバッグします。
