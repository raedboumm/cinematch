@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo ==============================================
echo   CineMatch - install, build, push and launch
echo ==============================================
echo.

where node >nul 2>nul || (echo [X] Node.js is not installed. Get it from https://nodejs.org then run this again. & pause & exit /b 1)
where git  >nul 2>nul || (echo [X] Git is not installed. Get it from https://git-scm.com then run this again. & pause & exit /b 1)

echo [1/3] Installing packages (first time takes a few minutes)...
call npm install > install-log.txt 2>&1
if errorlevel 1 (echo [X] npm install failed - see install-log.txt) else (echo [OK] packages installed)

echo [2/3] Building the app...
call npm run build > build-log.txt 2>&1
if errorlevel 1 (echo [!] Build has errors - see build-log.txt. Pushing anyway.) else (echo [OK] build succeeded)

echo [3/3] Pushing to GitHub...
if not exist .git git init >nul
git config user.name  >nul 2>nul || git config user.name "raedboumm"
git config user.email >nul 2>nul || git config user.email "raedboumm@users.noreply.github.com"
git add -A
git commit -q -m "CineMatch: Ionic React movie app with TMDB, Firebase, matching, chat, reviews, admin and 3D animations" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -m "Claude-Session: https://claude.ai/code/session_012f1VqhkrdGmQH6KmpC963y"
git branch -M main
git remote remove origin >nul 2>nul
git remote add origin https://github.com/raedboumm/cinematch.git
git push -u origin main
if errorlevel 1 (
  echo [X] Push failed. If a GitHub sign-in window opened, sign in and run this file again.
) else (
  echo.
  echo [OK] DONE  ->  https://github.com/raedboumm/cinematch
)
echo.
echo [4/4] Launching the app at http://localhost:8100 ...
echo       (keep this window open; close it to stop the app)
start "" http://localhost:8100
call npm run dev
pause
