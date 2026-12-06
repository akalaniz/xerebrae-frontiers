@echo off
node "%~dp0scripts\local-launcher.mjs" start
if errorlevel 1 pause
