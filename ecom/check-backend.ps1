Write-Host "🔍 Checking BeautyHub Backend..." -ForegroundColor Green
Write-Host ""

# Check if backend is running
Write-Host "1️⃣  Checking if port 8080 is open..." -ForegroundColor Yellow
try {
    $result = Test-NetConnection -ComputerName localhost -Port 8080 -WarningAction SilentlyContinue
    if ($result.TcpTestSucceeded) {
        Write-Host "✅ Port 8080 is open" -ForegroundColor Green
    } else {
        Write-Host "❌ Port 8080 is not responding" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Error checking port: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "2️⃣  Checking health endpoint..." -ForegroundColor Yellow
try {
    $health = Invoke-WebRequest -Uri "http://localhost:8080/api/health" -ErrorAction Stop
    if ($health.StatusCode -eq 200) {
        Write-Host "✅ Health endpoint: OK (200)" -ForegroundColor Green
        $healthData = $health.Content | ConvertFrom-Json
        Write-Host "   Status: $($healthData.status)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Health endpoint failed: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "3️⃣  Checking products endpoint..." -ForegroundColor Yellow
try {
    $products = Invoke-WebRequest -Uri "http://localhost:8080/api/products" -ErrorAction Stop
    if ($products.StatusCode -eq 200) {
        Write-Host "✅ Products endpoint: OK (200)" -ForegroundColor Green
        $count = ($products.Content | ConvertFrom-Json).Count
        Write-Host "   Products in DB: $count" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Products endpoint failed: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host "✅ All checks passed!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
