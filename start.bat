@echo off
title SIF Precursor Intelligence Engine
echo.
echo  ===================================================
echo   SIF Precursor Intelligence Engine
echo   Oil India Limited  ^|  SIH 2026  ^|  SIH26165
echo  ===================================================
echo.

:: Install Python deps if needed
echo [1/3] Checking Python dependencies...
pip install -r backend\requirements.txt --quiet
echo       Done.

:: Generate seed data if missing
if not exist backend\data\reports.json (
    echo [2/3] Generating seed dataset...
    python backend\data\seed_generator.py
    echo       Done.
) else (
    echo [2/3] Seed data found. Skipping generation.
)

:: Start backend in new window
echo [3/3] Starting Flask backend on port 5000...
start "SIF Backend" cmd /k "cd /d %~dp0backend && python app.py"

:: Give backend 3 seconds to start
timeout /t 3 /nobreak > nul

:: Start frontend
echo      Starting Vite frontend on port 3000...
start "SIF Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

:: Give frontend 3 seconds
timeout /t 3 /nobreak > nul

echo.
echo  ✅  Both services started!
echo      Frontend: http://localhost:3000
echo      Backend:  http://localhost:5000/api/health
echo.
echo  NOTE: First run downloads the ~80MB sentence-transformers model.
echo  This may take 2-5 minutes. The backend will be ready when you see:
echo  "✅ Ready."
echo.
start "" "http://localhost:3000"
pause
