Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\Admin\.gemini\antigravity-ide\brain\fe1ad8d3-b6b1-45fd-a1e1-b1d779a18817\varina_app_icon_v2_1792491173606.jpg"
$src = New-Object System.Drawing.Bitmap $srcPath

# 1. Create a 1024x1024 solid dark leather canvas (#171212)
$darkBg = [System.Drawing.Color]::FromArgb(255, 23, 18, 18)
$finalIcon = New-Object System.Drawing.Bitmap 1024, 1024
$g = [System.Drawing.Graphics]::FromImage($finalIcon)
$g.Clear($darkBg)

# Draw central leather patch from source (excluding the white corners)
# Central leather is pristine from (100, 100) to (924, 924)
$srcRect = New-Object System.Drawing.Rectangle 100, 100, 824, 824
$destRect = New-Object System.Drawing.Rectangle 0, 0, 1024, 1024
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($src, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()

# Now extract the gold emblem with transparency
# Emblem bounds: X: 196..828, Y: 268..754
$emblemW = 828 - 196
$emblemH = 754 - 268

$emblemBmp = New-Object System.Drawing.Bitmap $emblemW, $emblemH
for ($y = 0; $y -lt $emblemH; $y++) {
    for ($x = 0; $x -lt $emblemW; $x++) {
        $p = $src.GetPixel(196 + $x, 268 + $y)
        # In the emblem region, leather background is dark (R < 80, G < 70, B < 65)
        # Gold is bright (R > 115, G > 90)
        # Compute alpha based on distance from dark leather
        $brightness = ($p.R + $p.G + $p.B) / 3.0
        if ($brightness -lt 55) {
            $emblemBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        } elseif ($brightness -lt 85) {
            $alpha = [int](($brightness - 55) / 30.0 * 255)
            if ($alpha -gt 255) { $alpha = 255 }
            if ($alpha -lt 0) { $alpha = 0 }
            $emblemBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $p.R, $p.G, $p.B))
        } else {
            $emblemBmp.SetPixel($x, $y, $p)
        }
    }
}

# Now save the extracted emblem as transparent PNG for preloader
$emblemPath = "C:\Users\Admin\.gemini\antigravity-ide\brain\fe1ad8d3-b6b1-45fd-a1e1-b1d779a18817\varina-gold-emblem.png"
$emblemBmp.Save($emblemPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved extracted emblem to: $emblemPath"

# Now build the safe-area spaced icon:
# Target width = 490px, height = 376px (scaled by 0.775)
$targetW = [int]($emblemW * 0.775)
$targetH = [int]($emblemH * 0.775)
$targetX = [int]((1024 - $targetW) / 2)
$targetY = [int]((1024 - $targetH) / 2)

# Full icon with dark leather edge-to-edge
$safeIcon = New-Object System.Drawing.Bitmap 1024, 1024
$gSafe = [System.Drawing.Graphics]::FromImage($safeIcon)
$gSafe.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gSafe.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality

# Background: stretch the dark leather texture without white corners
$gSafe.DrawImage($finalIcon, 0, 0, 1024, 1024)

# Foreground: draw the scaled emblem in the center with safe margins
$destEmblem = New-Object System.Drawing.Rectangle $targetX, $targetY, $targetW, $targetH
$gSafe.DrawImage($emblemBmp, $destEmblem)
$gSafe.Dispose()

$safeIconPath = "C:\Users\Admin\.gemini\antigravity-ide\brain\fe1ad8d3-b6b1-45fd-a1e1-b1d779a18817\varina_safe_icon.png"
$safeIcon.Save($safeIconPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved safe-area icon to: $safeIconPath"

# Android adaptive foreground (transparent with centered emblem)
$adaptiveFg = New-Object System.Drawing.Bitmap 1024, 1024
$gFg = [System.Drawing.Graphics]::FromImage($adaptiveFg)
$gFg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gFg.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$gFg.DrawImage($emblemBmp, $destEmblem)
$gFg.Dispose()

$adaptiveFgPath = "C:\Users\Admin\.gemini\antigravity-ide\brain\fe1ad8d3-b6b1-45fd-a1e1-b1d779a18817\varina_adaptive_fg.png"
$adaptiveFg.Save($adaptiveFgPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved adaptive foreground to: $adaptiveFgPath"

$src.Dispose()
$finalIcon.Dispose()
$emblemBmp.Dispose()
$safeIcon.Dispose()
$adaptiveFg.Dispose()
