Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\Admin\.gemini\antigravity-ide\brain\fe1ad8d3-b6b1-45fd-a1e1-b1d779a18817\varina_icon_safe_centered_1792492361755.jpg"
$baseDir = "E:\varina\b2b-ecommerce-platform"

$src = New-Object System.Drawing.Bitmap $srcPath
$w = $src.Width
$h = $src.Height

# Create a clean full-bleed icon by removing the white bottom corners
$fullIcon = New-Object System.Drawing.Bitmap $w, $h
for ($y = 0; $y -lt $h; $y++) {
    for ($x = 0; $x -lt $w; $x++) {
        $p = $src.GetPixel($x, $y)
        # Check if white corner pixel
        if ($p.R -gt 210 -and $p.G -gt 210 -and $p.B -gt 210) {
            # Sample leather from 120px above
            $sampleY = [Math]::Max(0, $y - 140)
            $sampled = $src.GetPixel($x, $sampleY)
            if ($sampled.R -gt 200 -and $sampled.G -gt 200) {
                # If sample is also light, use deep dark leather color #171212
                $fullIcon.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, 23, 18, 18))
            } else {
                $fullIcon.SetPixel($x, $y, $sampled)
            }
        } else {
            $fullIcon.SetPixel($x, $y, $p)
        }
    }
}

# Verify corners
Write-Host "New Corner 0,0: $($fullIcon.GetPixel(0,0))"
Write-Host "New Corner 0,1023: $($fullIcon.GetPixel(0,1023))"
Write-Host "New Corner 1023,1023: $($fullIcon.GetPixel(1023,1023))"
Write-Host "New Corner 1023,0: $($fullIcon.GetPixel(1023,0))"

# Save full clean icon
$cleanIconPath = "C:\Users\Admin\.gemini\antigravity-ide\brain\fe1ad8d3-b6b1-45fd-a1e1-b1d779a18817\varina_clean_icon_full.png"
$fullIcon.Save($cleanIconPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved clean full icon to: $cleanIconPath"

# Create Android Adaptive Background (clean dark leather full canvas)
$bgBmp = New-Object System.Drawing.Bitmap $w, $h
$gBg = [System.Drawing.Graphics]::FromImage($bgBmp)
$gBg.Clear([System.Drawing.Color]::FromArgb(255, 23, 18, 18))
$gBg.Dispose()

# Also create foreground (transparent canvas with ONLY the gold emblem)
$fgBmp = New-Object System.Drawing.Bitmap $w, $h
for ($y = 0; $y -lt $h; $y++) {
    for ($x = 0; $x -lt $w; $x++) {
        $p = $fullIcon.GetPixel($x, $y)
        # Check if gold/metallic pixel: R > 110, G > 85, brightness > 60
        $brightness = ($p.R + $p.G + $p.B) / 3.0
        $isGold = ($p.R -gt 110 -and $p.G -gt 85 -and ($p.R - $p.B) -gt 18)
        
        if ($isGold -and $brightness -gt 70) {
            $fgBmp.SetPixel($x, $y, $p)
        } elseif ($brightness -gt 55 -and ($p.R - $p.B) -gt 12) {
            $alpha = [int](($brightness - 55) / 25.0 * 255)
            if ($alpha -gt 255) { $alpha = 255 }
            if ($alpha -lt 0) { $alpha = 0 }
            $fgBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $p.R, $p.G, $p.B))
        } else {
            $fgBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        }
    }
}
$cleanFgPath = "C:\Users\Admin\.gemini\antigravity-ide\brain\fe1ad8d3-b6b1-45fd-a1e1-b1d779a18817\varina_clean_fg.png"
$fgBmp.Save($cleanFgPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved clean adaptive foreground to: $cleanFgPath"

# Helper function to resize and save
function Resize-And-Save($source, $width, $height, $targetFile) {
    $parent = Split-Path $targetFile -Parent
    if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
    $b = New-Object System.Drawing.Bitmap $width, $height
    $g = [System.Drawing.Graphics]::FromImage($b)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.DrawImage($source, 0, 0, $width, $height)
    $g.Dispose()
    $b.Save($targetFile, [System.Drawing.Imaging.ImageFormat]::Png)
    $b.Dispose()
    Write-Host "Saved: $targetFile ($width x $height)"
}

function Save-Ico($source, $size, $targetFile) {
    $parent = Split-Path $targetFile -Parent
    if (-not (Test-Path $parent)) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
    $b = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($b)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($source, 0, 0, $size, $size)
    $g.Dispose()
    $hIcon = $b.GetHicon()
    $icon = [System.Drawing.Icon]::FromHandle($hIcon)
    $fs = New-Object System.IO.FileStream $targetFile, ([System.IO.FileMode]::Create)
    $icon.Save($fs)
    $fs.Close()
    $b.Dispose()
    Write-Host "Saved ICO: $targetFile ($size x $size)"
}

# Distribute to all targets:
# 1. Mobile
Resize-And-Save $fullIcon 1024 1024 "$baseDir\apps\mobile\assets\images\icon.png"
Resize-And-Save $fgBmp 1024 1024 "$baseDir\apps\mobile\assets\images\android-icon-foreground.png"
Resize-And-Save $bgBmp 1024 1024 "$baseDir\apps\mobile\assets\images\android-icon-background.png"
Resize-And-Save $fgBmp 1024 1024 "$baseDir\apps\mobile\assets\images\splash-icon.png"
Resize-And-Save $fullIcon 64 64 "$baseDir\apps\mobile\assets\images\favicon.png"

# Save gold emblem for mobile & storefront preloader
Resize-And-Save $fgBmp 512 512 "$baseDir\apps\mobile\assets\images\varina-gold-emblem.png"
Resize-And-Save $fgBmp 512 512 "$baseDir\apps\storefront\public\images\varina-gold-emblem.png"

# 2. Storefront
Resize-And-Save $fullIcon 1024 1024 "$baseDir\apps\storefront\public\varina-app-icon.png"
Resize-And-Save $fullIcon 180 180 "$baseDir\apps\storefront\public\apple-touch-icon.png"
Resize-And-Save $fullIcon 64 64 "$baseDir\apps\storefront\public\favicon.png"
Resize-And-Save $fullIcon 64 64 "$baseDir\apps\storefront\public\varina-favicon.png"
Save-Ico $fullIcon 64 "$baseDir\apps\storefront\app\favicon.ico"
Resize-And-Save $fullIcon 1024 1024 "$baseDir\apps\storefront\ios\App\App\Assets.xcassets\AppIcon.appiconset\AppIcon-512@2x.png"

# 3. Desktop
Resize-And-Save $fullIcon 512 512 "$baseDir\apps\desktop\assets\icon.png"
Save-Ico $fullIcon 256 "$baseDir\apps\desktop\assets\icon.ico"

# 4. Admin
Resize-And-Save $fullIcon 180 180 "$baseDir\apps\admin\public\apple-touch-icon.png"
Resize-And-Save $fullIcon 64 64 "$baseDir\apps\admin\public\favicon.png"
Resize-And-Save $fullIcon 64 64 "$baseDir\apps\admin\public\varina-favicon.png"

$src.Dispose()
$fullIcon.Dispose()
$bgBmp.Dispose()
$fgBmp.Dispose()
Write-Host "ALL PERFECT ICONS AND PRELOADER EMBLEMS APPLIED!"
