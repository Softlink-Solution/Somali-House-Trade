#Requires -Version 5.1
<#
.SYNOPSIS
  Somali Trade House - persistent dev stack launcher.

  Runs the full local dev stack (pnpm dev = Docker infra + API :3001 +
  BullMQ worker + web :3000) as a long-lived background process, normally
  via the SomaliTradeHouse-DevStack scheduled task (see install-dev-stack-task.ps1).

  Safety: only processes whose command line references this project's path
  are stopped. Ports 3000/3001 held by unrelated programs are left alone
  (a warning is logged instead).
#>
$ErrorActionPreference = 'Continue'

$Root        = 'H:\Downloads\Somali-House-Trade'
$ProjectName = 'Somali-House-Trade'
$LogDir      = Join-Path $env:USERPROFILE '.somali-trade-house'
$LogFile     = Join-Path $LogDir 'dev-stack.log'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

function Log([string]$msg) {
    $line = '{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
    Add-Content -Path $LogFile -Value $line
}

Log "=== dev-stack starting (pid $PID, user $env:USERNAME) ==="

# -- 1. Stop stale processes belonging to THIS project only -------------
$stopped = New-Object System.Collections.Generic.List[string]
$procs = Get-CimInstance Win32_Process | Where-Object {
    $_.CommandLine -and
    $_.CommandLine.Contains($ProjectName) -and
    $_.Name -match '^(node|pnpm|tsx|turbo|cmd|conhost|esbuild)\.exe$' -and
    $_.ProcessId -ne $PID
}
foreach ($p in $procs) {
    try {
        Stop-Process -Id $p.ProcessId -Force -ErrorAction Stop
        $stopped.Add("$($p.Name)#$($p.ProcessId)")
    } catch {
        Log "WARN: could not stop $($p.Name)#$($p.ProcessId): $($_.Exception.Message)"
    }
}
if ($stopped.Count -gt 0) {
    Log "stopped stale project processes: $($stopped -join ', ')"
} else {
    Log 'no stale project processes found'
}

# -- 2. Free ports 3000/3001 - only if the listener is a project process -
foreach ($port in 3000, 3001) {
    $listeners = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $listeners) {
        $owner = Get-CimInstance Win32_Process -Filter "ProcessId=$($c.OwningProcess)" -ErrorAction SilentlyContinue
        if ($owner -and $owner.CommandLine -and $owner.CommandLine.Contains($ProjectName)) {
            try {
                Stop-Process -Id $owner.ProcessId -Force -ErrorAction Stop
                Log "stopped pid $($owner.ProcessId) ($($owner.Name)) holding port $port"
            } catch {
                Log "WARN: could not stop pid $($c.OwningProcess) on port $port"
            }
        } elseif ($owner) {
            Log "WARN: port $port is held by non-project process $($owner.Name)#$($owner.ProcessId) - leaving it running"
        }
    }
}

# Give the OS a moment to release the sockets.
Start-Sleep -Seconds 2

# -- 3. Ensure Docker infra is up (idempotent) --------------------------
Set-Location $Root
Log 'ensuring docker infra (postgres, redis, seaweedfs, mailpit)...'
docker compose -f infra/docker-compose.yml up -d --wait *>> $LogFile
if ($LASTEXITCODE -ne 0) {
    Log "WARN: docker compose exited $LASTEXITCODE - continuing anyway"
}

# -- 4. Run the dev stack (API + worker + web) --------------------------
Log 'starting pnpm dev (this process stays alive; output appended to log)'
pnpm dev *>> $LogFile
$code = $LASTEXITCODE
Log "=== pnpm dev exited with code $code ==="
exit $code
