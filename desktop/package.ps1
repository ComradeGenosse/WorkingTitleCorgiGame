param([string]$RuntimeArchive)
$ErrorActionPreference = 'Stop'
$version = '45.8.3'
$sha256 = 'ECD177071A451C969516CC945187EA1C9DCD5C95804C852081E8D36A994C7600'
$game = Join-Path (Split-Path $PSScriptRoot) 'play'
foreach ($file in @('index.html', 'game.js', 'grow.worker.js', 'poster.jpg', 'data/fur.wasm', 'data/prana.bin', 'data/koba.bin', 'data/nara.bin')) {
    if (!(Test-Path (Join-Path $game $file) -PathType Leaf)) { throw "Missing play/$file" }
}
$dist = Join-Path $PSScriptRoot 'dist'
$staging = Join-Path $dist ([Guid]::NewGuid().ToString())
New-Item -ItemType Directory -Force $staging | Out-Null
if (!$RuntimeArchive) {
    $RuntimeArchive = Join-Path $dist "electron-v$version-win32-x64.zip"
    if (!(Test-Path $RuntimeArchive)) {
        $temporaryDownload = Join-Path $staging 'runtime-download.zip'
        Invoke-WebRequest "https://github.com/electron/electron/releases/download/v$version/electron-v$version-win32-x64.zip" -OutFile $temporaryDownload
        if ((Get-FileHash $temporaryDownload -Algorithm SHA256).Hash -ne $sha256) { throw 'Electron download checksum mismatch.' }
        Move-Item $temporaryDownload $RuntimeArchive
    }
}
if ((Get-FileHash -LiteralPath $RuntimeArchive -Algorithm SHA256).Hash -ne $sha256) { throw 'Electron runtime checksum mismatch.' }

$bundle = Join-Path $staging 'bundle'
Expand-Archive -LiteralPath $RuntimeArchive -DestinationPath $bundle
Rename-Item -LiteralPath (Join-Path $bundle 'electron.exe') -NewName 'A Little Infinity.exe'
$app = Join-Path $bundle 'resources/app'
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'app') -Destination $app -Recurse
Copy-Item -LiteralPath $game -Destination $app -Recurse
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'Read Me.txt') -Destination $bundle
$zip = Join-Path $staging 'A-Little-Infinity-Desktop-Preview-0.3.zip'
tar.exe -a -cf $zip -C $bundle .
if ($LASTEXITCODE -ne 0) { throw 'Could not create the desktop ZIP.' }
Move-Item -LiteralPath $zip -Destination (Join-Path $dist 'A-Little-Infinity-Desktop-Preview-0.3.zip') -Force
Write-Output "Desktop ZIP built in $dist"
