# Setup script for Darsak Application
Write-Host "=== Darsak Database Setup ===" -ForegroundColor Green
Write-Host ""

# Check if .env exists
if (Test-Path ".env") {
    Write-Host "✓ .env file already exists" -ForegroundColor Green
    $overwrite = Read-Host "Do you want to overwrite it? (y/n)"
    if ($overwrite -ne "y") {
        Write-Host "Keeping existing .env file" -ForegroundColor Yellow
        exit
    }
}

Write-Host "Creating .env file from template..." -ForegroundColor Cyan

# Read template
$template = Get-Content ".env.template" -Raw

# Get database URL
Write-Host ""
Write-Host "Database Configuration:" -ForegroundColor Yellow
Write-Host "1. Local PostgreSQL (if installed)"
Write-Host "2. Supabase (cloud, free)"
Write-Host "3. Neon (cloud, free)"
Write-Host "4. Railway (cloud, free)"
Write-Host "5. Enter custom connection string"
Write-Host ""
$dbChoice = Read-Host "Choose option (1-5)"

$dbUrl = ""
switch ($dbChoice) {
    "1" {
        $username = Read-Host "PostgreSQL username (default: postgres)"
        if ([string]::IsNullOrWhiteSpace($username)) { $username = "postgres" }
        $password = Read-Host "PostgreSQL password" -AsSecureString
        $passwordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))
        $dbName = Read-Host "Database name (default: darsak)"
        if ([string]::IsNullOrWhiteSpace($dbName)) { $dbName = "darsak" }
        $dbUrl = "postgresql://${username}:${passwordPlain}@localhost:5432/${dbName}"
    }
    "2" {
        Write-Host "Go to https://supabase.com and create a project" -ForegroundColor Yellow
        Write-Host "Then copy the connection string from Settings > Database" -ForegroundColor Yellow
        $dbUrl = Read-Host "Paste your Supabase connection string"
    }
    "3" {
        Write-Host "Go to https://neon.tech and create a project" -ForegroundColor Yellow
        $dbUrl = Read-Host "Paste your Neon connection string"
    }
    "4" {
        Write-Host "Go to https://railway.app and create a PostgreSQL database" -ForegroundColor Yellow
        $dbUrl = Read-Host "Paste your Railway connection string"
    }
    "5" {
        $dbUrl = Read-Host "Enter your PostgreSQL connection string"
    }
    default {
        Write-Host "Invalid choice. Using default local configuration." -ForegroundColor Red
        $dbUrl = "postgresql://postgres:password@localhost:5432/darsak"
    }
}

# Get admin credentials
Write-Host ""
Write-Host "Admin User Configuration:" -ForegroundColor Yellow
$adminEmail = Read-Host "Admin email (default: admin@darsak.com)"
if ([string]::IsNullOrWhiteSpace($adminEmail)) { $adminEmail = "admin@darsak.com" }

$adminPassword = Read-Host "Admin password (default: admin123)" -AsSecureString
$adminPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($adminPassword))
if ([string]::IsNullOrWhiteSpace($adminPasswordPlain)) { $adminPasswordPlain = "admin123" }

# Generate JWT secret
$jwtSecret = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})

# Replace placeholders
$envContent = $template -replace "DATABASE_URL=.*", "DATABASE_URL=$dbUrl"
$envContent = $envContent -replace "ADMIN_EMAIL=.*", "ADMIN_EMAIL=$adminEmail"
$envContent = $envContent -replace "ADMIN_PASSWORD=.*", "ADMIN_PASSWORD=$adminPasswordPlain"
$envContent = $envContent -replace "JWT_SECRET=.*", "JWT_SECRET=$jwtSecret"

# Write .env file
$envContent | Out-File -FilePath ".env" -Encoding utf8 -NoNewline

Write-Host ""
Write-Host "✓ .env file created successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Make sure your database is accessible"
Write-Host "2. Run: npm run db:push (to create database tables)"
Write-Host "3. Run: npm run db:seed (to create admin user)"
Write-Host "4. Run: npm run server:dev (to start backend)"
Write-Host "5. Run: npx expo start (to start frontend)"
Write-Host ""

