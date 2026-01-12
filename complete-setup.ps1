# Complete Setup Script for Darsak
Write-Host "=== Darsak Complete Setup ===" -ForegroundColor Green
Write-Host ""

# Step 1: Check .env
Write-Host "Step 1: Checking .env file..." -ForegroundColor Cyan
if (-not (Test-Path ".env")) {
    Write-Host "✗ .env file not found!" -ForegroundColor Red
    Write-Host "Creating .env file with default values..." -ForegroundColor Yellow
    
    $dbUrl = Read-Host "Enter your database connection string (or press Enter to use default)"
    if ([string]::IsNullOrWhiteSpace($dbUrl)) {
        $dbUrl = "postgresql://postgres:password@localhost:5432/darsak"
        Write-Host "Using default. You'll need to update it later." -ForegroundColor Yellow
    }
    
    $jwtSecret = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})
    
    $envContent = @"
DATABASE_URL=$dbUrl
EXPO_PUBLIC_DOMAIN=localhost:5000
PORT=5000
JWT_SECRET=$jwtSecret
ADMIN_EMAIL=admin@darsak.com
ADMIN_PASSWORD=admin123
NODE_ENV=development
"@
    
    $envContent | Out-File -FilePath ".env" -Encoding utf8
    Write-Host "✓ .env file created" -ForegroundColor Green
} else {
    Write-Host "✓ .env file exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "Step 2: Testing database connection..." -ForegroundColor Cyan
npm run db:push

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "✗ Database connection failed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please:" -ForegroundColor Yellow
    Write-Host "1. Set up a database (see setup-supabase.md for Supabase)" -ForegroundColor White
    Write-Host "2. Update DATABASE_URL in .env file" -ForegroundColor White
    Write-Host "3. Run this script again" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "✓ Database tables created successfully!" -ForegroundColor Green

Write-Host ""
Write-Host "Step 3: Creating admin user..." -ForegroundColor Cyan
npm run db:seed

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Admin user created successfully!" -ForegroundColor Green
} else {
    Write-Host "⚠ Could not create admin user" -ForegroundColor Yellow
    Write-Host "Check ADMIN_EMAIL and ADMIN_PASSWORD in .env" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Setup Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "To start the application:" -ForegroundColor Cyan
Write-Host "  Option 1: Run 'start-dev.bat'" -ForegroundColor White
Write-Host "  Option 2: Run these commands in separate terminals:" -ForegroundColor White
Write-Host "    Terminal 1: npm run server:dev" -ForegroundColor Gray
Write-Host "    Terminal 2: npx expo start" -ForegroundColor Gray
Write-Host ""

