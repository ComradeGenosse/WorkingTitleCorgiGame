@echo off
rem Double-click this file. It builds the Windows game from this folder into your temp folder and offers to start it.
setlocal EnableExtensions DisableDelayedExpansion
title Make an exe
set "REPO=%~dp0"
set "OUT=%TEMP%\CorgiGame"
set "EXE=%OUT%\A Little Infinity.exe"

echo.
echo   Building the game. The first time, this downloads Electron from GitHub.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%REPO%desktop\package.ps1"
if errorlevel 1 goto failed

echo   Unpacking to %OUT% ...
powershell -NoProfile -Command "$ErrorActionPreference = 'Stop'; $dist = Join-Path $env:REPO 'desktop\dist'; Expand-Archive -LiteralPath (Join-Path $dist 'A-Little-Infinity-Desktop-Preview-0.3.zip') -DestinationPath $env:OUT -Force; Get-ChildItem -LiteralPath $dist -Directory | Where-Object { $_.Name -as [guid] } | Remove-Item -Recurse -Force"
if errorlevel 1 goto failed

echo.
echo   Done: %EXE%
echo.
choice /c YN /m "  Start the game now"
if errorlevel 2 exit /b 0
start "" "%EXE%"
exit /b 0

:failed
echo.
echo   That did not work. If the game is open, close it and try again. Otherwise copy the text above.
echo.
pause
exit /b 1
