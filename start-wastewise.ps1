<#
.SYNOPSIS
    Starts WasteWise Backend (Spring Boot) and Frontend (Angular) locally.
#>
param(
    [string]$DbPort = "3307",
    [string]$JavaHome = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot",
    [string]$MavenBin = "C:\Users\User\tools\apache-maven-3.9.9\bin\mvn.cmd"
)

if (-not $env:DB_PASSWORD) {
    $securePwd = Read-Host -Prompt "Enter MySQL root password" -AsSecureString
    $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePwd)
    )
}

Write-Host "Starting WasteWise Backend on http://localhost:8080 (MySQL port $DbPort)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$JavaHome'; `$env:DB_PORT='$DbPort'; `$env:DB_PASSWORD='$($env:DB_PASSWORD)'; Set-Location 'd:\anu\wastewise-backend'; & '$MavenBin' spring-boot:run"

Write-Host "Starting WasteWise Frontend on http://localhost:4200..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'd:\anu\wastewise-frontend'; npx ng serve --port 4200 --open"
