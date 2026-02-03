# setup-iis.ps1
# PowerShell script to set up IIS for the Product Manager application

Write-Host "========================================" -ForegroundColor Green
Write-Host "Product Manager IIS Setup Script" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Check if running as administrator
if (-NOT ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Host "ERROR: This script must be run as Administrator!" -ForegroundColor Red
    Write-Host "Please right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    pause
    exit
}

# Install IIS and required features
Write-Host "Step 1: Installing IIS and required features..." -ForegroundColor Cyan
try {
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServerRole -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServer -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-CommonHttpFeatures -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-HttpErrors -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-ApplicationDevelopment -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-HealthAndDiagnostics -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-HttpLogging -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-Security -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-RequestFiltering -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-Performance -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServerManagementTools -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-ManagementConsole -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-StaticContent -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-DefaultDocument -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-DirectoryBrowsing -All -NoRestart
    Enable-WindowsOptionalFeature -Online -FeatureName IIS-HttpRedirect -All -NoRestart
    Write-Host "IIS features installed successfully!" -ForegroundColor Green
} catch {
    Write-Host "Warning: Some IIS features may already be installed" -ForegroundColor Yellow
}
Write-Host ""

# Check if Node.js is installed
Write-Host "Step 2: Checking Node.js installation..." -ForegroundColor Cyan
$nodeVersion = node --version 2>$null
if ($nodeVersion) {
    Write-Host "Node.js is installed: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "WARNING: Node.js is not installed!" -ForegroundColor Yellow
    Write-Host "Please download and install Node.js from: https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "After installing Node.js, run this script again." -ForegroundColor Yellow
    pause
    exit
}
Write-Host ""

# Check if iisnode is installed
Write-Host "Step 3: Checking iisnode installation..." -ForegroundColor Cyan
$iisnodeInstalled = Test-Path "C:\Program Files\iisnode\iisnode.dll"
if (-not $iisnodeInstalled) {
    Write-Host "WARNING: iisnode is not installed!" -ForegroundColor Yellow
    Write-Host "Please download and install iisnode from:" -ForegroundColor Yellow
    Write-Host "https://github.com/azure/iisnode/releases" -ForegroundColor Yellow
    Write-Host "Download the x64 version for your Node.js version" -ForegroundColor Yellow
    Write-Host "After installing iisnode, run this script again." -ForegroundColor Yellow
    pause
    exit
} else {
    Write-Host "iisnode is installed!" -ForegroundColor Green
}
Write-Host ""

# Get the current directory
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendPath = Join-Path $scriptPath "backend"
$frontendPath = Join-Path $scriptPath "frontend"
$frontendDistPath = Join-Path $frontendPath "dist"

# Install backend dependencies
Write-Host "Step 4: Installing backend dependencies..." -ForegroundColor Cyan
Set-Location $backendPath
if (Test-Path "package.json") {
    npm install --production
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Backend dependencies installed!" -ForegroundColor Green
    } else {
        Write-Host "ERROR: Failed to install backend dependencies!" -ForegroundColor Red
        pause
        exit
    }
} else {
    Write-Host "ERROR: backend/package.json not found!" -ForegroundColor Red
    pause
    exit
}
Write-Host ""

# Check if .env file exists
Write-Host "Step 5: Checking backend configuration..." -ForegroundColor Cyan
$envFile = Join-Path $backendPath ".env"
if (-not (Test-Path $envFile)) {
    Write-Host "WARNING: .env file not found!" -ForegroundColor Yellow
    Write-Host "Creating .env file from .env.example..." -ForegroundColor Yellow
    
    $envExample = Join-Path $backendPath ".env.example"
    if (Test-Path $envExample) {
        Copy-Item $envExample $envFile
        Write-Host ".env file created. Please edit it with your database credentials!" -ForegroundColor Yellow
        Write-Host "Opening .env file in notepad..." -ForegroundColor Yellow
        Start-Process notepad.exe $envFile
        Write-Host "Press any key after you've saved your database credentials..."
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    } else {
        Write-Host "ERROR: .env.example not found!" -ForegroundColor Red
        pause
        exit
    }
} else {
    Write-Host ".env file found!" -ForegroundColor Green
}
Write-Host ""

