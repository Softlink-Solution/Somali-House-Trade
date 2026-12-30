' Somali Trade House — launches infra\dev-stack-prod.ps1 with NO console window.
' Production-build variant of run-dev-stack-hidden.vbs (low memory).
Set sh = CreateObject("Wscript.Shell")
sh.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -File ""H:\Downloads\Somali-House-Trade\infra\dev-stack-prod.ps1""", 0, False
