---
title: ネイティブのプラグイン
description: presto_plugin.h の SDK で、Win32 のプログラムとしてプラグインを書く。プロセス、メッセージループ、コールバックのつながり。
section: plugins
order: 5
---

ネイティブのプラグインは、自分のウィンドウを描く Windows のプログラムです。`sdk/presto_plugin.h` は C++20 のヘッダー 1 つで、プロトコルを処理し、Win32 のヘッダー以外は要りません。

## しくみ

PrestoIDE は、標準入出力をつないで、プログラムを起動します。両者は、1 行に 1 メッセージの JSON-RPC をやりとりします。

SDK の `presto::Plugin` は、標準入力を読むスレッドを動かします。メッセージを受けるたびにキューに入れ、あなたが決めたウィンドウメッセージを投げて、ウィンドウを起こします。ウィンドウプロシージャーで `plugin.poll()` を呼ぶと、`poll()` が UI スレッドでコールバックを呼びます。このため、別のスレッドからウィンドウを触ることがなく、コールバックの中で描画できます。

```
PrestoIDE  --stdin-->  読み取りスレッド  --PostMessage-->  ウィンドウ  --poll()-->  コールバック
PrestoIDE  <--stdout--  callTool(...)
```

## 最小のプラグイン

```cpp
#include <windows.h>

#include <string>

#include "presto_plugin.h"

namespace {

constexpr UINT kMsgRpc = WM_APP + 1;
presto::Plugin g_plugin;

LRESULT CALLBACK wndProc(HWND hwnd, UINT msg, WPARAM wp, LPARAM lp) {
    if (msg == kMsgRpc) {
        g_plugin.poll();
        return 0;
    }
    if (msg == WM_PAINT) {
        PAINTSTRUCT ps{};
        HDC dc = BeginPaint(hwnd, &ps);
        TextOutW(dc, 16, 16, L"Hello", 5);
        EndPaint(hwnd, &ps);
        return 0;
    }
    if (msg == WM_DESTROY) {
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProcW(hwnd, msg, wp, lp);
}

}  // namespace

int WINAPI wWinMain(HINSTANCE inst, HINSTANCE, PWSTR, int) {
    WNDCLASSEXW wc{sizeof(wc)};
    wc.lpfnWndProc = wndProc;
    wc.hInstance = inst;
    wc.hCursor = LoadCursorW(nullptr, IDC_ARROW);
    wc.lpszClassName = L"HelloPlugin";
    RegisterClassExW(&wc);
    HWND hwnd = CreateWindowExW(0, wc.lpszClassName, L"Hello", WS_POPUP, 0, 0, 640, 480,
                                nullptr, nullptr, inst, nullptr);

    bool attached = false;
    g_plugin.onCommand([&](const std::string& id) {
        if (id == "show" && !attached) {
            attached = true;
            g_plugin.attachWindow(hwnd, "Hello");
        }
    });
    g_plugin.onShutdown([&] { PostMessageW(hwnd, WM_CLOSE, 0, 0); });
    g_plugin.start(hwnd, kMsgRpc, "hello", "0.1.0");

    MSG msg{};
    while (GetMessageW(&msg, nullptr, 0, 0) > 0) {
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }
    g_plugin.stop();
    return 0;
}
```

次の `plugin.json` で、コマンド **Hello: 表示** を実行すると、ウィンドウがエディタのタブに入ります。

```json
{
	"name": "hello",
	"title": "Hello",
	"exe": "bin/plugin-hello.exe",
	"commands": [{ "id": "show", "title": "表示" }]
}
```

## 部品

- `plugin.start(hwnd, message, name, version)` は、読み取りスレッドを始め、`initialize` のやりとりを送ります。`message` は、何かが届いたときに SDK が投げるウィンドウメッセージです。それを受けたら `poll()` を呼びます。
- `onCommand(id)` は、ユーザーがコマンドを選んだとき、`onBuildFinished(ok)` は、ビルドが終わったとき、`onShutdown()` は、PrestoIDE が終了を求めたとき、または標準入力が閉じたときに呼ばれます。
- `callTool(name, arguments, callback)` は、`getCurrentSelection` などの IDE ツールを呼びます。すぐに戻り、コールバックは、あとで UI スレッドから、`ok` と結果つきで呼ばれます。ツールの一覧は[プロトコル](/ja/docs/plugins/protocol/)のページにあります。
- `attachWindow(hwnd, title)` は、ウィンドウをエディタのタブに入れます。ウィンドウは、自分のプロセスのトップレベルウィンドウである必要があり、`WS_POPUP` のウィンドウがよく合います。`detachWindow()` で外せます。
- `notify`、`setDecorations`、`clearDecorations` は、同じ名前のツールを呼ぶ近道です。

## ビルド

`WIN32` の実行ファイルとしてビルドし、SDK のフォルダーをインクルードパスに加えます。

```cmake
add_executable(plugin-hello WIN32 main.cpp)
target_include_directories(plugin-hello PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/sdk")
target_compile_definitions(plugin-hello PRIVATE UNICODE _UNICODE WIN32_LEAN_AND_MEAN NOMINMAX)
target_link_libraries(plugin-hello PRIVATE user32 gdi32)
```

## 気をつけること

- 標準出力はプロトコル専用です。ログは `stderr` に書きます。PrestoIDE は、その直近の 200 行を保持し、**≡ → プラグイン → プラグインの出力を表示** で見られます。
- PrestoIDE は DPI に対応しています。プロセスも DPI 対応にしないと、拡大率 150% で、ウィンドウがタブとずれます。
- 標準入力が閉じたら、PrestoIDE はもういません。終了してください。
