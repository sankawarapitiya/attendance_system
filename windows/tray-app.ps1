# SpeedFace-V5L Attendance System — Windows Taskbar System Tray Controller
# Manages node server.js, shows live Running/Stopped/Update Available icon, and supports Git Pull updates.

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = 'SilentlyContinue'

# Prevent duplicate tray instances using a named Mutex
$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, 'Global\AttendanceSystemTrayAppMutex', [ref]$createdNew)
if (-not $createdNew) {
    # Already running — just open the dashboard
    Start-Process 'http://localhost:8088'
    exit 0
}

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$appDir = Split-Path -Parent $scriptDir
$serverUrl = 'http://localhost:8088'
$healthUrl = "$serverUrl/health"
$updateUrl = "$serverUrl/api/system/update-status"

$script:serverProcess = $null
$script:serverRunning = $false
$script:updateAvailable = $false
$script:commitsBehind = 0
$script:userStopped = $false
$script:notifiedUpdate = $false

# Helper: Generate crisp circular status icons programmatically (Green / Amber / Red)
function New-StatusIcon([System.Drawing.Color]$fillColor, [System.Drawing.Color]$borderColor) {
    $bmp = New-Object System.Drawing.Bitmap(32, 32)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::Transparent)

    $brush = New-Object System.Drawing.SolidBrush($fillColor)
    $pen = New-Object System.Drawing.Pen($borderColor, 2.5)
    $g.FillEllipse($brush, 3, 3, 26, 26)
    $g.DrawEllipse($pen, 3, 3, 26, 26)

    # White inner 'A' glyph
    $font = New-Object System.Drawing.Font('Segoe UI', 13, [System.Drawing.FontStyle]::Bold)
    $whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
    $rect = New-Object System.Drawing.RectangleF(0, 1, 32, 30)
    $g.DrawString('A', $font, $whiteBrush, $rect, $sf)

    $g.Dispose()
    $brush.Dispose()
    $pen.Dispose()
    $font.Dispose()
    $whiteBrush.Dispose()

    $hIcon = $bmp.GetHicon()
    return [System.Drawing.Icon]::FromHandle($hIcon)
}

$iconGreen = New-StatusIcon ([System.Drawing.Color]::FromArgb(22, 163, 74)) ([System.Drawing.Color]::FromArgb(21, 128, 61))
$iconAmber = New-StatusIcon ([System.Drawing.Color]::FromArgb(245, 158, 11)) ([System.Drawing.Color]::FromArgb(180, 83, 9))
$iconRed   = New-StatusIcon ([System.Drawing.Color]::FromArgb(220, 38, 38)) ([System.Drawing.Color]::FromArgb(153, 27, 27))

function Test-ServerHealth {
    try {
        $resp = Invoke-RestMethod -Uri $healthUrl -TimeoutSec 3 -Method Get
        return ($resp.status -eq 'UP')
    } catch {
        return $false
    }
}

function Start-AttendanceServer {
    $script:userStopped = $false
    if (Test-ServerHealth) {
        $script:serverRunning = $true
        return
    }
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = 'node'
    $psi.Arguments = 'server.js'
    $psi.WorkingDirectory = $appDir
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Hidden
    $script:serverProcess = [System.Diagnostics.Process]::Start($psi)
}

function Stop-AttendanceServer {
    $script:userStopped = $true
    if ($script:serverProcess -and -not $script:serverProcess.HasExited) {
        try { $script:serverProcess.Kill() } catch {}
    }
    # Also stop any node process listening on port 8088
    try {
        $conns = Get-NetTCPConnection -LocalPort 8088 -State Listen -ErrorAction SilentlyContinue
        foreach ($c in $conns) {
            Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
        }
    } catch {}
    $script:serverRunning = $false
}

function Update-TrayVisuals {
    if ($script:serverRunning) {
        if ($script:updateAvailable) {
            $notifyIcon.Icon = $iconAmber
            $notifyIcon.Text = "Attendance System — Update Available ($($script:commitsBehind) new)"
            $menuStatus.Text = "Status: Running (Update Available: $($script:commitsBehind))"
            $menuUpdateNow.Text = "Update Now ($($script:commitsBehind) new commit(s))"
            $menuUpdateNow.Enabled = $true
        } else {
            $notifyIcon.Icon = $iconGreen
            $notifyIcon.Text = 'Attendance System — Running (Port 8088)'
            $menuStatus.Text = 'Status: Running (http://localhost:8088)'
            $menuUpdateNow.Text = 'Update Now (Git Pull)'
            $menuUpdateNow.Enabled = $true
        }
        $menuStart.Enabled = $false
        $menuStop.Enabled = $true
        $menuRestart.Enabled = $true
    } else {
        $notifyIcon.Icon = $iconRed
        $notifyIcon.Text = 'Attendance System — Stopped'
        $menuStatus.Text = 'Status: Stopped'
        $menuStart.Enabled = $true
        $menuStop.Enabled = $false
        $menuRestart.Enabled = $false
    }
}

