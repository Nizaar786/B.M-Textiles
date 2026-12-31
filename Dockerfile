FROM node:20-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 python3-venv python3-pip \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Backend setup
COPY backend/requirements.txt ./backend/requirements.txt
RUN python3 -m venv /app/backend/.venv \
    && /app/backend/.venv/bin/pip install --no-cache-dir -r /app/backend/requirements.txt
COPY backend ./backend

# Frontend setup
COPY frontend/package*.json ./frontend/
RUN npm --prefix /app/frontend install --omit=dev
COPY frontend ./frontend

COPY start-prod.sh ./start-prod.sh
RUN chmod +x /app/start-prod.sh

ENV PORT=3000
ENV FASTAPI_HOST=127.0.0.1
ENV FASTAPI_PORT=8010

EXPOSE 3000

CMD ["/app/start-prod.sh"]
