# Registers the Somali Trade House Cloudflare tunnel as a Windows scheduled
# task that starts at boot and restarts on failure.
#
#   Task : SomaliTradeHouse-Tunnel
#   Runs : at system startup, whether or not anyone is logged on (S4U — no
#          password is stored), with restart-on-failure and no time limit.
#
# Safe to re-run: Register-ScheduledTask -Force replaces the existing task.
# Does NOT touch cloudflared service install or any other tunnel/task/config.
#
# Run from an elevated PowerShell prompt:
#   powershell -ExecutionPolicy Bypass -File infra\cloudflared\install-task.ps1

$ErrorActionPreference = 'Stop'

$TaskName    = 'SomaliTradeHouse-Tunnel'
$Cloudflared = 'C:\Program Files (x86)\cloudflared\cloudflared.exe'
$Config      = 'H:\Downloads\Somali-House-Trade\infra\cloudflared\config.yml'
$LogFile     = 'C:\Users\Administrator\.cloudflared\somali-trade-house.log'
$TunnelName  = 'somali-trade-house'

if (-not (Test-Path $Cloudflared)) { throw "cloudflared not found at $Cloudflared" }
if (-not (Test-Path $Config))      { throw "tunnel config not found at $Config" }

$actionArgs = "tunnel --config `"$Config`" --logfile `"$LogFile`" run $TunnelName"

$action     = New-ScheduledTaskAction -Execute $Cloudflared -Argument $actionArgs
$trigger    = New-ScheduledTaskTrigger -AtStartup
$principal  = New-ScheduledTaskPrincipal -UserId (whoami) -LogonType S4U -RunLevel Highest
$settings   = New-ScheduledTaskSettingsSet `
    -RestartCount 999 `
    -RestartInterval (New-TimeSpan -Minutes 1) `
    -ExecutionTimeLimit ([TimeSpan]::Zero) `
    -StartWhenAvailable `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries

Register-ScheduledTask -TaskName $TaskName `
    -Action $action -Trigger $trigger `
    -Principal $principal -Settings $settings -Force | Out-Null

Write-Host "Registered task '$TaskName'"
Write-Host "  Action : $Cloudflared $actionArgs"
Write-Host "  Log    : $LogFile"
Write-Host "Start it now with:  Start-ScheduledTask -TaskName $TaskName"
