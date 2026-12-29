' Somali Trade House — launches infra\dev-stack.ps1 with NO console window.
' Used as the scheduled-task action so the dev stack runs hidden at logon.
Set sh = CreateObject("Wscript.Shell")
sh.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -File ""H:\Downloads\Somali-House-Trade\infra\dev-stack.ps1""", 0, False
