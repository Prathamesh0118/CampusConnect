@echo off
title CampusConnect - Development Server

echo ========================================
echo   Starting CampusConnect Development
echo ========================================
echo.

:: Start backend server
echo [1/2] Starting Backend Server (port 4000)...
cd /d "%~dp0backend"
start "CampusConnect-Backend" cmd /c "npm run dev"
echo       Backend starting in new window...
echo.

:: Wait a moment for backend to initialize
timeout /t 3 /nobreak >nul

:: Start frontend server
echo [2/2] Starting Frontend Server (port 5173)...
cd /d "%~dp0frontend"
start "CampusConnect-Frontend" cmd /c "npm run dev"
echo       Frontend starting in new window...
echo.

echo ========================================
echo   Both servers are starting up!
echo   Backend:  http://localhost:4000
echo   Frontend: http://localhost:5173
echo ========================================
echo.
echo Close this window to keep both servers running,
echo or close each server window individually.
pause >nul