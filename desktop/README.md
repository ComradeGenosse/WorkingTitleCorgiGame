# Windows desktop preview

[Download the prebuilt portable preview](https://github.com/ComradeGenosse/WorkingTitleCorgiGame/releases/tag/desktop-preview-v0.2.0), extract the full archive and run **Working Title Corgi Game.exe**. Press F11 or Alt+Enter for fullscreen.

From the repository root, run the packaging script in PowerShell to package the current checkout.

```powershell
./desktop/package.ps1
```

The script packages the existing generated play directory and outputs the portable ZIP in desktop/dist. For source changes, run the normal game build first. The packager downloads the pinned Windows x64 Electron runtime on first use. To use an existing copy of that runtime archive, pass its path with -RuntimeArchive. The packager verifies the runtime checksum in either case.
