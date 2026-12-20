---
title: Native plugins
description: Write a plugin as a Win32 program with the presto_plugin.h SDK: how the process, the message loop and the callbacks fit together.
section: plugins
order: 5
---

A native plugin is a Windows program that draws its own window. `sdk/presto_plugin.h` is a single C++20 header that handles the protocol, and needs nothing but the Win32 headers.

## How it works

PrestoIDE starts your program with the standard input and output connected to it. The two exchange JSON-RPC messages, one per line.

The SDK's `presto::Plugin` runs a thread that reads stdin. It queues each message and wakes your window by posting a message that you choose. Your window procedure calls `plugin.poll()`, and `poll()` runs your callbacks on the UI thread. So you never touch a window from another thread, and your callbacks can draw.

```
PrestoIDE  --stdin-->  reader thread  --PostMessage-->  your window  --poll()-->  your callbacks
PrestoIDE  <--stdout--  callTool(...)
```

## A minimal plugin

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

With this `plugin.json`, the command **Hello: Show** puts the window in an editor tab:

```json
{
	"name": "hello",
	"title": "Hello",
	"exe": "bin/plugin-hello.exe",
	"commands": [{ "id": "show", "title": "Show" }]
}
```

## The pieces

- `plugin.start(hwnd, message, name, version)` starts the reader thread and sends the `initialize` handshake. `message` is the window message the SDK posts when something arrives. Call `poll()` when you get it.
- `onCommand(id)` runs when the user chooses one of your commands. `onBuildFinished(ok)` runs when a build ends. `onShutdown()` runs when PrestoIDE asks you to exit, or when stdin closes.
- `callTool(name, arguments, callback)` calls an IDE tool, such as `getCurrentSelection`. It returns at once, and the callback runs later on the UI thread with `ok` and the result. The [tool list](/docs/plugins/protocol/#tools-a-plugin-can-call-toolscall) is in the protocol page.
- `attachWindow(hwnd, title)` puts your window in an editor tab. The window must be a top-level window of your process, and a `WS_POPUP` window works well. `detachWindow()` removes it.
- `notify`, `setDecorations` and `clearDecorations` are shortcuts for the tools with the same names.

## Building

Build it as a `WIN32` executable, and put the SDK folder on the include path:

```cmake
add_executable(plugin-hello WIN32 main.cpp)
target_include_directories(plugin-hello PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/sdk")
target_compile_definitions(plugin-hello PRIVATE UNICODE _UNICODE WIN32_LEAN_AND_MEAN NOMINMAX)
target_link_libraries(plugin-hello PRIVATE user32 gdi32)
```

## Good habits

- Keep stdout for the protocol. Write logs to `stderr`. PrestoIDE keeps the last 200 lines of it: **≡ → Plugins → Show Plugin Output**.
- PrestoIDE is DPI aware. Make your process DPI aware too, or the window will not match the tab at 150% scaling.
- If stdin closes, PrestoIDE is gone. Exit.
