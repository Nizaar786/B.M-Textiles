Write-Host "Starting B.M Textiles FastAPI backend (port 8010)..." -ForegroundColor Cyan
$backend = Start-Process -FilePath "d:\BM_Textiles\backend\.venv\Scripts\uvicorn.exe" `
  -ArgumentList "main:app", "--host", "127.0.0.1", "--port", "8010" `
  -WorkingDirectory "d:\BM_Textiles\backend" `
  -PassThru

Write-Host "Starting B.M Textiles Node.js frontend (port 3005)..." -ForegroundColor Green
$env:PORT = "3005"
$frontend = Start-Process -FilePath "node" `
  -ArgumentList "server.js" `
  -WorkingDirectory "d:\BM_Textiles\frontend" `
  -PassThru

Write-Host ""
Write-Host "B.M Textiles Website: http://127.0.0.1:3005" -ForegroundColor Yellow
Write-Host "FastAPI Docs:         http://127.0.0.1:8010/docs" -ForegroundColor Yellow
Write-Host "Press Ctrl+C or close this script after stopping processes (PIDs: $($backend.Id), $($frontend.Id))."
