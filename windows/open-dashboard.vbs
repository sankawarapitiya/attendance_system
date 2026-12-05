' Desktop Shortcut Launcher — ensures Tray/Server is running, then opens Dashboard
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
trayLauncher = fso.BuildPath(scriptDir, "launch-tray.vbs")
shell.Run "wscript.exe """ & trayLauncher & """", 0, False
WScript.Sleep 1500
shell.Run "http://localhost:8088", 1, False
