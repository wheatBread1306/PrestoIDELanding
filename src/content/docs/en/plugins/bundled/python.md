---
title: Python
description: What the bundled Python plugin does in PrestoIDE, from editing with ty and debugging with debugpy to running project scripts, pytest and Ruff.
section: bundled
order: 1
---

The bundled Python plugin lets you write, run, test, check and debug Python in the folder you open.

## Editing

`ty` is the language server. You get completion and diagnostics as you type.

## Targets

If the folder has any of `pyproject.toml`, `uv.lock`, `requirements.txt`, `setup.py`, `pytest.ini`, `tox.ini`, `conftest.py`, `main.py` or `app.py`, the plugin puts these targets in the target list:

- **Each script in `[project.scripts]`** of `pyproject.toml`, to run. If the folder has `uv.lock` and `uv` is installed, it runs with `uv run`. Otherwise it uses the script in `.venv\Scripts` if there is one. If neither exists, it calls the entry function directly, so it works even when the project is not installed. The folder and `src` are put on the import path.
- **pytest**, if the folder has `pytest.ini`, `conftest.py`, a `tests` folder, or pytest settings in `pyproject.toml`, `tox.ini` or `setup.cfg`.
- **ruff check**, which lints the project.
- **ruff format**, which formats the project.

The places in Python tracebacks, pytest failures and Ruff messages become entries in the Problems panel. Click one to open that line in the editor. Lines inside `site-packages` and the standard library are left out.

## Debugging

`debugpy` is the debugger. You can debug a `.py` file, and you can also debug a project script or the pytest run from the target list. Breakpoints, the call stack and variables show in the Debug panel. The debugger steps only through your own code, not through libraries.

## Requirements

You need Python 3. PrestoIDE does not include it. The language server, the debugger, and running scripts and pytest all use the Python it finds, in this order:

1. `.venv\Scripts\python.exe` in the folder you open.
2. The Python that `uv python find` reports, if `uv` is on `PATH`.
3. The Python that `py -3` (the Python Launcher) starts.
4. The first `python.exe` on `PATH`. The `python.exe` from the Microsoft Store is skipped, because it is only a guide to installing Python and does not run Python.

When it uses a Python in `.venv`, the packages of that environment are visible to the language server.

If it finds none, PrestoIDE says so and suggests one of these: install Python 3 from python.org (with the `py` launcher), run `uv python install`, or make a virtual environment with `python -m venv .venv` in the folder.

Ruff comes with PrestoIDE, so **ruff check** and **ruff format** do not need Python.
