#!/bin/bash
# Start the Substrata backend server
# Usage: ./start.sh [--reload]

cd "$(dirname "$0")"
source venv/bin/activate

if [ "$1" == "--reload" ]; then
  uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
else
  uvicorn app.main:app --host 0.0.0.0 --port 8000
fi
