@echo off
setlocal
cd /d "%~dp0"

echo ===================================================
echo   Home Decor Furniture - Android Production APK Builder
echo ===================================================
echo.

echo [1/3] Checking Expo EAS CLI status...
call npx eas whoami >nul 2>&1
if %errorlevel% equ 0 goto :logged_in

echo.
echo [!] Expo account login required.
echo     Please enter your Expo email/username and password below.
echo     If you do not have an account, create one free at https://expo.dev
echo.
call npx eas login
if %errorlevel% neq 0 goto :login_failed

:logged_in
echo.
echo [2/3] Expo account verified. Initiating Production APK build...
echo       Profile: production-apk (Target: Standalone Android APK for testing)
echo.

set "EAS_NO_VCS=1"
set "EAS_SKIP_AUTO_FINGERPRINT=1"
call npx eas build --platform android --profile production-apk --wait
if %errorlevel% neq 0 goto :build_failed

echo.
echo ===================================================
echo [SUCCESS] APK built successfully!
echo Follow the Expo link above to download your .apk file
echo or scan the QR code to install directly on device.
echo ===================================================
goto :end

:login_failed
echo.
echo [X] Login was cancelled or failed. Cannot proceed with build.
goto :end

:build_failed
echo.
echo [!] Build ended with an issue. Please review the output above.
goto :end

:end
pause
