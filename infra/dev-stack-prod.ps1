#Requires -Version 5.1
<#
.SYNOPSIS
  Somali Trade House - production-build local stack (low memory).

  Same safety rules as dev-stack.ps1 (only kills processes whose command
  line references this project path; foreign port holders are left alone).

  Difference: instead of `pnpm dev` watch mode (tsc/nest/next watchers,
  ~2-3 GB), this builds once then runs compiled output:
    - api    : node apps/api/dist/main.js    -> :3001
    - worker : node apps/api/dist/worker.js  -> BullMQ
    - web    : next start                   -> :3000

  Use -SkipBuild for quick restarts when nothing changed.
  Any server exiting takes the whole script down; the scheduled task's
  RestartCount policy brings the stack back.
#>
param(
    [switch]$SkipBuild
)

$ErrorActionPreference = 'Continue'

$Root        = 'H:\Downloads\Somali-House-Trade'
$ProjectName = 'Somali-House-Trade'
$LogDir      = Join-Path $env:USERPROFILE '.somali-trade-house'
$LogFile     = Join-Path $LogDir 'dev-stack-prod.log'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

function Log([string]$msg) {
    $line = '{0} {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
    Add-Content -Path $LogFile -Value $line
}

Log "=== dev-stack-prod starting (pid $PID, user $env:USERNAME, skipBuild=$SkipBuild) ==="

# -- 1. Stop stale processes belonging to THIS project only -------------
$stopped = New-Object System.Collections.Generic.List[string]
$procs = Get-CimInstance Win32_Process | Where-Object {
    $_.CommandLine -and
    ($_.CommandLine.Contains($ProjectName) -or
     $_.CommandLine -match 'dist[\\/]main\.js|dist[\\/]worker\.js|next\s+start|pnpm.*(exec|filter).*next') -and
    $_.Name -match '^(node|pnpm|tsx|turbo|cmd|conhost|esbuild|next)\w*\.exe$' -and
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
if ($stopped.Count -gt 0) { Log "stopped stale project processes: $($stopped -join ', ')" }
else { Log 'no stale project processes found' }

# -- 2. Free ports 3000/3001/3100 - only if the listener is a project process -
foreach ($port in 3000, 3001, 3100) {
    $listeners = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $listeners) {
        $owner = Get-CimInstance Win32_Process -Filter "ProcessId=$($c.OwningProcess)" -ErrorAction SilentlyContinue
        $isProject = $owner -and $owner.CommandLine -and (
            $owner.CommandLine.Contains($ProjectName) -or
            $owner.CommandLine -match 'dist[\\/]main\.js|dist[\\/]worker\.js|next\s+start|pnpm.*(exec|filter).*next'
        )
        if ($isProject) {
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
Start-Sleep -Seconds 2

# -- 3. Ensure Docker infra is up (idempotent) --------------------------
Set-Location $Root
Log 'ensuring docker infra (postgres, redis, seaweedfs, mailpit)...'
docker compose -f infra/docker-compose.yml up -d --wait *>> $LogFile
if ($LASTEXITCODE -ne 0) { Log "WARN: docker compose exited $LASTEXITCODE - continuing anyway" }

# -- 4. Build (unless -SkipBuild) ---------------------------------------
if (-not $SkipBuild) {
    Log 'building api...'
    pnpm --filter api build *>> $LogFile
    if ($LASTEXITCODE -ne 0) { Log "ERROR: api build failed ($LASTEXITCODE)"; exit 1 }
    Log 'building web...'
    pnpm --filter web build *>> $LogFile
    if ($LASTEXITCODE -ne 0) { Log "ERROR: web build failed ($LASTEXITCODE)"; exit 1 }
} else {
    Log 'skipping build (-SkipBuild)'
}

# -- 5. Start compiled servers ------------------------------------------
$ApiDir    = Join-Path $Root 'apps\api'
$WebDir    = Join-Path $Root 'apps\web'
$apiOut    = Join-Path $LogDir 'prod-api.log'
$workerOut = Join-Path $LogDir 'prod-worker.log'
$webOut    = Join-Path $LogDir 'prod-web.log'

Log 'starting api (node dist/main.js)...'
$api = Start-Process -FilePath 'node' -ArgumentList 'dist/main.js' `
    -WorkingDirectory $ApiDir -WindowStyle Hidden `
    -RedirectStandardOutput $apiOut -RedirectStandardError (Join-Path $LogDir 'prod-api.err.log') -PassThru

Log 'starting worker (node dist/worker.js)...'
$worker = Start-Process -FilePath 'node' -ArgumentList 'dist/worker.js' `
    -WorkingDirectory $ApiDir -WindowStyle Hidden `
    -RedirectStandardOutput $workerOut -RedirectStandardError (Join-Path $LogDir 'prod-worker.err.log') -PassThru

Log 'starting web (next start -p 3000)...'
$web = Start-Process -FilePath 'pnpm.cmd' -ArgumentList 'exec','next','start','-p','3000' `
    -WorkingDirectory $WebDir -WindowStyle Hidden `
    -RedirectStandardOutput $webOut -RedirectStandardError (Join-Path $LogDir 'prod-web.err.log') -PassThru

Log "pids: api=$($api.Id) worker=$($worker.Id) web=$($web.Id)"

# -- 6. Wait; if any server dies, exit non-zero so the task restarts ----
$alive = @($api, $worker, $web)
while ($true) {
    Start-Sleep -Seconds 10
    foreach ($p in @($api, $worker, $web)) {
        if ($p -and $p.HasExited) {
            Log "ERROR: server pid $($p.Id) exited with code $($p.ExitCode) - stopping stack for restart"
            foreach ($q in @($api, $worker, $web)) { if ($q -and -not $q.HasExited) { try { Stop-Process -Id $q.Id -Force -ErrorAction Stop } catch {} } }
            exit 1
        }
    }
}
