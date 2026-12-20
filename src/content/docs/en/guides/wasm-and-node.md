---
title: C++ WebAssembly and Node.js together
description: Build C++ to WebAssembly with Emscripten, call it from Node.js, and debug the JavaScript and the C++ in one PrestoIDE window.
section: guides
order: 1
---

This guide builds one C++ core that runs both in a browser and in Node.js, and shows how to build, run and debug the C++ and the JavaScript that calls it from one PrestoIDE window.

The example is a maze generator and solver. The C++ makes the maze, and Node.js uses it in a command-line tool and in a small web server.

## What you need

- PrestoIDE.
- The [Emscripten SDK](https://emscripten.org/docs/getting_started/downloads.html), with the environment variable `EMSDK` pointing at it.
- Node.js.

## Create the project

Create a new project from the **WebAssembly/Emscripten** template. It writes a `CMakePresets.json` with a `wasm-debug` and a `wasm-release` preset that use the Emscripten toolchain file:

```json
{
	"name": "wasm-base",
	"hidden": true,
	"generator": "Ninja",
	"binaryDir": "${sourceDir}/cmake-build-${presetName}",
	"toolchainFile": "$env{EMSDK}/upstream/emscripten/cmake/Modules/Platform/Emscripten.cmake"
}
```

When a project has a `CMakePresets.json`, PrestoIDE builds with its presets instead of its automatic configurations. The build configuration list shows the Emscripten ones as presets.

Add a `package.json` next to it. The bundled web plugin turns each script in `package.json` into a target, so the Node.js side shows up in the same target list as the CMake targets:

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

## One core, two outputs

Put the logic in plain C++ that knows nothing about Emscripten (`maze.cpp`). Then make two executables from it:

```cmake
cmake_minimum_required(VERSION 3.20)
project(maze LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 20)

# For the browser: a page that runs main()
add_executable(maze src/main.cpp src/maze.cpp)
set_target_properties(maze PROPERTIES SUFFIX ".html")

# For Node.js and the browser: an ES module that exports functions
add_executable(maze_core src/bindings.cpp src/maze.cpp)
set_target_properties(maze_core PROPERTIES SUFFIX ".mjs")
target_link_options(maze_core PRIVATE
  "--bind"
  "-sMODULARIZE=1"
  "-sEXPORT_ES6=1"
  "-sENVIRONMENT=web,node"
)
```

- `maze` has a `main()` and builds to `maze.html`. PrestoIDE runs an Emscripten `.html` target in its embedded WebView2 browser.
- `maze_core` has no `main()`. It builds to `maze_core.mjs` and `maze_core.wasm`. `--bind` turns on embind, `MODULARIZE` and `EXPORT_ES6` make the output an ES module with a factory function, and `ENVIRONMENT=web,node` lets the same file load in a browser and in Node.js.

`bindings.cpp` says what JavaScript can call:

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

## Build

Choose the `wasm-debug` configuration, then build with `Ctrl+F9`. A Debug preset compiles with `-g`, so `maze_core.wasm` carries DWARF debug information: the map from the machine code back to your C++ lines.

## Call it from Node.js

The build output goes to `cmake-build-wasm-debug/`. Load the module from there. The factory function returns a promise:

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

`node/server.mjs` loads the same module once at startup and calls `generateMaze` for each request to `/api/maze`.

## Run and debug

The target list now has the CMake targets (`maze`, `maze_core`) and the npm scripts (`cli`, `serve`) together.

- `Shift+F10` runs the selected target.
- `Shift+F9` debugs it. For an npm script, the bundled `js-debug` starts it under the Node.js debugger, and follows child processes.

JavaScript breakpoints work as they are. To stop inside the C++ that runs in WebAssembly, `js-debug` needs one more package to read the DWARF information. Install it into the `js-debug` folder of the web plugin, which is `plugins\web\js-debug` next to `PrestoIDE.exe`:

```
cd plugins\web\js-debug
npm install @vscode/dwarf-debugging
```

Restart PrestoIDE. Now put a breakpoint in `maze.cpp`, start the `serve` target with `Shift+F9`, and open the page in a browser. When the page asks for a maze, the debugger stops in your C++ line.

Use a Debug build. A Release build drops the debug information, and breakpoints in C++ will not stop.
