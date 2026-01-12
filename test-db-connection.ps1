# Test Database Connection Script
Write-Host "=== Testing Database Connection ===" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "✗ .env file not found!" -ForegroundColor Red
    Write-Host "Please create .env file first" -ForegroundColor Yellow
    exit 1
}

# Try to read DATABASE_URL (we can't read .env directly if it's gitignored, so we'll test by running db:push)
Write-Host "Attempting to connect to database..." -ForegroundColor Yellow
Write-Host ""

# Try to push schema (this will test the connection)
npm run db:push

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Database connection successful!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next step: Run 'npm run db:seed' to create admin user" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "✗ Database connection failed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Possible issues:" -ForegroundColor Yellow
    Write-Host "1. DATABASE_URL in .env is incorrect" -ForegroundColor White
    Write-Host "2. Database server is not running (if local)" -ForegroundColor White
    Write-Host "3. Firewall blocking connection (if cloud)" -ForegroundColor White
    Write-Host "4. Wrong password in connection string" -ForegroundColor White
    Write-Host ""
    Write-Host "Check setup-supabase.md for help setting up Supabase" -ForegroundColor Cyan
}

