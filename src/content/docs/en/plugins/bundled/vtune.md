---
title: VTune
description: Profile the program you build with Intel VTune Profiler from PrestoIDE, and see the heaviest lines colored in the editor.
section: bundled
order: 4
---

The bundled VTune plugin lets you profile the program you build with Intel VTune Profiler (C and C++) and see every result in its own tab.

## Analyses

Run an analysis from **≡ → Plugins**. These are all the analyses VTune has for Windows:

| Menu item                                                                                                                                      | Needs administrator rights |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Performance Snapshot, Hotspots, Threading, XPU Offload, GPU Hotspots                                                                           | no                         |
| Anomaly Detection, Microarchitecture Exploration, Memory Access, HPC Performance Characterization, TSX Exploration, TSX Hotspots, SGX Hotspots | yes                        |

VTune also has Memory Consumption, I/O, System Overview and Graphics Rendering (Linux only), and GPU Offload and NPU (VTune has dropped them). They are not in the menu.

Some analyses need hardware that not every PC has (a sampling driver, TSX, SGX, a GPU). If VTune cannot run one, the message shows VTune's own error.

An analysis that needs administrator rights asks Windows for a confirmation, and only that one run gets the rights. VTune's output goes to a `.log` file next to the result. PrestoIDE itself keeps running as you. If you cancel the prompt, nothing is profiled.

Other menu items:

- **VTune: Show Last Result** shows the newest result in the tab again.
- **VTune: Open Last Result in VTune** opens it in the VTune GUI.
- **VTune: Clear Line Colors** removes the colors from the editor.

## Result tab

When a run finishes, the tab **VTune: Result** opens next to the editor. Its colors follow the light or dark setting of Windows. VTune is never opened by itself. **Open in VTune** in the tab opens the same result in the VTune GUI.

- **Overview** (every analysis): what VTune says about the whole run, as VTune's own summary: elapsed time, thread count, utilization and so on, with its recommendations. The details of the machine are folded.
- **Functions** (when VTune can report them, as for Hotspots and Threading): the functions from the one that used the most CPU time, with the module, the seconds and the share of the whole run. Threading adds the wait time. Functions in DLLs without a `.pdb` are listed too, by name when the DLL exports it and as `func@address` otherwise. Click a heading to sort, and use the box, the module list and the check box to narrow the list. Open a function to see its heaviest lines, and click a line to open it in the editor. The top of the tab splits the run into the lines in your project, the lines outside it, and the time with no source.

The heaviest lines of your project are also colored in the editor, from dull yellow-brown to red-brown in 10 steps, and on the strip at the right edge. Only files inside the project folder are colored, and lines under 2% of the busiest line are left out. The colors are from the run, so run again after you change the code. Closing the tab stops the plugin and removes the colors.

## What it profiles

The selected target of the project if it is a runnable `.exe`, otherwise the first runnable `.exe`. Build first. It runs the program in its own folder, and looks for symbols (`.pdb`) next to it and for source files in the project folder.

Where things are:

- VTune: found from `VTUNE_PROFILER_DIR` (set by `setvars.bat`), `ONEAPI_ROOT`, the default oneAPI folders under `Program Files`, then `PATH`.
- Results: `%LOCALAPPDATA%\wheatBread1306\PrestoIDE\vtune\<program name>\<analysis>-<date and time>`. They are kept outside your project.

One run at a time. A path that contains `"` or `%` cannot be profiled.

## Requirements

- Intel VTune Profiler (oneAPI). PrestoIDE does not include VTune: install it yourself.
- The WebView2 Runtime, for the result tab. Windows 11 includes it.