function Invoke-CheckUpdates([bool]$showToastIfUpToDate = $false) {
    try {
        if (Test-ServerHealth) {
            $res = Invoke-RestMethod -Uri $updateUrl -TimeoutSec 15 -Method Get
            if ($res.success) {
                $script:updateAvailable = [bool]$res.updateAvailable
                $script:commitsBehind = [int]$res.commitsBehind
                Update-TrayVisuals
                if ($script:updateAvailable -and (-not $script:notifiedUpdate -or $showToastIfUpToDate)) {
                    $script:notifiedUpdate = $true
                    $notifyIcon.ShowBalloonTip(6000, 'Attendance System Update Available', "$($script:commitsBehind) new update(s) available on Git ($($res.branch)). Right-click tray icon -> Update Now.", [System.Windows.Forms.ToolTipIcon]::Info)
                } elseif (-not $script:updateAvailable -and $showToastIfUpToDate) {
                    $notifyIcon.ShowBalloonTip(4000, 'Attendance System', "System is up to date ($($res.branch) @ $($res.currentCommit)).", [System.Windows.Forms.ToolTipIcon]::Info)
                }
            }
        }
    } catch {}
}

function Invoke-GitUpdateNow {
    $notifyIcon.ShowBalloonTip(4000, 'Updating Attendance System', 'Pulling latest updates from Git...', [System.Windows.Forms.ToolTipIcon]::Info)
    try {
        $branch = (git -C $appDir rev-parse --abbrev-ref HEAD 2>$null).Trim()
        if (-not $branch) { $branch = 'cloud_deploy' }
        $before = (git -C $appDir rev-parse --short HEAD 2>$null).Trim()
        git -C $appDir fetch origin $branch 2>$null
        $pullOut = git -C $appDir pull --ff-only origin $branch 2>&1
        $after = (git -C $appDir rev-parse --short HEAD 2>$null).Trim()

        if ($before -ne $after) {
            $diffFiles = git -C $appDir diff --name-only "$before..$after" 2>$null
            if ($diffFiles -match 'package\.json') {
                $pNpm = Start-Process -FilePath 'npm.cmd' -ArgumentList 'install --omit=dev' -WorkingDirectory $appDir -WindowStyle Hidden -PassThru
                $pNpm.WaitForExit()
            }
            $script:updateAvailable = $false
            $script:commitsBehind = 0
            $script:notifiedUpdate = $false
            Stop-AttendanceServer
            Start-Sleep -Seconds 1
            Start-AttendanceServer
            Start-Sleep -Seconds 2
            $script:serverRunning = Test-ServerHealth
            Update-TrayVisuals
            $notifyIcon.ShowBalloonTip(5000, 'Update Complete', "Updated to $after and restarted server!", [System.Windows.Forms.ToolTipIcon]::Info)
        } else {
            $script:updateAvailable = $false
            $script:commitsBehind = 0
            Update-TrayVisuals
            $notifyIcon.ShowBalloonTip(4000, 'Attendance System', 'Already up to date.', [System.Windows.Forms.ToolTipIcon]::Info)
        }
    } catch {
        $notifyIcon.ShowBalloonTip(5000, 'Update Failed', "Git pull error: $($_.Exception.Message)", [System.Windows.Forms.ToolTipIcon]::Error)
    }
}

# Build NotifyIcon & Context Menu
$notifyIcon = New-Object System.Windows.Forms.NotifyIcon
$notifyIcon.Icon = $iconAmber
$notifyIcon.Text = 'Attendance System — Starting...'
$notifyIcon.Visible = $true

$contextMenu = New-Object System.Windows.Forms.ContextMenuStrip

$menuOpen = New-Object System.Windows.Forms.ToolStripMenuItem('Open Attendance Dashboard')
$menuOpen.Font = New-Object System.Drawing.Font($menuOpen.Font, [System.Drawing.FontStyle]::Bold)
$menuOpen.Add_Click({ Start-Process $serverUrl })

$menuStatus = New-Object System.Windows.Forms.ToolStripMenuItem('Status: Starting...')
$menuStatus.Enabled = $false

