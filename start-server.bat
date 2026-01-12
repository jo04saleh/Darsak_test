@echo off
echo Starting Darsak Backend Server...
echo.
echo Make sure you have:
echo 1. Database configured in .env file
echo 2. Run: npm run db:push (to create tables)
echo 3. Run: npm run db:seed (to create admin user)
echo.
pause

echo.
echo Starting server...
set NODE_ENV=development
npx tsx server/index.ts

pause

