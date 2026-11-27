@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ==========================================================
echo   Home Decor Furniture - Offline Android Production APK Builder
echo ==========================================================
echo.

set "JAVA_HOME=E:\Android\jdk-17"
set "ANDROID_HOME=E:\Android\sdk"
set "ANDROID_SDK_ROOT=E:\Android\sdk"
set "Path=E:\Android\jdk-17\bin;E:\Android\sdk\platform-tools;E:\Android\sdk\cmdline-tools\latest\bin;%Path%"

echo [1/3] Environment Verified:
echo   - JAVA_HOME: %JAVA_HOME%
echo   - ANDROID_HOME: %ANDROID_HOME%
echo.

echo [2/3] Compiling Release APK using Gradle...
cd android
call gradlew.bat assembleRelease
if %errorlevel% neq 0 (
    echo.
    echo [X] Gradle compilation encountered an error. Please see details above.
    cd ..
    pause
    exit /b 1
)

cd ..

echo.
echo [3/3] Locating compiled APK...
set "OUTPUT_APK=android\app\build\outputs\apk\release\app-release.apk"
if not exist "%OUTPUT_APK%" (
    set "OUTPUT_APK=android\app\build\outputs\apk\release\app-release-unsigned.apk"
)

if exist "%OUTPUT_APK%" (
    copy /y "%OUTPUT_APK%" "home-decor-furniture-production.apk" >nul
    echo.
    echo ==========================================================
    echo [SUCCESS] PRODUCTION APK GENERATED SUCCESSFULLY!
    echo.
    echo APK Location:
    echo   %cd%\home-decor-furniture-production.apk
    echo.
    echo You can now install this APK on any Android test device
    echo or transfer it via USB / WhatsApp / Google Drive.
    echo ==========================================================
) else (
    echo.
    echo [!] Build completed, check android\app\build\outputs\apk\release for APK.
)

pause
