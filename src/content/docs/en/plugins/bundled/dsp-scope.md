---
title: DSP Scope
description: Measure audio processing code (DSP) in PrestoIDE, both a DLL written to the presto_dsp.h interface and a VST3 plugin, on one screen.
section: bundled
order: 5
---

The bundled DSP Scope plugin lets you measure audio processing code (DSP). It measures both of these with the same screen and the same analysis:

- a DLL written to the `presto_dsp.h` interface (see [Writing a DSP DLL](#writing-a-dsp-dll))
- a VST3 plugin (see [VST3 plugins](#vst3-plugins))

## Writing a DSP DLL

`sdk/presto_dsp.h` is a single header with a C ABI. The easiest way to use it is to write one C++ class and export it with a macro.

1. In `CMakeLists.txt`, add `add_library(<name> SHARED <source>.cpp)`, and put the folder with `presto_dsp.h` on the include path.
2. Write a class with a constructor and a `process` function, and end the file with `PRESTO_DSP_EXPORT(<class name>)`.
3. Build the DLL. DSP Scope shows its frequency response and phase.

```cpp
#include <cmath>
#include "presto_dsp.h"

class Gain {
public:
    static constexpr presto::dsp::Param kParams[] = {
        {"gain", "Gain", "dB", -24.0, 24.0, 0.0},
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

A fuller sample is in `samples/dsp-biquad/`: a stereo low-pass filter with six parameters.

### What the class needs

Required:

- A constructor `Class(double sampleRate, int maxFrames, int channels)`.
- `void process(const float* const* in, float* const* out, int frames)`. `in` and `out` are arrays of one `float` buffer per channel (not interleaved).

Optional. The macro picks up whichever of these the class has, and uses a default for the rest:

| Member                                                                       | What it does                                                                                                                                                    | If missing                         |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `static constexpr presto::dsp::Param kParams[]`                              | The parameter table. Each entry is `{id, name, unit, min, max, default}`. `id` is an ASCII name used to match a parameter, and `name` is what the screen shows. | No parameters                      |
| `void setParam(int index, double value)`, `double getParam(int index) const` | Set and get a parameter. `index` is the position in `kParams`. The value is clamped to `min` and `max` before `setParam` is called.                             | Needed together with `kParams`     |
| `void reset()`                                                               | Clears the internal state, such as filter memory, and keeps the parameters.                                                                                     | DSP Scope creates the object again |
| `int latency() const`                                                        | The delay in samples.                                                                                                                                           | 0                                  |
| `static constexpr int kInChannels`, `kOutChannels`                           | The number of input and output channels, from 1 to 2. With 1, only `in[0]` and `out[0]` are used.                                                               | 2 in, 2 out                        |

Strings in `Param` are UTF-8. `id` holds up to 31 bytes, `name` up to 63 and `unit` up to 15. Longer text is cut at a character boundary.

### The C ABI

`PRESTO_DSP_EXPORT` creates these exports. If you do not want C++ or the macro, export the same functions yourself with the same signatures. DSP Scope loads the DLL and finds each function by name.

`PRESTO_DSP_ABI` is 2. A DLL that has only the four functions of ABI 1 still loads, without parameters, reset, latency, or channel counts.

ABI 1 (required):

| Export                                                                                    | What it does                                  |
| ----------------------------------------------------------------------------------------- | --------------------------------------------- |
| `int presto_dsp_abi(void)`                                                                | Returns the ABI version.                      |
| `void* presto_dsp_create(double sampleRate, int maxFrames, int channels)`                 | Creates an instance. Returns null on failure. |
| `void presto_dsp_process(void* s, const float* const* in, float* const* out, int frames)` | Processes `frames` samples.                   |
| `void presto_dsp_destroy(void* s)`                                                        | Deletes the instance.                         |

ABI 2 (optional):

| Export                                                                   | What it does                                                   |
| ------------------------------------------------------------------------ | -------------------------------------------------------------- |
| `int presto_dsp_param_count(void* s)`                                    | The number of parameters.                                      |
| `int presto_dsp_param_info(void* s, int index, presto_dsp_param_t* out)` | Fills in one parameter's description. Returns 1 on success.    |
| `void presto_dsp_param_set(void* s, int index, double value)`            | Sets a parameter.                                              |
| `double presto_dsp_param_get(void* s, int index)`                        | Gets a parameter.                                              |
| `int presto_dsp_reset(void* s)`                                          | Returns 1 if it reset the state, and 0 if it is not supported. |
| `int presto_dsp_latency(void* s)`                                        | The delay in samples.                                          |
| `void presto_dsp_channels(int* inputs, int* outputs)`                    | The number of input and output channels, from 1 to 2.          |

`presto_dsp_param_t` is a C struct: `char id[32]`, `char name[64]`, `char unit[16]`, and `double min_value`, `max_value`, `default_value`.

## VST3 plugins

The list shows these VST3 plugins:

- `.vst3` files you build: any build output that ends in `.vst3`, whatever the target type.
- VST3 plugins installed in `%CommonProgramFiles%\VST3`. Each one loads only when you select it.

VST3 parameters are values from 0 to 1. The screen shows each value as the VST3 plugin formats it.

To open the VST3 plugin's own editor in a separate window, click **プラグインの画面を開く** (Open plugin editor). This plugin's screen is in Japanese only.
