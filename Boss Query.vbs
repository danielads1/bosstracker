Set WshShell = CreateObject("WScript.Shell")
strPath = WScript.ScriptFullName
folder = Left(strPath, InStrRev(strPath, "\"))
WshShell.CurrentDirectory = folder
WshShell.Run """" & folder & "start.bat""", 0, False
