@echo off
chcp 65001 >nul
rem Bu dosya: pages\html\admin\admin-baslat.bat
rem Sunucu proje kokunden calismali; bu yuzden 3 seviye yukari cikiyoruz.
cd /d "%~dp0..\..\.."

where python >nul 2>nul
if %errorlevel%==0 (
    start "Emirhan Admin Sunucusu" cmd /k "python pages\html\admin\admin-baslat.py"
    goto sunucuHazir
)

where py >nul 2>nul
if %errorlevel%==0 (
    start "Emirhan Admin Sunucusu" cmd /k "py pages\html\admin\admin-baslat.py"
    goto sunucuHazir
)

echo Python bulunamadi. Lutfen https://www.python.org/downloads/ adresinden Python kurun.
pause
exit /b 1

:sunucuHazir
timeout /t 3 >nul
start "" "http://localhost:8090/pages/html/admin/index.html"
