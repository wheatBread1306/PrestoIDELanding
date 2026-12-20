---
title: C#
description: The bundled C# plugin uses csharp-ls and netcoredbg to write, build, run and debug .NET projects.
section: bundled
order: 2
---

The bundled C# plugin lets you write, build, run and debug C# in the folder you open.

## Editing

`csharp-ls` is the language server. You get completion and diagnostics as you type. It finds the `.sln` or `.csproj` in the folder by itself.

## Targets

If the folder has a `.sln`, `.slnx` or `.csproj`, the plugin lists **dotnet build** and **dotnet run**. Compiler errors from a build show in the Problems panel.

## Debugging

`netcoredbg` is the debugger. Breakpoints, the call stack and variables show in the Debug panel. Debugging starts the newest `bin\...\<project name>.dll`, so build first.

## Requirements

You need the .NET SDK. PrestoIDE finds `dotnet.exe` (on `PATH`, in `DOTNET_ROOT`, or in `%ProgramFiles%\dotnet`) and says so when it cannot. It also sets the console code page to UTF-8, so program output with Japanese text is not garbled in the debug output.
