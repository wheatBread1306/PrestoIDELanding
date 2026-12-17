"""PrestoIDE のスクリーンショットを撮る。普段の設定と開いているウィンドウには触れない。

python scripts/screenshots/shoot.py [--lang en|ja] [場面名 ...]

隣の ../PrestoIDE のテスト用の部品と、インストール済みの PrestoIDE を使う。
"""

import argparse
import ctypes
import json
import os
import shutil
import sys
import time
from ctypes import wintypes
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT.parent / "PrestoIDE" / "tests" / "gui"))

from guilib import App, capture, line_of, save_png, user32  # noqa: E402

from demo import git, make_demo  # noqa: E402
from optimize import optimize  # noqa: E402

EXE = Path(os.environ["LOCALAPPDATA"]) / "Programs/wheatBread1306/PrestoIDE/PrestoIDE.exe"
WINDOW = {"x": 20, "y": 20, "w": 1840, "h": 1150, "max": False}


def shot(app, name):
    """本体に、候補の一覧などの別の窓を重ねて、影の余白を除いて保存する。"""
    frame = wintypes.RECT()  # 見えている範囲
    ctypes.windll.dwmapi.DwmGetWindowAttribute(
        wintypes.HWND(app.hwnd), 9, ctypes.byref(frame), ctypes.sizeof(frame))
    fw, fh = frame.right - frame.left, frame.bottom - frame.top
    canvas = bytearray(fw * fh * 4)
    # EnumWindows は手前の窓から返すので、逆順に重ねる
    others = [h for h, _ in app.windows() if h != app.hwnd]
    for hwnd in [app.hwnd] + others[::-1]:
        rect = wintypes.RECT()
        user32.GetWindowRect(hwnd, ctypes.byref(rect))
        if rect.right - rect.left < 8 or rect.bottom - rect.top < 8:
            continue
        w, h, pixels = capture(hwnd)
        dx, dy = rect.left - frame.left, rect.top - frame.top
        x0, x1 = max(0, -dx), min(w, fw - dx)
        for y in range(max(0, -dy), min(h, fh - dy)):
            if x1 > x0:
                at = ((dy + y) * fw + dx + x0) * 4
                canvas[at:at + (x1 - x0) * 4] = pixels[(y * w + x0) * 4:(y * w + x1) * 4]
    save_png(app.shots / f"{name}.png", fw, fh, bytes(canvas))
    print("saved", name, f"{fw}x{fh}", flush=True)


def clean(folder):
    def writable(fn, path, _):  # .git/objects は読み取り専用
        os.chmod(path, 0o666)
        fn(path)

    if folder.exists():
        shutil.rmtree(folder, onexc=writable)


class Scene:
    """場面ごとに、作り直したサンプルと設定で起動する。"""

    def __init__(self, name, lang, out, open_project=True):
        work = ROOT / ".shots" / name
        clean(work)
        data = work / "data"
        data.mkdir(parents=True)
        (data / "state.json").write_text(json.dumps({"window": WINDOW}), "utf-8")
        self.project = make_demo(work / "orbit")
        self.app = App(EXE, data, self.project if open_project else None, shots=out,
                       extra_env={"CPP_EDITOR_LANG": lang})

    def __enter__(self):
        self.app.wait("起動", lambda s: s["startupMs"] >= 0 and s, 20)
        return self.app, self.project

    def __exit__(self, *_):
        try:
            self.app.close(15)
        except Exception:
            pass
        self.app.kill()


def open_at(app, path, needle, col=4):
    app.open(path, line=line_of(path.read_text("utf-8"), needle), col=col)


def ready(app, seconds=15):
    app.wait("構成", lambda s: s["build"]["state"] == "ready", 120)
    time.sleep(seconds)  # clangd の解析を待つ


def picked(app, what="一覧"):
    return app.wait(what, lambda s: s["pick"] and s["pick"]["visible"], 30)


def hero(app, project):
    open_at(app, project / "src/main.cpp", "const auto drift")
    ready(app)
    shot(app, "hero")


def completion(app, project):
    path = project / "src/main.cpp"
    open_at(app, path, "std::printf(\"%-6s", col=0)
    ready(app)
    app.key("Home")
    app.key("Enter")
    app.key("Up")
    app.type("body.")
    time.sleep(4)
    shot(app, "completion")


