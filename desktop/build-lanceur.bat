@echo off
rem Compile le lanceur silencieux Hermes-Web.exe (a la racine du projet).
rem Compilateur C# integre a Windows (.NET Framework) : rien a installer,
rem aucun droit admin, tout reste dans le dossier.
setlocal
set CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe
if not exist "%CSC%" set CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe
if not exist "%CSC%" (
  echo Compilateur C# introuvable (.NET Framework 4.0.30319 attendu).
  pause
  exit /b 1
)
"%CSC%" /nologo /target:winexe /platform:anycpu /win32icon:"%~dp0hermes.ico" /out:"%~dp0..\Hermes-Web.exe" "%~dp0src-lanceur\HermesWeb.cs"
if errorlevel 1 (
  echo.
  echo Echec de compilation — corrigez src-lanceur\HermesWeb.cs puis relancez.
  pause
  exit /b 1
)
echo Hermes-Web.exe compile.
timeout /t 2 >nul
