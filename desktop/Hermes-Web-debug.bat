@echo off
setlocal EnableExtensions
rem ---------------------------------------------------------------------
rem  Hermes Web -- MODE VISIBLE DE DEBOGAGE (desktop\Hermes-Web-debug.bat).
rem  Le lanceur du quotidien est Hermes-Web.exe (racine) : silencieux, avec
rem  splash et pastille pres de l'horloge. CE fichier ouvre l'ancienne
rem  fenetre cmd : journaux en direct a l'ecran — utile seulement pour
rem  diagnostiquer. La fenetre RESTE OUVERTE tant qu'Hermes tourne : la
rem  fermer (ou Ctrl-C) arrete proprement toute la pile.
rem
rem  Arret volontaire : fermez cette fenetre — c'est tout. Arret silencieux
rem  possible en ligne de commande : "Hermes-Web.exe" stop.
rem  Aucun droit admin ; rien d'ecrit hors du dossier.
rem ---------------------------------------------------------------------
title Hermes Web

if /i "%~1"=="stop" (
  title Hermes Web - Arret propre
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0hermes-ui.ps1" stop
  echo.
  echo   Hermes Web est arrete.
  timeout /t 3 >nul
  exit /b 0
)

rem -- Demarrage (le seul comportement) : le lanceur hermes-ui.ps1 est le
rem    SEUL responsable : mise a jour GitHub, demarrage, surveillance,
rem    arret propre a la fermeture de cette fenetre.
title Hermes Web - fermez cette fenetre pour tout arreter
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0hermes-ui.ps1" start
if errorlevel 1 pause
exit /b 0
