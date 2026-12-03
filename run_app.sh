#!/bin/bash

# Clear terminal screen
clear

echo "===================================================================="
echo "                 AGRISCAN STUDIO LOCAL LAUNCHER"
echo "===================================================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python 3 is not installed or not in your system environment PATH."
    echo "Please install Python 3.8+ using homebrew or your local package manager."
    echo ""
    read -p "Press enter to exit..."
    exit 1
fi

# Create Virtual Environment if it does not exist
if [ ! -d "venv" ]; then
    echo "[SETUP] Creating a local virtual environment (.venv)..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo "[ERROR] Failed to compile venv environment. Try running: apt-get install python3-venv"
        read -p "Press enter to exit..."
        exit 1
    fi
    echo "[SETUP] Virtual environment compiled successfully."
fi

# Activate Virtual Environment
echo "[SETUP] Activating virtual environment..."
source venv/bin/activate
if [ $? -ne 0 ]; then
    echo "[ERROR] Activation failed."
    read -p "Press enter to exit..."
    exit 1
fi

# Install Dependencies
echo "[SETUP] Syncing external requirements and packages..."
python3 -m pip install --upgrade pip > /dev/null 2>&1
pip3 install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "[WARNING] Some dependencies failed to install. Please check your network connection."
fi

# Create default .env template if not present
if [ ! -f ".env" ]; then
    echo "[SETUP] Creating empty .env configuration file templates..."
    echo "GEMINI_API_KEY=your_google_ai_studio_api_key_here" > .env
    echo "PORT=5000" >> .env
fi

echo ""
echo "===================================================================="
echo "  AGRISCAN IS READY!"
echo "===================================================================="
echo "  Local URL:  http://127.0.0.1:5000"
echo ""
echo "  * If your GEMINI_API_KEY is unset in .env, AgriScan will operate"
echo "    under safe offline mock demonstration settings!"
echo "  * Keep this terminal window open to preserve backend connections."
echo "===================================================================="
echo ""

python3 app.py
