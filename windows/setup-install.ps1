# SpeedFace-V5L Attendance System — Windows Production Setup Installer
param(
    [string]$InstallDir = 'C:\AttendanceSystem',
    [switch]$SkipNpmInstall
)

$ErrorActionPreference = 'Stop'

Write-Host '====================================================================' -ForegroundColor Cyan
Write-Host '  SpeedFace-V5L Attendance Management System — Windows Setup' -ForegroundColor Cyan
Write-Host '====================================================================' -ForegroundColor Cyan
Write-Host ''

# 1. Verify Node.js and Git
Write-Host '[1/6] Checking prerequisites (Node.js & Git)...' -ForegroundColor Yellow
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
    Write-Host '  Node.js not found. Attempting automatic install via winget...' -ForegroundColor DarkYellow
    $winget = Get-Command winget -ErrorAction SilentlyContinue
    if ($winget) {
        winget install OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
        $env:Path = [System.Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path', 'User')
    } else {
        Write-Error 'Node.js is required. Please install Node.js LTS from https://nodejs.org and re-run setup.'
        exit 1
    }
}
$gitCmd = Get-Command git -ErrorAction SilentlyContinue
if (-not $gitCmd) {
    Write-Host '  Git not found. Attempting automatic install via winget...' -ForegroundColor DarkYellow
    $winget = Get-Command winget -ErrorAction SilentlyContinue
    if ($winget) {
        winget install Git.Git --accept-source-agreements --accept-package-agreements
        $env:Path = [System.Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path', 'User')
    } else {
        Write-Warning 'Git is not installed. Auto-update via Git Pull will be unavailable until Git is installed.'
    }
}
Write-Host "  Node.js: $(node -v)" -ForegroundColor Green
if (Get-Command git -ErrorAction SilentlyContinue) {
    Write-Host "  Git:     $(git --version)" -ForegroundColor Green
}

# 2. Copy application files to InstallDir (preserving existing data/ and .env)
$sourceDir = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Write-Host "[2/6] Installing application to $InstallDir..." -ForegroundColor Yellow

if ($sourceDir.TrimEnd('\') -ine $InstallDir.TrimEnd('\')) {
    if (-not (Test-Path $InstallDir)) {
        New-Item -ItemType Directory -Path $InstallDir -Force | Out-Null
    }
    # Use robocopy to copy app files while excluding node_modules, logs, scratch, and preserving existing data/.env
    $excludeDirs = @('node_modules', 'logs', 'scratch', 'dist', 'build')
    $robocopyArgs = @($sourceDir, $InstallDir, '/E', '/R:2', '/W:1', '/NFL', '/NDL', '/NJH', '/NJS', '/XD') + $excludeDirs
    if (Test-Path (Join-Path $InstallDir 'data\attendance.db')) {
        $robocopyArgs += 'data'
    }
    if (Test-Path (Join-Path $InstallDir '.env')) {
        $robocopyArgs += @('/XF', '.env')
    }
    & robocopy @robocopyArgs | Out-Null
    if ($LASTEXITCODE -ge 8) {
        Write-Error "File copy failed with robocopy exit code $LASTEXITCODE"
        exit 1
    }
} else {
    Write-Host '  Already running from target install directory.' -ForegroundColor Green
}

# Ensure data and logs directories exist
New-Item -ItemType Directory -Path (Join-Path $InstallDir 'data') -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $InstallDir 'logs') -Force | Out-Null

# 3. Install production Node.js dependencies
if (-not $SkipNpmInstall) {
    Write-Host '[3/6] Installing production dependencies (npm install --omit=dev)...' -ForegroundColor Yellow
    Push-Location $InstallDir
    try {
        & npm.cmd install --omit=dev
    } finally {
        Pop-Location
    }
} else {
    Write-Host '[3/6] Skipping npm install (--SkipNpmInstall specified).' -ForegroundColor Gray
}

# 4. Create Desktop & Start Menu shortcuts
Write-Host '[4/6] Creating Desktop and Start Menu shortcuts...' -ForegroundColor Yellow
$shell = New-Object -ComObject WScript.Shell
$desktopPath = [Environment]::GetFolderPath('Desktop')
$startMenuPath = Join-Path ([Environment]::GetFolderPath('Programs')) 'Attendance System'
New-Item -ItemType Directory -Path $startMenuPath -Force | Out-Null

$openVbs = Join-Path $InstallDir 'windows\open-dashboard.vbs'
$trayVbs = Join-Path $InstallDir 'windows\launch-tray.vbs'
$uninstallBat = Join-Path $InstallDir 'Uninstall-AttendanceSystem.bat'

# Desktop shortcut
$desktopShortcut = $shell.CreateShortcut((Join-Path $desktopPath 'Attendance System.lnk'))
$desktopShortcut.TargetPath = 'wscript.exe'
$desktopShortcut.Arguments = "`"$openVbs`""
$desktopShortcut.WorkingDirectory = $InstallDir
$desktopShortcut.Description = 'Open SpeedFace-V5L Attendance Management System'
$desktopShortcut.IconLocation = 'shell32.dll,21'
$desktopShortcut.Save()

# Start Menu shortcut
$startShortcut = $shell.CreateShortcut((Join-Path $startMenuPath 'Attendance System.lnk'))
$startShortcut.TargetPath = 'wscript.exe'
$startShortcut.Arguments = "`"$openVbs`""
$startShortcut.WorkingDirectory = $InstallDir
$startShortcut.Description = 'Open SpeedFace-V5L Attendance Management System'
$startShortcut.IconLocation = 'shell32.dll,21'
$startShortcut.Save()

# Start Menu Uninstall shortcut
$uninstShortcut = $shell.CreateShortcut((Join-Path $startMenuPath 'Uninstall Attendance System.lnk'))
$uninstShortcut.TargetPath = $uninstallBat
$uninstShortcut.WorkingDirectory = $InstallDir
$uninstShortcut.Save()

# 5. Register Auto-Start on Windows Login (Startup folder)
Write-Host '[5/6] Configuring automatic startup on Windows login...' -ForegroundColor Yellow
$startupPath = [Environment]::GetFolderPath('Startup')
$startupShortcut = $shell.CreateShortcut((Join-Path $startupPath 'Attendance System Tray.lnk'))
$startupShortcut.TargetPath = 'wscript.exe'
$startupShortcut.Arguments = "`"$trayVbs`""
$startupShortcut.WorkingDirectory = $InstallDir
$startupShortcut.Description = 'Auto-start Attendance System Server & Taskbar Tray Icon'
$startupShortcut.Save()

# 6. Launch System Tray & Server immediately
Write-Host '[6/6] Starting Attendance System & Taskbar Tray Icon...' -ForegroundColor Yellow
Start-Process 'wscript.exe' -ArgumentList "`"$trayVbs`""
Start-Sleep -Seconds 3
Start-Process 'http://localhost:8088'

Write-Host ''
Write-Host '====================================================================' -ForegroundColor Green
Write-Host '  Installation Complete!' -ForegroundColor Green
Write-Host "  Installed to:     $InstallDir" -ForegroundColor Green
Write-Host '  Web Dashboard:    http://localhost:8088' -ForegroundColor Green
Write-Host '  Desktop Shortcut: Attendance System' -ForegroundColor Green
Write-Host '  Taskbar Tray:     Active (auto-starts on Windows boot)' -ForegroundColor Green
Write-Host '====================================================================' -ForegroundColor Green
