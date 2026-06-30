@echo off
echo ===================================================
echo Pushing Geo-Location Attendance App to GitHub...
echo ===================================================
echo.

:: Stage all changes
echo Staging files...
git add .
if %errorlevel% neq 0 (
    echo Error staging files. Make sure Git is installed and initialized.
    pause
    exit /b %errorlevel%
)

:: Prompt for commit message or use default
set /p commit_msg="Enter commit message [Press Enter for default 'Update Geo-Location Attendance App']: "
if "%commit_msg%"=="" set commit_msg=Update Geo-Location Attendance App

echo.
echo Committing files with message: "%commit_msg%"...
git commit -m "%commit_msg%"

:: Push to origin main
echo.
echo Pushing to GitHub (origin main)...
git push -u origin main
if %errorlevel% neq 0 (
    echo.
    echo Push failed. Trying with HTTPS if SSH failed...
    echo If this is your first time, you may need to authenticate.
    echo.
    git remote set-url origin https://github.com/boopathi011/Geo-Location.git
    git push -u origin main
)

echo.
echo ===================================================
echo Done! Press any key to close.
echo ===================================================
pause
