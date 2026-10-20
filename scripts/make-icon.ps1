Add-Type -AssemblyName System.Drawing
$srcPath = "e:\varina\b2b-ecommerce-platform\apps\storefront\ios\App\App\Assets.xcassets\AppIcon.appiconset\AppIcon-512@2x.png"
$dstPath = "e:\varina\b2b-ecommerce-platform\apps\desktop\assets\icon.ico"

$img = [System.Drawing.Image]::FromFile($srcPath)
$bmp = New-Object System.Drawing.Bitmap 256, 256
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($img, 0, 0, 256, 256)
$g.Dispose()
$img.Dispose()

$hIcon = $bmp.GetHicon()
$icon = [System.Drawing.Icon]::FromHandle($hIcon)

$fs = New-Object System.IO.FileStream $dstPath, ([System.IO.FileMode]::Create)
$icon.Save($fs)
$fs.Close()
$bmp.Dispose()

Write-Output "Successfully generated 256x256 icon.ico at $dstPath"
