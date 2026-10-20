$cacheDir = "$env:LOCALAPPDATA\electron-builder\Cache\winCodeSign"
$src = Join-Path $cacheDir "winCodeSign-2.6.0"

$dirs = Get-ChildItem -Path $cacheDir -Directory
foreach ($d in $dirs) {
    if ($d.Name -ne "winCodeSign-2.6.0") {
        Write-Host "Copying extracted tools to $($d.FullName)"
        Copy-Item -Path "$src\*" -Destination $d.FullName -Recurse -Force
    }
}
Write-Host "All winCodeSign directories successfully populated!"
