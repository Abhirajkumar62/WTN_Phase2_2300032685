# Start the full Spring Boot backend locally on Windows (no Docker needed).
# Prerequisites: JDK 17+, Maven 3.9+, MySQL 8 running.
# Set your MySQL password first if it is not empty, e.g.:
#   $env:DB_USER="root"; $env:DB_PASSWORD="yourpassword"
# Then run:  .\scripts\run-all.ps1
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

if (-not $env:DB_HOST) { $env:DB_HOST = "localhost" }
if (-not $env:DB_PORT) { $env:DB_PORT = "3306" }
if (-not $env:DB_NAME) { $env:DB_NAME = "library_db" }
if (-not $env:DB_USER) { $env:DB_USER = "root" }
if (-not $env:DB_PASSWORD) { $env:DB_PASSWORD = "" }

if (-not (Test-Path "auth-service\target\auth-service.jar")) {
    Write-Host "Building backend with Maven (first run)..."
    mvn -DskipTests package
    if ($LASTEXITCODE -ne 0) { exit 1 }
}

$processes = @()
function Start-ServiceJar($name, $jar) {
    Write-Host "Starting $name..."
    $p = Start-Process java -ArgumentList "-jar", $jar -PassThru -NoNewWindow `
        -RedirectStandardOutput "logs-$name.log" -RedirectStandardError "logs-$name.err.log"
    $script:processes += $p
}
function Wait-Health($name, $port) {
    for ($i = 0; $i -lt 60; $i++) {
        try {
            Invoke-WebRequest -Uri "http://localhost:$port/health" -UseBasicParsing -TimeoutSec 2 | Out-Null
            Write-Host "$name is up on port $port"
            return $true
        } catch { Start-Sleep -Seconds 2 }
    }
    Write-Host "ERROR: $name did not start. Check logs-$name.log and logs-$name.err.log"
    return $false
}

try {
    Start-ServiceJar "auth-service" "auth-service\target\auth-service.jar"
    if (-not (Wait-Health "auth-service" 4001)) { throw "auth-service failed" }

    Start-ServiceJar "user-service" "user-service\target\user-service.jar"
    Start-ServiceJar "book-service" "book-service\target\book-service.jar"
    Start-ServiceJar "issue-service" "issue-service\target\issue-service.jar"
    Start-ServiceJar "fine-service" "fine-service\target\fine-service.jar"
    Start-ServiceJar "reservation-service" "reservation-service\target\reservation-service.jar"
    Start-ServiceJar "api-gateway" "api-gateway\target\api-gateway.jar"

    if (-not (Wait-Health "api-gateway" 4000)) { throw "api-gateway failed" }
    Write-Host ""
    Write-Host "Backend ready: http://localhost:4000/api  (health: http://localhost:4000/health)"
    Write-Host "Demo logins: admin@library.com/Admin@123 | student@library.com/Student@123"
    Write-Host "Press Ctrl+C to stop all services."
    while ($true) { Start-Sleep -Seconds 5 }
} finally {
    Write-Host "Stopping all services..."
    foreach ($p in $processes) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue }
}
