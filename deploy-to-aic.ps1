param(
  [Parameter(Mandatory = $true)]
  [string]$ServerIp,

  [Parameter(Mandatory = $false)]
  [string]$Domain = ""
)

$archive = Join-Path $env:TEMP "bm_textiles_deploy.tar.gz"
if (Test-Path $archive) { Remove-Item $archive -Force }

Write-Host "Packaging B.M Textiles (excluding local venv & node_modules)..." -ForegroundColor Cyan
Push-Location "d:\BM_Textiles"
tar -czf $archive `
  --exclude="backend/.venv" `
  --exclude="backend/__pycache__" `
  --exclude="backend/*.db" `
  --exclude="frontend/node_modules" `
  --exclude=".git" `
  backend frontend Dockerfile docker-compose.yml Caddyfile start-prod.sh deploy-aic.sh .dockerignore
Pop-Location

if ($LASTEXITCODE -ne 0) {
  Write-Error "Packaging failed."
  exit 1
}

Write-Host "Uploading package to AIC Cloud VPS ($ServerIp)..." -ForegroundColor Cyan
ssh "root@$ServerIp" "mkdir -p /root/bm_textiles"
scp $archive "root@${ServerIp}:/tmp/bm_textiles_deploy.tar.gz"
if ($LASTEXITCODE -ne 0) {
  Write-Error "Upload failed. Check your ServerIp and SSH access."
  exit 1
}

Write-Host "Extracting and starting Docker + Caddy HTTPS on AIC Cloud..." -ForegroundColor Green
$remoteCmd = "tar -xzf /tmp/bm_textiles_deploy.tar.gz -C /root/bm_textiles && rm -f /tmp/bm_textiles_deploy.tar.gz && cd /root/bm_textiles && chmod +x deploy-aic.sh start-prod.sh && ./deploy-aic.sh $Domain"
ssh "root@$ServerIp" $remoteCmd
