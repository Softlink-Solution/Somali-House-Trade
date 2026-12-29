#Requires -Version 5.1
$TaskName = 'SomaliTradeHouse-DevStack'
if (Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
    Write-Host "Removed scheduled task '$TaskName'."
    Write-Host 'Note: this does not stop the currently running dev stack.'
    Write-Host 'To stop it: kill the powershell/pnpm/node processes for this project'
    Write-Host '(infra\dev-stack.ps1 does this automatically on its next run).'
} else {
    Write-Host "Task '$TaskName' is not registered."
}
