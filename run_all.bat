@echo off
echo ========================================================
echo   Starting India Hazard Intelligence Platform (Rakshak-X)
echo ========================================================
echo.

cd /d "%~dp0ZIP"

echo [1/2] Launching FastAPI Backend on http://localhost:8000 ...
start "Rakshak-X Backend (FastAPI)" cmd /k "cd backend && .venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 2 /nobreak >nul

echo [2/2] Launching React Frontend on http://localhost:5173 ...
start "Rakshak-X Frontend (Vite)" cmd /k "npm.cmd run dev"

echo.
echo ========================================================
echo Servers started successfully!
echo.
echo   Frontend Web App:  http://localhost:5173
echo   Backend API Docs:  http://localhost:8000/api/v1/docs
echo   Backend API Root:  http://localhost:8000/api/v1
echo ========================================================
pause
