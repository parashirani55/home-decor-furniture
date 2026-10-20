Add-Type -AssemblyName System.Drawing

$sourcePath = "C:\Users\Admin\.gemini\antigravity-ide\brain\fe1ad8d3-b6b1-45fd-a1e1-b1d779a18817\varina_exact_logo_icon_1792484356625.jpg"
$baseDir = "E:\varina\b2b-ecommerce-platform"

if (-not (Test-Path $sourcePath)) {
    Write-Error "Source image not found: $sourcePath"
    exit 1
}

$srcImg = [System.Drawing.Image]::FromFile($sourcePath)

function Save-ResizedImage($width, $height, $targetFile) {
    $parent = Split-Path $targetFile -Parent
    if (-not (Test-Path $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    
    $bmp = New-Object System.Drawing.Bitmap $width, $height
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    
    $g.DrawImage($srcImg, 0, 0, $width, $height)
    $g.Dispose()
    
    # Save as PNG
    $bmp.Save($targetFile, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "Created: $targetFile (${width}x${height})"
}

function Save-IcoImage($size, $targetFile) {
    $parent = Split-Path $targetFile -Parent
    if (-not (Test-Path $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    
    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($srcImg, 0, 0, $size, $size)
    $g.Dispose()
    
    $hIcon = $bmp.GetHicon()
    $icon = [System.Drawing.Icon]::FromHandle($hIcon)
    
    $fs = New-Object System.IO.FileStream $targetFile, ([System.IO.FileMode]::Create)
    $icon.Save($fs)
    $fs.Close()
    $bmp.Dispose()
    Write-Host "Created ICO: $targetFile (${size}x${size})"
}

# 1. Mobile (Expo / React Native)
Save-ResizedImage 1024 1024 "$baseDir\apps\mobile\assets\images\icon.png"
Save-ResizedImage 1024 1024 "$baseDir\apps\mobile\assets\images\android-icon-foreground.png"
Save-ResizedImage 1024 1024 "$baseDir\apps\mobile\assets\images\splash-icon.png"
Save-ResizedImage 64 64 "$baseDir\apps\mobile\assets\images\favicon.png"

# 2. Desktop (Electron)
Save-ResizedImage 512 512 "$baseDir\apps\desktop\assets\icon.png"
Save-IcoImage 256 "$baseDir\apps\desktop\assets\icon.ico"

# 3. Storefront (Web & iOS Capacitor)
Save-ResizedImage 1024 1024 "$baseDir\apps\storefront\ios\App\App\Assets.xcassets\AppIcon.appiconset\AppIcon-512@2x.png"
Save-ResizedImage 180 180 "$baseDir\apps\storefront\public\apple-touch-icon.png"
Save-ResizedImage 64 64 "$baseDir\apps\storefront\public\favicon.png"
Save-ResizedImage 64 64 "$baseDir\apps\storefront\public\varina-favicon.png"
Save-IcoImage 64 "$baseDir\apps\storefront\app\favicon.ico"

# 4. Admin
Save-ResizedImage 180 180 "$baseDir\apps\admin\public\apple-touch-icon.png"
Save-ResizedImage 64 64 "$baseDir\apps\admin\public\favicon.png"
Save-ResizedImage 64 64 "$baseDir\apps\admin\public\varina-favicon.png"

$srcImg.Dispose()
Write-Host "All application icons successfully updated!"
