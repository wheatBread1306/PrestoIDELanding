---
title: Python
description: 同梱の Python プラグインで、PrestoIDE の中でできること。ty による編集、debugpy によるデバッグ、プロジェクトのスクリプト、pytest、Ruff の実行。
section: bundled
order: 1
---

同梱の Python プラグインで、開いたフォルダーの Python を、書く、実行する、テストする、チェックする、デバッグすることができます。

## 編集

言語サーバーは `ty` です。入力に合わせて、補完と診断が出ます。

## ターゲット

フォルダーに `pyproject.toml`、`uv.lock`、`requirements.txt`、`setup.py`、`pytest.ini`、`tox.ini`、`conftest.py`、`main.py`、`app.py` のどれかがあると、ターゲットの一覧に次のものが並びます。

- **`pyproject.toml` の `[project.scripts]` の各スクリプト**（実行）。フォルダーに `uv.lock` があり、`uv` がインストールされているときは、`uv run` で実行します。そうでなければ、`.venv\Scripts` にそのスクリプトがあればそれを使います。どちらもなければ、エントリーの関数を直接呼ぶので、プロジェクトをインストールしていなくても動きます。フォルダーと `src` は、インポートのパスに加えられます。
- **pytest**: フォルダーに `pytest.ini`、`conftest.py`、`tests` フォルダー、または `pyproject.toml`、`tox.ini`、`setup.cfg` の pytest の設定があるとき。
- **ruff check**: プロジェクトを lint します。
- **ruff format**: プロジェクトを整形します。

Python の例外のトレースバック、pytest の失敗、Ruff のメッセージにある場所は、問題パネルの項目になります。押すと、エディタでその行が開きます。`site-packages` と標準ライブラリの中の行は除かれます。

## デバッグ

デバッガーは `debugpy` です。`.py` ファイルをデバッグできるほか、ターゲットの一覧にあるプロジェクトのスクリプトや pytest の実行もデバッグできます。ブレークポイント、コールスタック、変数はデバッグパネルに出ます。ステップ実行は、ライブラリの中には入らず、自分のコードだけをたどります。

## 必要なもの

Python 3 が必要です。PrestoIDE には含まれません。言語サーバー、デバッガー、スクリプトと pytest の実行は、次の順に探して見つけた Python を使います。

1. 開いたフォルダーの `.venv\Scripts\python.exe`。
2. `uv` が `PATH` にあるときは、`uv python find` が示す Python。
3. `py -3`（Python Launcher）が起動する Python。
4. `PATH` にある最初の `python.exe`。Microsoft Store の `python.exe` は、Python のインストールを案内するだけで Python として動かないので、除きます。

`.venv` の Python を使うときは、その環境のパッケージが言語サーバーから見えます。

見つからないときは、PrestoIDE がそう伝え、次のどれかを案内します。python.org から Python 3 を入れる（`py` ランチャーも一緒に）、`uv python install` を実行する、フォルダーに `python -m venv .venv` で仮想環境を作る。

Ruff は PrestoIDE に付いているので、**ruff check** と **ruff format** には Python は要りません。
