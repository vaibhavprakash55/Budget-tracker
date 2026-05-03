@echo off
echo Starting ProBudget Premium (Refactored)...
echo.

if not exist node_modules (
    echo [1/2] Installing root dependencies...
    call npm install
)

if not exist frontend\node_modules (
    echo [1/2] Installing frontend dependencies...
    cd frontend && call npm install && cd ..
)

if not exist backend\node_modules (
    echo [1/2] Installing backend dependencies...
    cd backend && call npm install && cd ..
)

echo [2/3] Starting Backend Server...
start /b cmd /c "cd backend && npm run dev"

echo.
echo [3/3] Launching React Dev Server...
echo.
echo IMPORTANT: Keep this window open while using the app!
echo.
cd frontend && call npm run dev
pause
