---
title: WebView2 のプラグイン
description: プラグインのインターフェースを HTML、CSS、JavaScript で作る。WebView2 の組み込み、ローカルのファイルの読み込み、C++ とページのメッセージのやりとり。
section: plugins
order: 6
---

WebView2 のプラグインは、ユーザーインターフェースを Web の技術（HTML、CSS、JavaScript）で作ります。プラグインのウィンドウの中の WebView2 で動かします。ほかは[ネイティブのプラグイン](/ja/docs/plugins/native/)と同じで、プロトコルも、仕事をする C++ のプログラムも同じです。ページは表示と入力の受け付けだけを担当し、PrestoIDE との通信、ツールの実行、ファイルの読み込みは、プログラムが行います。同梱の VTune プラグインは、この作りです。

## Win32 のインターフェースとの違い

| Win32 のインターフェース             | WebView2 のインターフェース                              |
| ------------------------------------ | -------------------------------------------------------- |
| `WM_PAINT` で描く。                  | HTML、CSS、JavaScript を書く。                           |
| Win32 だけで足りる。                 | WebView2 ランタイムが要る。Windows 11 には含まれている。 |
| マウスとキーボードを自分で処理する。 | ページが処理する。                                       |

`attachWindow` に渡すのは、やはり普通の Win32 ウィンドウです。WebView2 が、その中を埋めます。

## 部品

1. **載せるウィンドウ。** ネイティブのプラグインと同じく、`WS_POPUP` のウィンドウを作ります。
2. **WebView2 の環境。** 自分専用のデータフォルダーを指定して、`CreateCoreWebView2EnvironmentWithOptions` を呼びます。ほかの WebView2 と同じフォルダーを使うと、そちらのブラウザープロセスに相乗りし、起動時の指定が効きません。
3. **ウィンドウ上のコントローラー。** `CreateCoreWebView2Controller(hwnd, ...)` を呼び、境界をウィンドウのクライアント領域にします。
4. **ページ。** ページのファイルをプラグインのフォルダーに置き、そのフォルダーを仮想のホスト名に割り当てます。

   ```cpp
   webview->SetVirtualHostNameToFolderMapping(
       L"myplugin.plugin", webDir.c_str(),
       COREWEBVIEW2_HOST_RESOURCE_ACCESS_KIND_DENY_CORS);
   webview->Navigate(L"https://myplugin.plugin/index.html");
   ```

   ページは、Web サーバーから読むように、`https://myplugin.plugin/` から読み込まれます。

5. **ページの外へ出さない。** 自分のホスト名以外へは、`NavigationStarting` をキャンセルします。`NewWindowRequested` も処理して、新しいウィンドウが開かないようにします。
6. **取り付ける。** `plugin.attachWindow(hwnd, "タブの名前")`。

ランタイムがないと、`CreateCoreWebView2EnvironmentWithOptions` は失敗します。そのときは `plugin.notify("...", "error")` でユーザーに伝えます。

## C++ とページのメッセージ

- ページから C++ へ: ページで `window.chrome.webview.postMessage("...")`、C++ で `add_WebMessageReceived`。
- C++ からページへ: C++ で `PostWebMessageAsJson(...)`、ページで `window.chrome.webview.addEventListener('message', e => ...)`。

どちらの向きも JSON で送り、ページは表示だけにします。ページが尋ね、C++ が答えます。

## 時間のかかる仕事

ツールの実行など、時間のかかる仕事は、ワーカースレッドで行い、コールバックの中ではしません。終わったら、結果をウィンドウに `PostMessage` し、UI スレッドのウィンドウプロシージャーで処理します。WebView2 を触るのも、`plugin.callTool` を呼ぶのも、そこです。

## 気をつけること

- プロセスをモニターごとの DPI 対応にします。そうしないと、拡大率 150% で、埋め込んだページがタブとずれます。
- `onShutdown` が呼ばれたら、コントローラーを閉じます。
