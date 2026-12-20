---
title: Web (JavaScript / TypeScript)
description: The bundled Web plugin gives PrestoIDE a TypeScript language server, Node.js debugging, package.json scripts as targets, and highlighting for Astro, Vue and Svelte.
section: bundled
order: 1.5
---

The bundled Web plugin lets you write, build, run and debug JavaScript and TypeScript projects.

## Editing

- `tsgo` (the native TypeScript compiler) is the language server for `.js`, `.jsx`, `.ts` and `.tsx`: completion, hover, go to definition and diagnostics as you type.
- `.astro`, `.vue` and `.svelte` files get syntax highlighting only, with no language server.

## Targets

If the folder has a `package.json`, each script in it becomes a target, in the same list as the CMake targets. This is how a project that mixes C++ and Node.js shows both.

The package manager comes from the lock file in the folder: `pnpm-lock.yaml` for pnpm, `yarn.lock` for Yarn, `bun.lock` or `bun.lockb` for Bun, and npm otherwise.

PrestoIDE sorts the scripts by name:

| Script name starts with                                  | Kind  |
| -------------------------------------------------------- | ----- |
| `dev`, `start`, `serve`, `preview`, `watch`              | serve |
| `build`, `compile`, `check`, `typecheck`, `lint`, `test` | build |
| anything else                                            | run   |

A `:` suffix is allowed, so `build:prod` is a build. For a serve script, PrestoIDE picks up the address from a line such as `Local: http://localhost:5173/`.

Errors in the output of `tsc`, `astro check`, and the Vite and Astro builds become entries in the Problems panel, with the file, line and column.

## Debugging

`js-debug` (the debugger of Visual Studio Code) debugs Node.js. Start debugging on a script target, and it runs the script under the Node.js debugger and follows the child processes it starts. For a single `.js` or `.ts` file, it runs that file. Breakpoints, the call stack and variables show in the Debug panel. Debugging does not work with Bun scripts.

To stop inside C++ that runs as WebAssembly, see [C++ WebAssembly and Node.js together](/docs/guides/wasm-and-node/).

## Requirements

Editing needs nothing extra: the language server comes with PrestoIDE.

To run or debug the scripts in `package.json`, you need Node.js and the package manager the project uses (npm comes with Node.js). PrestoIDE finds Node.js even when `node` is not on `PATH`, for example the one that comes with the Emscripten SDK.
