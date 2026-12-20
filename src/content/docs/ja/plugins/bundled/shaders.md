---
title: GLSL と WGSL
description: GLSL（WebGL2）と WGSL（WebGPU）の構文の色付け、コンパイルエラー、リアルタイムのシェーダープレビュー。
section: bundled
order: 3
---

同梱の GLSL と WGSL のプラグインで、シェーダーを書き、入力に合わせてコンパイルエラーを確かめ、フラグメントシェーダーをリアルタイムのプレビューで実行することができます。

## 編集

### GLSL

`.vert`、`.frag`、`.geom`、`.comp`、`.tesc`、`.tese`、`.glsl` を扱います。

- 構文の色付け（型、修飾子、組み込みの関数と変数）。
- 言語サーバーはありません。GLSL には色付け、コンパイルエラー、プレビューがあり、補完、ホバー、定義へ移動はありません。
- `glslang` によるコンパイルエラー: シェーダーを開く、編集する、保存すると、少し待って PrestoIDE が `glslang` でチェックし、エラーを波線と問題パネルに、言語サーバーのエラーと同じ形で出します。ステージは拡張子から決まります。`.glsl` では、`.frag.glsl` のような名前か `#pragma shader_stage(fragment)` から決まり、どちらもなければ fragment になります。`main` のない `.glsl` はインクルード用とみなし、チェックしません。

### WGSL

`.wgsl` を扱います。

- 構文の色付け（キーワード、`vec2f` や `mat4x4` などの型、`@vertex`、`@fragment`、`@compute`、`@builtin`、`@location`、`@group`、`@binding`、`@workgroup_size` などの属性、アドレス空間、組み込み関数）。
- 言語サーバーは `wgsl-analyzer`（補完、ホバー、定義へ移動、整形）。エラーも出し、wgpu の WGSL コンパイラーである `naga` の検査も含みます。入力に合わせて、波線と問題パネルに出ます。`naga` を別に動かす必要はありません。

## シェーダーのプレビュー

プレビューは GLSL と WGSL の両方で使えます。読み取り専用のタブを開き、シェーダーを WebGL2（GLSL）または WebGPU（WGSL）で実行します。開いているドキュメントには、入力に合わせて追従します。開いていないときは、ディスク上のファイルを使います。シェーダーがコンパイルできなくなっても、最後に動いた絵が残り、コンパイルエラーが、エディタと同じ行番号で一覧に出ます。

フラグメントシェーダー（`.frag`、`.glsl`、または `@fragment` 関数がある `.wgsl`）で、**≡ → 表示 → シェーダーをプレビュー** を選びます。

### GLSL

書き方は 2 通りです。

- `void main()`: シェーダー全体を自分で書きます。`#version` の行がないと、PrestoIDE が `#version 300 es` と既定の精度を足します。使う uniform は、`uniform vec3 iResolution;` のように、自分で宣言します。
- `void mainImage(out vec4 fragColor, in vec2 fragCoord)`（Shadertoy 形式。`void main` がないときに使われます）: uniform と出力の宣言は PrestoIDE がして、`mainImage` も呼びます。

uniform（宣言したものに値が入ります）: `iResolution`（ピクセル）、`iTime`（秒）、`iTimeDelta`、`iFrame`、`iMouse`（Shadertoy と同じ規則で、原点は左下）、そして `u_resolution`、`u_time`、`u_mouse`。

プレビューは WebGL2 の GLSL ES（`#version 300 es` か `#version 100`）で、デスクトップの GLSL（`#version 450` など）ではありません。`glslang` では通るシェーダーが、プレビューでは動かないことがあります。コンピュートシェーダーなどの別のステージは、プレビューできません。

### WGSL

タブ、ライブリロード、一時停止・再生と時間のリセットのボタン、状態の行、エラーの一覧は、GLSL と同じです。違うのは、シェーダーの言語と、グラフィックス API だけです。シェーダーは WebView2 の WebGPU で動き、ジオメトリは画面全体を覆う三角形です。このパソコンや WebView2 に WebGPU がないときは、タブに「この WebView2 では WebGPU を使えないため、プレビューできません」と表示されます。

書くもの:

- 名前は何でもよい `@fragment` 関数。たとえば `@fragment fn fs_main(@builtin(position) pos: vec4f) -> @location(0) vec4f` です。ファイルの最初の `@fragment` 関数が使われます。`@builtin(position)` はピクセル単位で、原点は左上です。
- 頂点ステージは書かなくてかまいません。PrestoIDE が、画面全体を覆う三角形 1 つを描く頂点関数 `presto_vs` を足し、`@location(0) uv: vec2f`（0 から 1、原点は左上）をフラグメント関数に渡します。ファイルに自分の `@vertex` 関数があるときは、それがそのまま使われ、何も足されません。

uniform は `@group(0) @binding(0)` にあり、レイアウトは次のとおり固定です。

```wgsl
struct Uniforms {
    iResolution: vec3f, // ピクセル。z は 1
    iTime: f32,         // 秒
    iMouse: vec4f,      // Shadertoy と同じ規則。ただし原点は @builtin(position) と同じ左上
    iTimeDelta: f32,    // 前のフレームからの秒数
    iFrame: u32,
}
@group(0) @binding(0) var<uniform> u: Uniforms;
```

使うときは、これをファイルに貼ります。名前は自由です。`@group(0) @binding(0)` に何も宣言しないと、PrestoIDE が同じレイアウトの `presto: PrestoUniforms` を足すので `presto.iTime` が使えます。ただし `wgsl-analyzer` はこれを知らないので、エディタ上ではエラーになります。それ以外のリソース（`@group(1)` 以降、またはグループ 0 の別のバインディング）は用意されないので、それらが必要なシェーダーはプレビューできません。

PrestoIDE が足すコードは、自分のコードの後ろに付くので、エラーの行番号はエディタと同じです。エラーは WebGPU から来ます。行のないエラー（たとえば頂点とフラグメントのステージの不一致）は、1 行目に出ます。ファイルの末尾より後ろの行は、足されたコードのものです。

コンピュートシェーダーはプレビューできません。`@compute` 関数だけのファイルでも、色付けとエラーは出ます。**シェーダーをプレビュー** を実行すると、「@compute のシェーダーはプレビューできません。プレビューは @vertex と @fragment だけです」と表示されます。

## 必要なもの

編集とコンパイルエラーには、何も要りません。`glslang` と `wgsl-analyzer` は PrestoIDE に付いています。

シェーダーのプレビューは WebView2 ランタイムで動きます。Windows 11 には含まれています。WebGL2（GLSL 用）と WebGPU（WGSL 用）は、それに含まれています。
