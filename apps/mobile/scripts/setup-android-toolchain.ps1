# setup-android-toolchain.ps1
$ErrorActionPreference = "Stop"

Write-Host "=================================================" -ForegroundColor Cyan
Write-Host " Setting up Android Offline Build Toolchain" -ForegroundColor Cyan
Write-Host " Target Location: E:\Android" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan

$baseDir = "E:\Android"
$jdkZip = "$baseDir\jdk17.zip"
$jdkDir = "$baseDir\jdk-17"
$sdkZip = "$baseDir\cmdline-tools.zip"
$sdkDir = "$baseDir\sdk"

if (!(Test-Path $baseDir)) {
    New-Item -ItemType Directory -Path $baseDir -Force | Out-Null
}

# 1. Download & Extract OpenJDK 17
if (!(Test-Path "$jdkDir\bin\java.exe")) {
    Write-Host "`n[1/4] Downloading Microsoft OpenJDK 17..." -ForegroundColor Yellow
    $jdkUrl = "https://download.visualstudio.microsoft.com/download/pr/58dca6c6-c3c9-4daa-8e17-b7d0df501afc/667a0e2c93e1aab8df0707a31c42d190/microsoft-jdk-17.0.12-windows-x64.zip"
    curl.exe -L -o $jdkZip $jdkUrl --progress-bar

    Write-Host "Extracting OpenJDK 17..." -ForegroundColor Yellow
    Expand-Archive -Path $jdkZip -DestinationPath $baseDir -Force
    Remove-Item $jdkZip -Force

    # The zip typically contains a folder like jdk-17.0.12+7
    $extractedJdk = Get-ChildItem -Path $baseDir -Directory | Where-Object { $_.Name -like "jdk*" -and $_.Name -ne "jdk-17" } | Select-Object -First 1
    if ($extractedJdk) {
        Rename-Item -Path $extractedJdk.FullName -NewName "jdk-17"
    }
}
Write-Host "[OK] OpenJDK 17 ready at $jdkDir" -ForegroundColor Green

# Set session Java
$env:JAVA_HOME = $jdkDir
$env:Path = "$jdkDir\bin;" + $env:Path

# Verify Java
& "$jdkDir\bin\java.exe" -version

# 2. Download & Extract Android Command-Line Tools
$cmdlineLatest = "$sdkDir\cmdline-tools\latest"
if (!(Test-Path "$cmdlineLatest\bin\sdkmanager.bat")) {
    Write-Host "`n[2/4] Downloading Android SDK Command-Line Tools..." -ForegroundColor Yellow
    $sdkUrl = "https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip"
    curl.exe -L -o $sdkZip $sdkUrl --progress-bar

    Write-Host "Extracting Command-Line Tools..." -ForegroundColor Yellow
    $tempTools = "$baseDir\temp_tools"
    Expand-Archive -Path $sdkZip -DestinationPath $tempTools -Force
    Remove-Item $sdkZip -Force

    New-Item -ItemType Directory -Path "$sdkDir\cmdline-tools" -Force | Out-Null
    if (Test-Path $cmdlineLatest) {
        Remove-Item $cmdlineLatest -Recurse -Force
    }
    Move-Item -Path "$tempTools\cmdline-tools" -Destination $cmdlineLatest
    Remove-Item $tempTools -Recurse -Force -ErrorAction SilentlyContinue
}
Write-Host "[OK] Android Command-Line Tools ready at $cmdlineLatest" -ForegroundColor Green

# Set SDK session env
$env:ANDROID_HOME = $sdkDir
$env:ANDROID_SDK_ROOT = $sdkDir
$env:Path = "$cmdlineLatest\bin;$sdkDir\platform-tools;" + $env:Path

# 3. Accept Licenses & Install SDK Packages
Write-Host "`n[3/4] Accepting Android Licenses..." -ForegroundColor Yellow
$sdkmanager = "$cmdlineLatest\bin\sdkmanager.bat"
$yesInput = ("y`n" * 20)
$yesInput | & $sdkmanager --licenses --sdk_root=$sdkDir | Out-Null

Write-Host "Installing platform-tools, platforms;android-35, and build-tools;35.0.0..." -ForegroundColor Yellow
& $sdkmanager "platform-tools" "platforms;android-35" "build-tools;35.0.0" --sdk_root=$sdkDir

# 4. Set Permanent User Environment Variables
Write-Host "`n[4/4] Setting Environment Variables for User..." -ForegroundColor Yellow
[Environment]::SetEnvironmentVariable("JAVA_HOME", $jdkDir, "User")
[Environment]::SetEnvironmentVariable("ANDROID_HOME", $sdkDir, "User")
[Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", $sdkDir, "User")

$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$entriesToAdd = @("$jdkDir\bin", "$sdkDir\platform-tools", "$cmdlineLatest\bin")
foreach ($entry in $entriesToAdd) {
    if ($userPath -notlike "*$entry*") {
        $userPath = "$entry;$userPath"
    }
}
[Environment]::SetEnvironmentVariable("Path", $userPath, "User")

Write-Host "`n=================================================" -ForegroundColor Green
Write-Host " Android Offline Toolchain Setup Complete!" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Green
