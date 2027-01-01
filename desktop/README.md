# Windows desktop preview

[Download the prebuilt portable preview](https://github.com/ComradeGenosse/WorkingTitleCorgiGame/releases/tag/desktop-preview-v0.2.0), extract the full archive and run **Working Title Corgi Game.exe** (that download still has the old name; builds from this checkout are **A Little Infinity.exe**). Press F11 or Alt+Enter for fullscreen, or tick **Full screen** in the game's menu (builds from this checkout; the v0.2.0 download has the keys only and forgets the choice). It is borderless fullscreen: Chromium has no exclusive mode. The choice is kept in desktop-profile/window.json next to the exe. Escape stays the game's menu key.

From the repository root, run the packaging script in PowerShell to package the current checkout.

```powershell
./desktop/package.ps1
```

The script packages the existing generated play directory and outputs the portable ZIP in desktop/dist. For source changes, run the normal game build first. The packager downloads the pinned Windows x64 Electron runtime on first use. To use an existing copy of that runtime archive, pass its path with -RuntimeArchive. The packager verifies the runtime checksum in either case.
