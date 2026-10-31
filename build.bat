@echo off
setlocal
cd /d "%~dp0"
where cl >nul 2>nul
if not errorlevel 1 goto msvc
where g++ >nul 2>nul
if not errorlevel 1 goto mingw
echo No C++ compiler found.
echo Install Visual Studio Build Tools with Desktop development with C++.
echo Open an x64 Native Tools Command Prompt, then run this file again.
pause
exit /b 1
:msvc
cl /nologo /std:c++17 /EHsc /O2 /W4 /utf-8 main.cpp /Fe:Zonefall.exe /link /SUBSYSTEM:WINDOWS gdiplus.lib user32.lib gdi32.lib
if errorlevel 1 goto failed
goto success
:mingw
g++ -std=c++17 -O2 -Wall -Wextra -municode -mwindows main.cpp -o Zonefall.exe -lgdiplus -luser32 -lgdi32 -static-libgcc -static-libstdc++
if errorlevel 1 goto failed
:success
echo Built Zonefall.exe. Double-click it to play.
pause
exit /b 0
:failed
echo Build failed. Read the compiler messages above.
pause
exit /b 1
