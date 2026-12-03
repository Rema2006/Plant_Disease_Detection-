@echo off
title AgriScan - AI Diagnostics Workspace launcher

echo ====================================================================
echo                 AGRISCAN STUDIO LOCAL LAUNCHER
echo ====================================================================
echo.

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not added to your system PATH variable.
    echo Please install Python 3.8+ from https://www.python.org before running this script.
    echo.
    pause
    exit /b 1
)

:: Create Virtual Environment if it does not exist
if not exist venv (
    echo [SETUP] Creating a local virtual environment (venv)...
    python -m venv venv
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to compile venv environment. Check system permissions.
        pause
        exit /b 1
    )
    echo [SETUP] Virtual environment compiled successfully.
)

:: Activate Virtual Environment
echo [SETUP] Activating virtual environment...
call venv\Scripts\activate.bat
if %errorlevel% neq 0 (
    echo [ERROR] Activation failed.
    pause
    exit /b 1
)

:: Install Dependencies
echo [SETUP] Syncing external requirements and packages...
python -m pip install --upgrade pip >nul 2>&1
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [WARNING] Some dependencies failed to install. Check your network connection.
)

:: Create default .env template if not present
if not exist .env (
    echo [SETUP] Creating empty .env configuration file templates...
    echo GEMINI_API_KEY=your_google_ai_studio_api_key_here > .env
    echo PORT=5000 >> .env
)

echo.
echo ====================================================================
echo  AGRISCAN IS READY!
echo ====================================================================
echo  Local URL:  http://127.0.0.1:5000
echo. 
echo  * If your GEMINI_API_KEY is unset in .env, AgriScan will operate
echo    under safe offline mock demonstration settings!
echo  * Keep this terminal window open to preserve backend connections.
echo ====================================================================
echo.

python app.py
pause
