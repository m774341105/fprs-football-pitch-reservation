Write-Host "=== FPRS Full-Stack Local Launcher (Backend + Frontend) ===" -ForegroundColor Cyan

$root = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $root "backend"
$frontendDir = Join-Path $root "frontend"

if (-not (Test-Path (Join-Path $backendDir ".env"))) {
    Copy-Item (Join-Path $backendDir ".env.example") (Join-Path $backendDir ".env")
    Write-Host "Created backend/.env from .env.example — make sure DATABASE_URL points to your PostgreSQL server!" -ForegroundColor Yellow
}

if (-not (Test-Path (Join-Path $frontendDir ".env"))) {
    Copy-Item (Join-Path $frontendDir ".env.example") (Join-Path $frontendDir ".env")
    Write-Host "Created frontend/.env from .env.example (VITE_API_BASE_URL=http://localhost:4000/api)" -ForegroundColor Yellow
}

Write-Host "1) Generating Prisma Client..." -ForegroundColor Green
Push-Location $backendDir
npx.cmd prisma generate
Pop-Location

Write-Host "2) Launching NestJS Backend on http://localhost:4000/api ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; npm.cmd run start:dev"

Write-Host "3) Launching React Frontend on http://localhost:5173 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendDir'; npm.cmd run dev"

Write-Host "`nBoth servers launched! Open http://localhost:5173 and http://localhost:4000/api/docs" -ForegroundColor Cyan
