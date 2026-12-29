# Removes the SomaliTradeHouse-Tunnel scheduled task.
# Does NOT touch cloudflared itself, other tunnels, or DNS records.
#
#   powershell -ExecutionPolicy Bypass -File infra\cloudflared\remove-task.ps1

$ErrorActionPreference = 'Stop'
$TaskName = 'SomaliTradeHouse-Tunnel'

if (Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
    Write-Host "Removed task '$TaskName'"
} else {
    Write-Host "Task '$TaskName' not found — nothing to do."
}
