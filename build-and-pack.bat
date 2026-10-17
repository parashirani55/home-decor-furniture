@echo off
echo ========================================================
echo   Varina Furniture - 1-Click Production Builder ^& Packager
echo   Target Domain: http://shop.varinafurniture.in/
echo ========================================================
echo.

cd /d "%~dp0"

echo [1/4] Building Backend API...
cd apps\backend
call npm run build
if %errorlevel% neq 0 (
  echo Error: Backend build failed!
  pause
  exit /b %errorlevel%
)
cd ..\..

echo [2/4] Building Admin Dashboard...
cd apps\admin
call npm run build
if %errorlevel% neq 0 (
  echo Error: Admin build failed!
  pause
  exit /b %errorlevel%
)
cd ..\..

echo [3/4] Building Storefront...
cd apps\storefront
call npm run build
if %errorlevel% neq 0 (
  echo Error: Storefront build failed!
  pause
  exit /b %errorlevel%
)
cd ..\..

echo [4/5] Generating Complete Database SQL with Full Catalogue...
node scripts\generate-complete-sql.cjs
if %errorlevel% neq 0 (
  echo Error: Database SQL generation failed!
  pause
  exit /b %errorlevel%
)

echo [5/5] Creating cPanel Upload ZIP Package...
node package-cpanel.js

echo.
echo ========================================================
echo   DONE! Upload "varina-cpanel-deploy.zip" to your cPanel!
echo ========================================================
pause
