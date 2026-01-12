# Quick Setup Script for Darsak
Write-Host "=== Darsak Quick Setup ===" -ForegroundColor Green
Write-Host ""

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "Creating .env file..." -ForegroundColor Cyan
    
    Write-Host ""
    Write-Host "Please provide your database connection string:" -ForegroundColor Yellow
    Write-Host "Example: postgresql://user:password@host:5432/database" -ForegroundColor Gray
    Write-Host "Or use a cloud service like Supabase/Neon" -ForegroundColor Gray
    Write-Host ""
    
    $dbUrl = Read-Host "Database URL"
    
    if ([string]::IsNullOrWhiteSpace($dbUrl)) {
        Write-Host "Using default (you'll need to update .env later)" -ForegroundColor Yellow
        $dbUrl = "postgresql://postgres:password@localhost:5432/darsak"
    }
    
    # Generate random JWT secret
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
    Write-Host "✓ .env file already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "Setting up database..." -ForegroundColor Cyan
Write-Host "This will create all tables in your database" -ForegroundColor Gray
Write-Host ""

# Push database schema
npm run db:push

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Database tables created" -ForegroundColor Green
    Write-Host ""
    Write-Host "Creating admin user..." -ForegroundColor Cyan
    
    # Seed admin user
    npm run db:seed
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Admin user created" -ForegroundColor Green
    } else {
        Write-Host "⚠ Could not create admin user (check .env for ADMIN_EMAIL and ADMIN_PASSWORD)" -ForegroundColor Yellow
    }
} else {
    Write-Host "✗ Failed to create database tables" -ForegroundColor Red
    Write-Host "Please check your DATABASE_URL in .env file" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "=== Setup Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "To start the application:" -ForegroundColor Cyan
Write-Host "1. Run: npm run server:dev (in one terminal)" -ForegroundColor White
Write-Host "2. Run: npx expo start (in another terminal)" -ForegroundColor White
Write-Host ""
Write-Host "Or use: start-dev.bat" -ForegroundColor Yellow
Write-Host ""

