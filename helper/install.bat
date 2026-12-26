@echo off
setlocal
cd /d "%~dp0"
echo Installing Magpie helper (one-time setup)...
if not exist .venv python -m venv .venv
if errorlevel 1 goto :fail
.venv\Scripts\python -m pip install -U "yt-dlp[default]"
if errorlevel 1 goto :fail

rem Write the native messaging host manifest with this folder's path.
set "HOST_PATH=%CD%\magpie-host.bat"
set "HOST_PATH_JSON=%HOST_PATH:\=\\%"
> com.magpie.helper.json echo {
>> com.magpie.helper.json echo   "name": "com.magpie.helper",
>> com.magpie.helper.json echo   "description": "Magpie local download helper",
>> com.magpie.helper.json echo   "path": "%HOST_PATH_JSON%",
>> com.magpie.helper.json echo   "type": "stdio",
>> com.magpie.helper.json echo   "allowed_origins": ["chrome-extension://heffdgmdkkgclkdlijfafolegpcmcjoa/"]
>> com.magpie.helper.json echo }

reg add "HKCU\Software\Google\Chrome\NativeMessagingHosts\com.magpie.helper" /ve /t REG_SZ /d "%CD%\com.magpie.helper.json" /f
if errorlevel 1 goto :fail

echo.
echo Magpie helper installed.
echo Next steps:
echo   1. Open chrome://extensions and reload Magpie (or load the extension folder unpacked).
echo   2. Open YouTube, Instagram, Facebook or LinkedIn, click Magpie, paste a link and download.
echo   3. No command window needs to stay open. Files save to your Downloads folder.
echo If Chrome was already open, restart Chrome once so it picks up the helper.
pause
exit /b 0

:fail
echo.
echo Installation failed. Make sure Python is installed and on PATH, then run install.bat again.
pause
exit /b 1
