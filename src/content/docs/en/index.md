---
title: PrestoIDE documentation
description: How to write PrestoIDE plugins, what the bundled plugins do, and guides for working with C++, WebAssembly and Node.js together.
---

PrestoIDE is a small, fast IDE for Windows. These pages cover what the editor itself does not: extending it, and using it for projects that mix languages.

## Writing plugins

Plugins add features to PrestoIDE without changing PrestoIDE itself.

- [Writing a plugin](/docs/plugins/): the two kinds of plugin, and where a plugin lives.
- [plugin.json reference](/docs/plugins/plugin-json/): every field, and the placeholders.
- [Declarative plugins](/docs/plugins/declarative/): add a file type, a language server and a debugger with `plugin.json` alone.
- [Targets](/docs/plugins/targets/): add build, run and serve items to the target list.
- [Native plugins](/docs/plugins/native/): a Win32 program with the SDK.
- [WebView2 plugins](/docs/plugins/webview2/): build the interface with HTML, CSS and JavaScript.
- [Protocol](/docs/plugins/protocol/): the messages, the tools a plugin can call, and line colors.

## Bundled plugins

- [Python](/docs/plugins/bundled/python/)
- [Web (JavaScript / TypeScript)](/docs/plugins/bundled/web/)
- [C#](/docs/plugins/bundled/csharp/)
- [GLSL and WGSL](/docs/plugins/bundled/shaders/), including the shader preview
- [VTune](/docs/plugins/bundled/vtune/)
- [DSP Scope](/docs/plugins/bundled/dsp-scope/)

## Guides

- [C++ WebAssembly and Node.js together](/docs/guides/wasm-and-node/): build C++ to Wasm, call it from Node.js, and debug across both.
