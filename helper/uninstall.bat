@echo off
reg delete "HKCU\Software\Google\Chrome\NativeMessagingHosts\com.magpie.helper" /f
echo Magpie helper unregistered. You can delete the .venv folder and com.magpie.helper.json if you want.
pause
