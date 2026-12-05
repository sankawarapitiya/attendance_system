; Inno Setup Script for SpeedFace-V5L Attendance Management System
; Compile with Inno Setup (https://jrsoftware.org/isinfo.php) to produce AttendanceSystem-Setup.exe

[Setup]
AppName=SpeedFace-V5L Attendance System
AppVersion=1.0.0
AppPublisher=Attendance Management System
DefaultDirName=C:\AttendanceSystem
DefaultGroupName=Attendance System
OutputBaseFilename=AttendanceSystem-Setup
Compression=lzma2
SolidCompression=yes
PrivilegesRequired=lowest

[Files]
Source: "..\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion; Excludes: "node_modules\*,logs\*,scratch\*,dist\*,build\*,.git\*"
Source: "..\.git\*"; DestDir: "{app}\.git"; Flags: recursesubdirs createallsubdirs ignoreversion

[Icons]
Name: "{userdesktop}\Attendance System"; Filename: "wscript.exe"; Parameters: """{app}\windows\open-dashboard.vbs"""; WorkingDir: "{app}"
Name: "{group}\Attendance System"; Filename: "wscript.exe"; Parameters: """{app}\windows\open-dashboard.vbs"""; WorkingDir: "{app}"
Name: "{group}\Uninstall Attendance System"; Filename: "{uninstallexe}"
Name: "{userstartup}\Attendance System Tray"; Filename: "wscript.exe"; Parameters: """{app}\windows\launch-tray.vbs"""; WorkingDir: "{app}"

[Run]
Filename: "powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -Command ""cd '{app}'; npm.cmd install --omit=dev"""; StatusMsg: "Installing production dependencies..."; Flags: runhidden waituntilterminated
Filename: "wscript.exe"; Parameters: """{app}\windows\launch-tray.vbs"""; Description: "Launch Attendance System & Taskbar Tray Icon"; Flags: nowait postinstall skipifsilent
