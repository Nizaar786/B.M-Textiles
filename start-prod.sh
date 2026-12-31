#!/bin/sh
set -e

cd /app/backend
/app/backend/.venv/bin/uvicorn main:app --host 127.0.0.1 --port "${FASTAPI_PORT:-8010}" &

cd /app/frontend
exec node server.js
