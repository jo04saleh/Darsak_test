# Script to start the development server and Expo
Write-Host "Starting Darsak Application..." -ForegroundColor Green

# Check if .env file exists
if (-not (Test-Path ".env")) {
    Write-Host "Warning: .env file not found. Creating .env.example..." -ForegroundColor Yellow
    Write-Host "You may need to set DATABASE_URL and EXPO_PUBLIC_DOMAIN" -ForegroundColor Yellow
}

# Set default environment variables if not set
if (-not $env:DATABASE_URL) {
    Write-Host "DATABASE_URL not set. Server may not start properly." -ForegroundColor Yellow
    Write-Host "Set it in .env file or as environment variable" -ForegroundColor Yellow
}

if (-not $env:EXPO_PUBLIC_DOMAIN) {
    $env:EXPO_PUBLIC_DOMAIN = "localhost:5000"
    Write-Host "Using default EXPO_PUBLIC_DOMAIN: $env:EXPO_PUBLIC_DOMAIN" -ForegroundColor Cyan
}

# Start server in background
Write-Host "`nStarting backend server..." -ForegroundColor Cyan
$serverJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    $env:NODE_ENV = "development"
    npx tsx server/index.ts
}

# Wait a bit for server to start
Start-Sleep -Seconds 3

# Start Expo
Write-Host "Starting Expo development server..." -ForegroundColor Cyan
Write-Host "`nPress Ctrl+C to stop both servers`n" -ForegroundColor Yellow

# Start Expo in foreground so user can see output
npx expo start --clear

# Cleanup: Stop server job when Expo stops
Stop-Job $serverJob
Remove-Job $serverJob

