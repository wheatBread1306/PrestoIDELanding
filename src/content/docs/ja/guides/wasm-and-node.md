---
title: C++ の WebAssembly と Node.js を一緒に開発する
description: Emscripten で C++ を WebAssembly にビルドし、Node.js から呼び、JavaScript と C++ を PrestoIDE の 1 つのウィンドウでデバッグします。
section: guides
order: 1
---

このガイドでは、ブラウザーでも Node.js でも動く C++ のコアを 1 つ作り、その C++ と、それを呼ぶ JavaScript を、PrestoIDE の 1 つのウィンドウでビルド、実行、デバッグする方法を説明します。

例は、迷路の生成と解法です。迷路は C++ が作り、Node.js がそれをコマンドラインのツールと小さな Web サーバーで使います。

## 必要なもの

- PrestoIDE
- [Emscripten SDK](https://emscripten.org/docs/getting_started/downloads.html)。環境変数 `EMSDK` にそのフォルダーを設定します。
- Node.js

## プロジェクトを作る

テンプレートの **WebAssembly/Emscripten** から新しいプロジェクトを作ります。Emscripten のツールチェーンファイルを使う `wasm-debug` と `wasm-release` のプリセットが入った `CMakePresets.json` が作られます。

```json
{
	"name": "wasm-base",
	"hidden": true,
	"generator": "Ninja",
	"binaryDir": "${sourceDir}/cmake-build-${presetName}",
	"toolchainFile": "$env{EMSDK}/upstream/emscripten/cmake/Modules/Platform/Emscripten.cmake"
}
```

プロジェクトに `CMakePresets.json` があると、PrestoIDE は自動の構成ではなく、そのプリセットでビルドします。ビルド構成の一覧では、Emscripten のものがプリセットとして出ます。

隣に `package.json` を置きます。同梱の Web プラグインが、`package.json` の各スクリプトをターゲットにするので、Node.js 側が CMake のターゲットと同じ一覧に並びます。

```json
{
	"name": "maze",
	"private": true,
	"scripts": {
		"cli": "node node/cli.mjs",
		"serve": "node node/server.mjs"
	}
}
```

## 1 つのコアから 2 つの出力を作る

ロジックは、Emscripten を知らない普通の C++（`maze.cpp`）に書きます。そこから実行ファイルを 2 つ作ります。

```cmake
cmake_minimum_required(VERSION 3.20)
project(maze LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 20)

# ブラウザー向け: main() を実行するページ
add_executable(maze src/main.cpp src/maze.cpp)
set_target_properties(maze PROPERTIES SUFFIX ".html")

# Node.js とブラウザー向け: 関数をエクスポートする ES モジュール
add_executable(maze_core src/bindings.cpp src/maze.cpp)
set_target_properties(maze_core PROPERTIES SUFFIX ".mjs")
target_link_options(maze_core PRIVATE
  "--bind"
  "-sMODULARIZE=1"
  "-sEXPORT_ES6=1"
  "-sENVIRONMENT=web,node"
)
```

- `maze` には `main()` があり、`maze.html` にビルドされます。PrestoIDE は、Emscripten の `.html` ターゲットを、組み込みの WebView2 ブラウザーで実行します。
- `maze_core` には `main()` がなく、`maze_core.mjs` と `maze_core.wasm` にビルドされます。`--bind` で embind が有効になり、`MODULARIZE` と `EXPORT_ES6` で、出力はファクトリー関数を持つ ES モジュールになります。`ENVIRONMENT=web,node` で、同じファイルがブラウザーでも Node.js でも読み込めます。

`bindings.cpp` に、JavaScript から呼べるものを書きます。

```cpp
#include "maze.hpp"
#include <emscripten/bind.h>

namespace {
emscripten::val generate_maze_js(int width, int height, std::uint32_t seed, bool color) {
    maze::MazeEngine engine(width, height, seed);
    emscripten::val result = emscripten::val::object();
    result.set("width", engine.width());
    result.set("height", engine.height());
    result.set("pathLength", engine.stats().path_length);
    result.set("ascii", engine.to_ascii(color));
    return result;
}
}

EMSCRIPTEN_BINDINGS(maze) {
    emscripten::function("generateMaze", &generate_maze_js);
}
```

## ビルドする

ビルド構成に `wasm-debug` を選び、`Ctrl+F9` でビルドします。Debug のプリセットは `-g` 付きでコンパイルするので、`maze_core.wasm` には DWARF のデバッグ情報が入ります。機械語を C++ の行に結び付ける対応表です。

## Node.js から呼ぶ

ビルドの出力は `cmake-build-wasm-debug/` に出ます。モジュールはそこから読み込みます。ファクトリー関数は Promise を返します。

```js
// node/wasm.mjs
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const file = path.resolve('cmake-build-wasm-debug', 'maze_core.mjs');

export async function loadMazeWasm() {
	const { default: createModule } = await import(pathToFileURL(file).href);
	return createModule();
}
```

```js
// node/cli.mjs
import { loadMazeWasm } from './wasm.mjs';

const wasm = await loadMazeWasm();
const maze = wasm.generateMaze(31, 15, 42, false);
console.log(maze.ascii);
console.log(`path=${maze.pathLength}`);
```

`node/server.mjs` は、同じモジュールを起動時に 1 度だけ読み込み、`/api/maze` へのリクエストごとに `generateMaze` を呼びます。

## 実行とデバッグ

ターゲットの一覧には、CMake のターゲット（`maze`、`maze_core`）と npm のスクリプト（`cli`、`serve`）が一緒に並びます。

- `Shift+F10` で、選んだターゲットを実行します。
- `Shift+F9` で、デバッグします。npm のスクリプトは、同梱の `js-debug` が Node.js のデバッガーの下で起動し、子プロセスにも付いていきます。

JavaScript のブレークポイントは、そのまま使えます。WebAssembly の中で動く C++ で止めるには、`js-debug` が DWARF の情報を読むために、もう 1 つパッケージが要ります。Web プラグインの `js-debug` フォルダー、つまり `PrestoIDE.exe` の隣の `plugins\web\js-debug` にインストールします。

```
cd plugins\web\js-debug
npm install @vscode/dwarf-debugging
```

PrestoIDE を再起動します。`maze.cpp` にブレークポイントを置き、`serve` ターゲットを `Shift+F9` で開始して、ブラウザーでページを開きます。ページが迷路を要求すると、デバッガーが C++ の行で止まります。

Debug ビルドを使ってください。Release ビルドではデバッグ情報が省かれ、C++ のブレークポイントで止まりません。
