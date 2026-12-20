---
title: WebView2 plugins
description: Build a plugin's interface with HTML, CSS and JavaScript: hosting WebView2 in the plugin, loading local files, and passing messages between C++ and the page.
section: plugins
order: 6
---

A WebView2 plugin builds its user interface with web technology: HTML, CSS and JavaScript, running in WebView2 inside the plugin's window. Everything else is the same as a [native plugin](/docs/plugins/native/): the same protocol, and a C++ program that does the work. The page only shows things and takes input. The program talks to PrestoIDE, runs tools and reads files. The bundled VTune plugin is made this way.

## How it differs from a Win32 interface

| Win32 interface                    | WebView2 interface                                     |
| ---------------------------------- | ------------------------------------------------------ |
| You paint in `WM_PAINT`.           | You write HTML, CSS and JavaScript.                    |
| Needs only Win32.                  | Needs the WebView2 Runtime, which Windows 11 includes. |
| You handle the mouse and keyboard. | The page handles them.                                 |

The window you hand to `attachWindow` is still a plain Win32 window. WebView2 fills it.

## The parts

1. **A window to host it.** Create a `WS_POPUP` window, as for any native plugin.
2. **The WebView2 environment.** Call `CreateCoreWebView2EnvironmentWithOptions` with a data folder of your own. If you share a folder with another WebView2 user, you join that browser process and your startup options are ignored.
3. **A controller on your window.** `CreateCoreWebView2Controller(hwnd, ...)`, then set its bounds to the window's client area.
4. **The page.** Put the page files in your plugin folder, and map the folder to a virtual host name:

   ```cpp
   webview->SetVirtualHostNameToFolderMapping(
       L"myplugin.plugin", webDir.c_str(),
       COREWEBVIEW2_HOST_RESOURCE_ACCESS_KIND_DENY_CORS);
   webview->Navigate(L"https://myplugin.plugin/index.html");
   ```

   The page then loads from `https://myplugin.plugin/`, as if from a web server.

5. **Keep the page inside.** Cancel `NavigationStarting` for any address outside your host name, and handle `NewWindowRequested` so no new window opens.
6. **Attach it.** `plugin.attachWindow(hwnd, "My tab")`.

If the runtime is missing, `CreateCoreWebView2EnvironmentWithOptions` fails. Tell the user with `plugin.notify("...", "error")`.

## Messages between C++ and the page

- Page to C++: `window.chrome.webview.postMessage("...")` in the page, and `add_WebMessageReceived` in C++.
- C++ to page: `PostWebMessageAsJson(...)` in C++, and `window.chrome.webview.addEventListener('message', e => ...)` in the page.

Send JSON in both directions, and keep the page a view: it asks, and C++ answers.

## Long work

Do slow work, such as running a tool, on a worker thread, and never in a callback. When it finishes, `PostMessage` the result to your window, and handle it in the window procedure on the UI thread. That is where you touch WebView2 and call `plugin.callTool`.

## Good habits

- Make the process per-monitor DPI aware, or the embedded page will not match the tab at 150% scaling.
- Close the controller when `onShutdown` runs.
