$7za = "e:\varina\b2b-ecommerce-platform\apps\desktop\node_modules\7zip-bin\win\x64\7za.exe"
$cacheDir = "$env:LOCALAPPDATA\electron-builder\Cache\winCodeSign"

Write-Host "Cache Directory: $cacheDir"
if (Test-Path $cacheDir) {
    Get-ChildItem $cacheDir
    # Find any .7z archive in cacheDir
    $archives = Get-ChildItem -Path $cacheDir -Filter "*.7z"
    foreach ($a in $archives) {
        Write-Host "Found archive: $($a.FullName)"
        $dest = Join-Path $cacheDir "winCodeSign-2.6.0"
        if (!(Test-Path $dest)) {
            New-Item -ItemType Directory -Path $dest -Force
        }
        # Extract only windows files (-r windows/*) or extract ignoring errors
        & $7za x $a.FullName "-o$dest" -y -xr!darwin -xr!linux
        Write-Host "Extracted to $dest (excluded darwin and linux symlinks)"
    }
}
