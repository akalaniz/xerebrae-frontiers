@echo off
node "%~dp0scripts\local-launcher.mjs" stop
if errorlevel 1 pause
