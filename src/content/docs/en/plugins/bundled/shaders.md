---
title: GLSL and WGSL
description: Highlighting, compile errors and the live shader preview for GLSL (WebGL2) and WGSL (WebGPU) in PrestoIDE.
section: bundled
order: 3
---

The bundled GLSL and WGSL plugins let you write shaders, see their compile errors as you type, and run fragment shaders in a live preview.

## Editing

### GLSL

The plugin covers `.vert`, `.frag`, `.geom`, `.comp`, `.tesc`, `.tese` and `.glsl` files:

- Syntax highlighting, including types, qualifiers, and built-in functions and variables.
- No language server: GLSL gets highlighting, compile errors and the preview, but no completion, hover or go to definition.
- Compile errors from `glslang`: PrestoIDE checks the open shader with `glslang` a moment after you open, edit or save it, and shows the errors as squiggles and in the Problems panel in the same way as a language server's. The stage comes from the extension. For a `.glsl` file it comes from a `.frag.glsl`-style name or `#pragma shader_stage(fragment)`, and defaults to fragment. A `.glsl` file with no `main` is treated as an include and is not checked.

### WGSL

The plugin covers `.wgsl` files:

- Syntax highlighting, including keywords, types such as `vec2f` and `mat4x4`, attributes such as `@vertex`, `@fragment`, `@compute`, `@builtin`, `@location`, `@group`, `@binding` and `@workgroup_size`, address spaces and built-in functions.
- `wgsl-analyzer` as the language server (completion, hover, go to definition, formatting). It also reports errors, and these include the checks of `naga`, the WGSL compiler of wgpu. They show as squiggles and in the Problems panel as you type. There is no separate `naga` program to run.

## Shader preview

The preview works for both GLSL and WGSL. It opens a read-only tab that runs the shader in WebGL2 (GLSL) or WebGPU (WGSL). It follows the open document while you type, or the file on disk when it is not open. If your shader stops compiling, the last working picture stays and the compile errors are listed with your own line numbers.

Choose **≡ → View → Preview Shader** on a fragment shader: a `.frag` or `.glsl` file, or a `.wgsl` file with an `@fragment` function.

### GLSL

Two forms are supported:

- `void main()`: you write the whole shader. Without a `#version` line PrestoIDE adds `#version 300 es` and default precision. Declare the uniforms you use yourself, for example `uniform vec3 iResolution;`.
- `void mainImage(out vec4 fragColor, in vec2 fragCoord)` (Shadertoy style, used when there is no `void main`): PrestoIDE declares the uniforms and the output and calls `mainImage` for you.

Uniforms (any you declare are filled in): `iResolution` (pixels), `iTime` (seconds), `iTimeDelta`, `iFrame`, `iMouse` (Shadertoy rules; the origin is the bottom left), plus `u_resolution`, `u_time` and `u_mouse`.

The preview is WebGL2 GLSL ES (`#version 300 es` or `#version 100`), which is not desktop GLSL (`#version 450` and so on). A shader can compile with `glslang` and still fail in the preview. Compute shaders and other stages cannot be previewed.

### WGSL

The tab, live reload, pause/play and time reset buttons, status line and error list work the same as for GLSL. Only the shader language and the graphics API differ: the shader runs on WebGPU in the WebView2 runtime, with a full-screen triangle as the geometry. If this computer or the runtime has no WebGPU, the tab says "WebGPU is not available in this WebView2 runtime".

What you write:

- An `@fragment` function with any name, for example `@fragment fn fs_main(@builtin(position) pos: vec4f) -> @location(0) vec4f`. The first `@fragment` function in the file is used. `@builtin(position)` is in pixels with the origin at the top left.
- Nothing for the vertex stage. PrestoIDE adds a vertex function `presto_vs` that draws one triangle covering the screen and passes `@location(0) uv: vec2f` (0 to 1, origin at the top left) to the fragment function. If your file has its own `@vertex` function, that one is used as it is and nothing is added.

Uniforms are at `@group(0) @binding(0)`, with this fixed layout:

```wgsl
struct Uniforms {
    iResolution: vec3f, // pixels; z is 1
    iTime: f32,         // seconds
    iMouse: vec4f,      // Shadertoy rules, but the origin is the top left like @builtin(position)
    iTimeDelta: f32,    // seconds since the last frame
    iFrame: u32,
}
@group(0) @binding(0) var<uniform> u: Uniforms;
```

Paste this into your file to use it, with any names you like. If you do not declare anything at `@group(0) @binding(0)`, PrestoIDE adds `presto: PrestoUniforms` with the same layout (so `presto.iTime` works), but `wgsl-analyzer` does not know about it and shows an error in the editor. Other resources (`@group(1)` and up, or other bindings in group 0) are not provided, so a shader that needs them cannot run in the preview.

The code PrestoIDE adds goes after your code, so line numbers in errors are the same as in the editor. The errors come from WebGPU. An error with no line (for example, a mismatch between the vertex and fragment stages) is shown at line 1, and a line past the end of your file belongs to the added code.

Compute shaders cannot be previewed. A file with only `@compute` functions still gets highlighting and errors, and **Preview Shader** says that it cannot be previewed.

## Requirements

Editing and compile errors need nothing extra: `glslang` and `wgsl-analyzer` come with PrestoIDE.

The shader preview runs in the WebView2 Runtime, which Windows 11 includes. WebGL2 (for GLSL) and WebGPU (for WGSL) come with it.
