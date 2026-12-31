# B.M Textiles — Prestigious Textiles Showroom & Custom Tailoring

Full-stack website for **B.M Textiles (Prestigious Textiles Showroom)** in Puducherry, built with a **Node.js (Express)** frontend and a **FastAPI** backend.

## Showroom Details
- **Showroom**: B.M Textiles — Prestigious Textiles Showroom (`பி. எம். டெக்ஸ்டைல்ஸ்`)
- **Address**: No. 69, Chinna Subrayapillai Street (Landmark: Noor Textiles Opposite), Puducherry - 605001
- **WhatsApp & Contact**: `+91 94879 76770` (`9487976770`)
- **Services**: Shirting, Suiting, Pant Cloths, Combo Gift Boxes, Custom Shirt & Pant Stitching, Blazers & Coats

## Architecture
- `backend/` — FastAPI + Pydantic + SQLite (`main.py`) running on `http://127.0.0.1:8010`
- `frontend/` — Node.js Express server (`server.js`) serving the website on `http://127.0.0.1:3000` and proxying `/api/*` to FastAPI

## Running Locally

### Option 1: Start Both Servers Together (PowerShell)
```powershell
.\start.ps1
```

### Option 2: Start Manually in Two Terminals

**Terminal 1 — FastAPI Backend:**
```powershell
cd d:\BM_Textiles\backend
.\.venv\Scripts\uvicorn.exe main:app --host 127.0.0.1 --port 8010 --reload
```

**Terminal 2 — Node.js Frontend:**
```powershell
cd d:\BM_Textiles\frontend
npm start
```

Open `http://127.0.0.1:3000` in your browser.
