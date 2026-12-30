#Requires -Version 5.1
<#
.SYNOPSIS
  Registers the SomaliTradeHouse-ProdStack scheduled task (production builds).

  Same trigger/principal/settings as SomaliTradeHouse-DevStack, but runs
  infra/dev-stack-prod.ps1 (compiled output instead of watch mode).
  The old DevStack task is left registered — disable it manually if you
  switch fully to prod builds.
#>
$ErrorActionPreference = 'Stop'

$TaskName = 'SomaliTradeHouse-ProdStack'
$Vbs      = 'H:\Downloads\Somali-House-Trade\infra\run-dev-stack-prod-hidden.vbs'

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
    -Description 'Somali Trade House local stack from PRODUCTION builds (api+worker+web, low memory). Managed by infra/dev-stack-prod.ps1.' `
    -Force | Out-Null

Write-Host "Registered task '$TaskName' (AtLogOn, hidden, restart-on-failure)."
Write-Host 'Start it now:'
Write-Host "  Start-ScheduledTask -TaskName $TaskName"
Write-Host 'Quick restart without rebuild:'
Write-Host "  infra\dev-stack-prod.ps1 -SkipBuild"
