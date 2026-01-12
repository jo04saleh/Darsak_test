@echo off
echo Starting Darsak Application...
echo.

REM Set default environment variables
if not defined EXPO_PUBLIC_DOMAIN set EXPO_PUBLIC_DOMAIN=localhost:5000

echo Starting backend server in new window...
start "Darsak Server" cmd /k "set NODE_ENV=development && npx tsx server/index.ts"

timeout /t 3 /nobreak >nul

echo Starting Expo development server...
echo.
echo Press Ctrl+C to stop
echo.

npx expo start --clear

pause

