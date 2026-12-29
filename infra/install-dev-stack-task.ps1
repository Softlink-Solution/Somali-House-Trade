#Requires -Version 5.1
<#
.SYNOPSIS
  Registers the SomaliTradeHouse-DevStack scheduled task.

  - Triggers at logon of the current user (no admin required for own-user tasks;
    run elevated only if registration is denied).
- Runs hidden via wscript + dev-stack.ps1 (no PowerShell window).
- Restarts on failure (up to 3 times, 1 min apart); no execution time limit.
#>
$ErrorActionPreference = 'Stop'

$TaskName = 'SomaliTradeHouse-DevStack'
$Vbs      = 'H:\Downloads\Somali-House-Trade\infra\run-dev-stack-hidden.vbs'

$action = New-ScheduledTaskAction -Execute 'wscript.exe' `
    -Argument ('//B //Nologo "{0}"' -f $Vbs)

$trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME

$principal = New-ScheduledTaskPrincipal `
    -UserId "$env:USERDOMAIN\$env:USERNAME" `
    -LogonType Interactive `
    -RunLevel Limited

$settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -ExecutionTimeLimit ([TimeSpan]::Zero) `
    -RestartCount 3 `
    -RestartInterval (New-TimeSpan -Minutes 1) `
    -StartWhenAvailable

Register-ScheduledTask -TaskName $TaskName `
    -Action $action -Trigger $trigger -Principal $principal `
    -Settings $settings `
    -Description 'Somali Trade House local dev stack (Docker infra + API :3001 + worker + web :3000). Managed by infra/dev-stack.ps1.' `
    -Force | Out-Null

Write-Host "Registered task '$TaskName' (AtLogOn, hidden, restart-on-failure)."
Write-Host 'Start it now without re-logging in:'
Write-Host "  Start-ScheduledTask -TaskName $TaskName"
