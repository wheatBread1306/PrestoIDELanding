---
title: DSP スコープ
description: PrestoIDE でオーディオ処理のコード（DSP）を測ります。presto_dsp.h のインターフェースで作った DLL と VST3 プラグインを、同じ画面で扱えます。
section: bundled
order: 5
---

同梱の DSP スコーププラグインで、オーディオ処理のコード（DSP）を測ることができます。次の 2 つを、同じ画面、同じ解析で測れます。

- `presto_dsp.h` のインターフェースで作った DLL（[DSP の DLL を書く](#dsp-の-dll-を書く)を参照）
- VST3 プラグイン（[VST3 プラグイン](#vst3-プラグイン)を参照）

## DSP の DLL を書く

`sdk/presto_dsp.h` は、C の ABI を持つ、ヘッダー 1 つの SDK です。使いやすいのは、C++ のクラスを 1 つ書いて、マクロでエクスポートする方法です。

1. `CMakeLists.txt` に `add_library(<名前> SHARED <ソース>.cpp)` を書き、`presto_dsp.h` があるフォルダーをインクルードパスに加えます。
2. コンストラクタと `process` 関数を持つクラスを書き、ファイルの末尾に `PRESTO_DSP_EXPORT(<クラス名>)` を書きます。
3. DLL をビルドします。DSP スコープで、周波数特性と位相が見られます。

```cpp
#include <cmath>
#include "presto_dsp.h"

class Gain {
public:
    static constexpr presto::dsp::Param kParams[] = {
        {"gain", "ゲイン", "dB", -24.0, 24.0, 0.0},
    };

    Gain(double sampleRate, int maxFrames, int channels) : channels_(channels) {
        (void)sampleRate;
        (void)maxFrames;
    }

    void setParam(int, double value) { gainDb_ = value; }
    double getParam(int) const { return gainDb_; }

    void process(const float* const* in, float* const* out, int frames) {
        const float g = static_cast<float>(std::pow(10.0, gainDb_ / 20.0));
        for (int ch = 0; ch < channels_ && ch < 2; ++ch)
            for (int i = 0; i < frames; ++i) out[ch][i] = in[ch][i] * g;
    }

private:
    int channels_;
    double gainDb_ = 0.0;
};

PRESTO_DSP_EXPORT(Gain)
```

もう少し本格的なサンプルが `samples/dsp-biquad/` にあります。パラメーターが 6 つあるステレオのローパスフィルターです。

### クラスに必要なもの

必須:

- コンストラクタ `Class(double sampleRate, int maxFrames, int channels)`。
- `void process(const float* const* in, float* const* out, int frames)`。`in` と `out` は、チャンネルごとの `float` のバッファの配列です（インターリーブはしません）。

任意です。クラスにあるものをマクロが拾い、ないものは既定の動きになります。

| メンバー                                                                     | 役割                                                                                                                                | ないとき               |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `static constexpr presto::dsp::Param kParams[]`                              | パラメーターの表。各項目は `{id, name, unit, min, max, default}` です。`id` は照合に使う半角の名前で、`name` は画面に出す名前です。 | パラメーターなし       |
| `void setParam(int index, double value)`、`double getParam(int index) const` | パラメーターの設定と取得。`index` は `kParams` の並び順です。`setParam` が呼ばれる前に、値は `min` と `max` の範囲に収められます。  | `kParams` と一緒に必要 |
| `void reset()`                                                               | フィルターのメモリなど、内部の状態を消します。パラメーターは保ちます。                                                              | DSP スコープが作り直す |
| `int latency() const`                                                        | 遅延（サンプル数）。                                                                                                                | 0                      |
| `static constexpr int kInChannels`、`kOutChannels`                           | 入力と出力のチャンネル数（1 から 2）。1 のときは `in[0]` と `out[0]` だけを使います。                                               | 入力 2、出力 2         |

`Param` の文字列は UTF-8 です。`id` は 31 バイト、`name` は 63 バイト、`unit` は 15 バイトまでで、それより長いと文字の区切りで切られます。

### C の ABI

`PRESTO_DSP_EXPORT` が、次のエクスポート関数を作ります。C++ やマクロを使いたくないときは、同じ名前、同じ引数の関数を自分でエクスポートします。DSP スコープは、DLL を読み込んで、関数を名前で探します。

`PRESTO_DSP_ABI` は 2 です。ABI 1 の 4 つの関数だけの DLL も読み込めます。その場合は、パラメーター、リセット、遅延、チャンネル数は使えません。

ABI 1（必須）:

| エクスポート                                                                              | 役割                                  |
| ----------------------------------------------------------------------------------------- | ------------------------------------- |
| `int presto_dsp_abi(void)`                                                                | ABI のバージョンを返す。              |
| `void* presto_dsp_create(double sampleRate, int maxFrames, int channels)`                 | インスタンスを作る。失敗したら null。 |
| `void presto_dsp_process(void* s, const float* const* in, float* const* out, int frames)` | `frames` サンプルを処理する。         |
| `void presto_dsp_destroy(void* s)`                                                        | インスタンスを消す。                  |

ABI 2（任意）:

| エクスポート                                                             | 役割                                            |
| ------------------------------------------------------------------------ | ----------------------------------------------- |
| `int presto_dsp_param_count(void* s)`                                    | パラメーターの数。                              |
| `int presto_dsp_param_info(void* s, int index, presto_dsp_param_t* out)` | パラメーター 1 つの説明を埋める。成功したら 1。 |
| `void presto_dsp_param_set(void* s, int index, double value)`            | パラメーターを設定する。                        |
| `double presto_dsp_param_get(void* s, int index)`                        | パラメーターを取得する。                        |
| `int presto_dsp_reset(void* s)`                                          | リセットできたら 1、非対応なら 0。              |
| `int presto_dsp_latency(void* s)`                                        | 遅延（サンプル数）。                            |
| `void presto_dsp_channels(int* inputs, int* outputs)`                    | 入力と出力のチャンネル数（1 から 2）。          |

`presto_dsp_param_t` は C の構造体で、`char id[32]`、`char name[64]`、`char unit[16]`、`double min_value`、`max_value`、`default_value` を持ちます。

## VST3 プラグイン

一覧には、次の VST3 プラグインが出ます。

- 自分でビルドした `.vst3`: ターゲットの種類を問わず、ビルドの出力で `.vst3` で終わるもの。
- `%CommonProgramFiles%\VST3` にインストールされた VST3 プラグイン。選んだときにだけ、1 つずつ読み込みます。

VST3 のパラメーターは 0 から 1 の値です。画面には、各値が VST3 プラグインの書式のまま表示されます。

VST3 プラグイン自身のエディタを別のウィンドウで開くには、**プラグインの画面を開く** を押します。