# Build frontend
Write-Host "Step 6: Building frontend..." -ForegroundColor Cyan
Set-Location $frontendPath
if (Test-Path "package.json") {
    npm install
    if ($LASTEXITCODE -eq 0) {
        npm run build
        if ($LASTEXITCODE -eq 0) {
            Write-Host "Frontend built successfully!" -ForegroundColor Green
        } else {
            Write-Host "ERROR: Failed to build frontend!" -ForegroundColor Red
            pause
            exit
        }
    } else {
        Write-Host "ERROR: Failed to install frontend dependencies!" -ForegroundColor Red
        pause
        exit
    }
} else {
    Write-Host "ERROR: frontend/package.json not found!" -ForegroundColor Red
    pause
    exit
}

# Copy web.config to dist folder
$webConfigSource = Join-Path $frontendPath "public\web.config"
$webConfigDest = Join-Path $frontendDistPath "web.config"
if (Test-Path $webConfigSource) {
    Copy-Item $webConfigSource $webConfigDest -Force
    Write-Host "web.config copied to dist folder" -ForegroundColor Green
}
Write-Host ""

# Import IIS module
Import-Module WebAdministration

# Create backend application pool
Write-Host "Step 7: Creating IIS Application Pools..." -ForegroundColor Cyan
$backendAppPoolName = "ProductManagerBackend"
if (Test-Path "IIS:\AppPools\$backendAppPoolName") {
    Write-Host "Removing existing backend app pool..." -ForegroundColor Yellow
    Remove-WebAppPool -Name $backendAppPoolName
}
New-WebAppPool -Name $backendAppPoolName
Set-ItemProperty "IIS:\AppPools\$backendAppPoolName" -Name "managedRuntimeVersion" -Value ""
Write-Host "Backend application pool created!" -ForegroundColor Green

# Create frontend application pool
$frontendAppPoolName = "ProductManagerFrontend"
if (Test-Path "IIS:\AppPools\$frontendAppPoolName") {
    Write-Host "Removing existing frontend app pool..." -ForegroundColor Yellow
    Remove-WebAppPool -Name $frontendAppPoolName
}
New-WebAppPool -Name $frontendAppPoolName
Write-Host "Frontend application pool created!" -ForegroundColor Green
Write-Host ""

# Create backend website
Write-Host "Step 8: Creating IIS Websites..." -ForegroundColor Cyan
$backendSiteName = "ProductManager-API"
$backendPort = 5000
if (Test-Path "IIS:\Sites\$backendSiteName") {
    Write-Host "Removing existing backend site..." -ForegroundColor Yellow
    Remove-Website -Name $backendSiteName
}
New-Website -Name $backendSiteName -Port $backendPort -PhysicalPath $backendPath -ApplicationPool $backendAppPoolName
Write-Host "Backend website created on port $backendPort!" -ForegroundColor Green

# Create frontend website
$frontendSiteName = "ProductManager-Web"
$frontendPort = 80
if (Test-Path "IIS:\Sites\$frontendSiteName") {
    Write-Host "Removing existing frontend site..." -ForegroundColor Yellow
    Remove-Website -Name $frontendSiteName
}
New-Website -Name $frontendSiteName -Port $frontendPort -PhysicalPath $frontendDistPath -ApplicationPool $frontendAppPoolName
Write-Host "Frontend website created on port $frontendPort!" -ForegroundColor Green
Write-Host ""

# Set NTFS permissions
Write-Host "Step 9: Setting folder permissions..." -ForegroundColor Cyan
$acl = Get-Acl $backendPath
$identity = "IIS AppPool\$backendAppPoolName"
$fileSystemRights = "ReadAndExecute"
$type = "Allow"
$accessRule = New-Object System.Security.AccessControl.FileSystemAccessRule($identity, $fileSystemRights, "ContainerInherit,ObjectInherit", "None", $type)
$acl.AddAccessRule($accessRule)
Set-Acl $backendPath $acl
Write-Host "Backend permissions set!" -ForegroundColor Green

$acl = Get-Acl $frontendDistPath
$identity = "IIS AppPool\$frontendAppPoolName"
$accessRule = New-Object System.Security.AccessControl.FileSystemAccessRule($identity, $fileSystemRights, "ContainerInherit,ObjectInherit", "None", $type)
$acl.AddAccessRule($accessRule)
Set-Acl $frontendDistPath $acl
Write-Host "Frontend permissions set!" -ForegroundColor Green
Write-Host ""

Write-Host "========================================" -ForegroundColor Green
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Verify backend/.env has correct SQL Server credentials" -ForegroundColor White
Write-Host "2. Open IIS Manager and start the websites if they're not running" -ForegroundColor White
Write-Host "3. Access your application at:" -ForegroundColor White
Write-Host "   Frontend: http://localhost" -ForegroundColor Cyan
Write-Host "   Backend API: http://localhost:5000/api/health" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