$menuStart = New-Object System.Windows.Forms.ToolStripMenuItem('Start Server')
$menuStart.Add_Click({
    Start-AttendanceServer
    Start-Sleep -Seconds 2
    $script:serverRunning = Test-ServerHealth
    Update-TrayVisuals
})

$menuStop = New-Object System.Windows.Forms.ToolStripMenuItem('Stop Server')
$menuStop.Add_Click({
    Stop-AttendanceServer
    Update-TrayVisuals
})

$menuRestart = New-Object System.Windows.Forms.ToolStripMenuItem('Restart Server')
$menuRestart.Add_Click({
    Stop-AttendanceServer
    Start-Sleep -Seconds 1
    Start-AttendanceServer
    Start-Sleep -Seconds 2
    $script:serverRunning = Test-ServerHealth
    Update-TrayVisuals
})

$menuCheckUpdate = New-Object System.Windows.Forms.ToolStripMenuItem('Check for Updates')
$menuCheckUpdate.Add_Click({ Invoke-CheckUpdates $true })

$menuUpdateNow = New-Object System.Windows.Forms.ToolStripMenuItem('Update Now (Git Pull)')
$menuUpdateNow.Add_Click({ Invoke-GitUpdateNow })

$menuLogs = New-Object System.Windows.Forms.ToolStripMenuItem('Open Logs Folder')
$menuLogs.Add_Click({
    $logPath = Join-Path $appDir 'logs'
    if (Test-Path $logPath) { Start-Process explorer.exe $logPath }
})

$menuExit = New-Object System.Windows.Forms.ToolStripMenuItem('Exit')
$menuExit.Add_Click({
    $healthTimer.Stop()
    $updateTimer.Stop()
    Stop-AttendanceServer
    $notifyIcon.Visible = $false
    $notifyIcon.Dispose()
    $mutex.ReleaseMutex()
    [System.Windows.Forms.Application]::Exit()
})

$contextMenu.Items.Add($menuOpen) | Out-Null
$contextMenu.Items.Add($menuStatus) | Out-Null
$contextMenu.Items.Add((New-Object System.Windows.Forms.ToolStripSeparator)) | Out-Null
$contextMenu.Items.Add($menuStart) | Out-Null
$contextMenu.Items.Add($menuStop) | Out-Null
$contextMenu.Items.Add($menuRestart) | Out-Null
$contextMenu.Items.Add((New-Object System.Windows.Forms.ToolStripSeparator)) | Out-Null
$contextMenu.Items.Add($menuCheckUpdate) | Out-Null
$contextMenu.Items.Add($menuUpdateNow) | Out-Null
$contextMenu.Items.Add((New-Object System.Windows.Forms.ToolStripSeparator)) | Out-Null
$contextMenu.Items.Add($menuLogs) | Out-Null
$contextMenu.Items.Add($menuExit) | Out-Null

$notifyIcon.ContextMenuStrip = $contextMenu
$notifyIcon.Add_DoubleClick({ Start-Process $serverUrl })

# Start server immediately on tray startup
Start-AttendanceServer

# Health poll timer (every 10 seconds) — also auto-restarts server if it exited for an update
$healthTimer = New-Object System.Windows.Forms.Timer
$healthTimer.Interval = 10000
$healthTimer.Add_Tick({
    $healthy = Test-ServerHealth
    if (-not $healthy -and -not $script:userStopped) {
        Start-AttendanceServer
        Start-Sleep -Seconds 2
        $healthy = Test-ServerHealth
    }
    $script:serverRunning = $healthy
    Update-TrayVisuals
})
$healthTimer.Start()

# Update check timer (every 15 minutes)
$updateTimer = New-Object System.Windows.Forms.Timer
$updateTimer.Interval = 900000
$updateTimer.Add_Tick({ Invoke-CheckUpdates $false })
$updateTimer.Start()

# Initial status check after 3 seconds
$initTimer = New-Object System.Windows.Forms.Timer
$initTimer.Interval = 3000
$initTimer.Add_Tick({
    $initTimer.Stop()
    $script:serverRunning = Test-ServerHealth
    Update-TrayVisuals
    if ($script:serverRunning) {
        $notifyIcon.ShowBalloonTip(4000, 'Attendance System Running', 'Server is active at http://localhost:8088. Double-click tray icon to open.', [System.Windows.Forms.ToolTipIcon]::Info)
        Invoke-CheckUpdates $false
    }
})
$initTimer.Start()

[System.Windows.Forms.Application]::Run()