def quickfix(app, project):
    path = project / "src/main.cpp"
    text = path.read_text("utf-8").replace("    const auto initial =",
                                           "    const char* label = NULL;\n    const auto initial =")
    path.write_text(text, "utf-8", newline="\n")
    (project / ".clang-tidy").write_text("Checks: 'modernize-use-nullptr'\n", "utf-8")
    open_at(app, path, "NULL", col=25)
    ready(app)
    app.key("Alt+Enter")
    picked(app, "修正の候補")
    time.sleep(1)
    shot(app, "quickfix")


def assembly(app, project):
    open_at(app, project / "src/physics.cpp", "accel = accel + delta", col=12)
    ready(app, 8)
    app.command("asm.toggle")
    app.wait("生成", lambda s: s["asm"]["status"] == "ok" and s["asm"]["rows"], 180)
    time.sleep(3)
    shot(app, "assembly")


def debugger(app, project):
    open_at(app, project / "src/main.cpp", 'std::printf("farthest', col=4)
    ready(app, 8)
    app.command("debug.toggleBreakpoint")
    app.command("debug.start")
    app.wait("停止", lambda s: s["debug"]["variables"], 180)
    time.sleep(5)
    shot(app, "debugger")
    print(json.dumps(app.state()["debug"], ensure_ascii=False)[:600])


def agents(app, project):
    ready(app, 3)
    only_shell = "シェルだけ" if app.state()["language"] == "ja" else "Shell"
    for name, command in [
        ("add-leapfrog", "Add-Content src/physics.cpp \"`n// TODO: leapfrog integrator\"; git status --short"),
        ("viewer-colors", "(Get-Content web/viewer.js -Raw) -replace '#4aa3ff','#5ad1c4' | Set-Content web/viewer.js -NoNewline; git diff --stat"),
    ]:
        app.command("agents.new")
        app.wait("名前の入力", lambda s: s["dialog"], 10)
        app.type(name)
        app.key("Enter")
        picked(app, "ブランチ")
        app.key("Enter")
        picked(app, "道具")
        app.type(only_shell)
        time.sleep(0.5)
        app.key("Enter")
        app.wait("作成", lambda s: next(
            (t for t in s["agents"]["tasks"] if t["name"] == name and t["terminalAlive"]), None), 30)
        time.sleep(3)
        app.ask("agents", action="send", name=name, text=command)
        time.sleep(3)
    app.ask("agents", action="refresh")
    time.sleep(3)
    shot(app, "agents")
    app.ask("agents", action="select", name="viewer-colors")
    app.command("agents.diff")
    picked(app, "差分のファイル")
    app.key("Enter")
    time.sleep(2)
    shot(app, "agents-diff")


def history(app, project):
    for file, old, new, message in [
        ("src/physics.cpp", "1e-3", "1e-2", "Soften close encounters"),
        ("web/viewer.js", "3000, ()", "8080, ()", "Serve the viewer on port 8080"),
    ]:
        path = project / file
        path.write_text(path.read_text("utf-8").replace(old, new), "utf-8", newline="\n")
        git(project, "commit", "-am", message)
    open_at(app, project / "src/main.cpp", "const auto drift")
    ready(app, 6)
    app.command("git.history")
    time.sleep(4)
    shot(app, "history")


def split(app, project):
    app.open(project / "src/main.cpp", line=6)
    ready(app)
    app.ask("splitEditor", direction="right")
    app.open(project / "web/viewer.js", line=0)
    app.command("terminal.new")
    time.sleep(3)
    app.type("git log --oneline")
    app.key("Enter")
    time.sleep(3)
    shot(app, "multi-language")


def templates(app, project):
    time.sleep(2)
    shot(app, "welcome")
    app.command("project.new")
    picked(app, "プリセット")
    time.sleep(1)
    shot(app, "templates")


SCENES = [hero, completion, quickfix, assembly, debugger, agents, history, split, templates]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("--lang", default="en", choices=["en", "ja"])
    parser.add_argument("scenes", nargs="*", choices=[[]] + [f.__name__ for f in SCENES])
    args = parser.parse_args()
    out = ROOT / "screenshots" / args.lang
    out.mkdir(parents=True, exist_ok=True)
    failed = []
    for scene in SCENES:
        if args.scenes and scene.__name__ not in args.scenes:
            continue
        try:
            with Scene(scene.__name__, args.lang, out, scene is not templates) as (app, project):
                scene(app, project)
        except Exception as error:  # 次の場面へ進む
            failed.append(scene.__name__)
            print("FAILED", scene.__name__, str(error)[:1500], flush=True)
    optimize()
    print("failed:", failed)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
