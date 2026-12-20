---
title: Web (JavaScript / TypeScript)
description: 同梱の Web プラグインは、TypeScript の言語サーバー、Node.js のデバッグ、package.json のスクリプトのターゲット化、Astro・Vue・Svelte の色付けを PrestoIDE に加えます。
section: bundled
order: 1.5
---

同梱の Web プラグインで、JavaScript と TypeScript のプロジェクトを、書く、ビルドする、実行する、デバッグすることができます。

## 編集

- 言語サーバーは `tsgo`（ネイティブ版の TypeScript コンパイラー）です。`.js`、`.jsx`、`.ts`、`.tsx` で、入力に合わせて補完、ホバー、定義へ移動、診断が使えます。
- `.astro`、`.vue`、`.svelte` は、構文の色付けだけで、言語サーバーはありません。

## ターゲット

フォルダーに `package.json` があると、その各スクリプトが、CMake のターゲットと同じ一覧にターゲットとして並びます。C++ と Node.js が混ざったプロジェクトで、両方が出るのはこのためです。

パッケージマネージャーは、フォルダーのロックファイルで決まります。`pnpm-lock.yaml` なら pnpm、`yarn.lock` なら Yarn、`bun.lock` か `bun.lockb` なら Bun、どれもなければ npm です。

スクリプトは、名前で次の種類に分けられます。

| スクリプト名の始まり                                     | 種類  |
| -------------------------------------------------------- | ----- |
| `dev`、`start`、`serve`、`preview`、`watch`              | serve |
| `build`、`compile`、`check`、`typecheck`、`lint`、`test` | build |
| それ以外                                                 | run   |

`build:prod` のように `:` を付けてもかまいません（これは build です）。serve のスクリプトでは、`Local: http://localhost:5173/` のような行から、PrestoIDE がアドレスを取ります。

`tsc`、`astro check`、Vite と Astro のビルドの出力にあるエラーは、ファイル、行、列つきで、問題パネルの項目になります。

## デバッグ

デバッガーは `js-debug`（Visual Studio Code のデバッガー）で、Node.js をデバッグします。スクリプトのターゲットでデバッグを開始すると、Node.js のデバッガーの下でそれを実行し、起動した子プロセスにも付いていきます。`.js` や `.ts` のファイル 1 つのときは、そのファイルを実行します。ブレークポイント、コールスタック、変数はデバッグパネルに出ます。Bun のスクリプトではデバッグできません。

WebAssembly として動く C++ の中で止めたいときは、[C++ の WebAssembly と Node.js を一緒に開発する](/ja/docs/guides/wasm-and-node/)を参照してください。

## 必要なもの

編集には何も要りません。言語サーバーは PrestoIDE に付いています。

`package.json` のスクリプトを実行、デバッグするには、Node.js と、プロジェクトが使うパッケージマネージャーが必要です（npm は Node.js に付いています）。`node` が `PATH` になくても、たとえば Emscripten SDK に付いてくる Node.js でも、PrestoIDE が見つけて動かします。
