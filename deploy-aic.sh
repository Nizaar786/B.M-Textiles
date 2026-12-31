#!/bin/bash
set -e

DOMAIN="${1:-}"

echo "=== Deploying B.M Textiles to AIC Cloud VPS ==="

if ! command -v docker >/dev/null 2>&1; then
  echo "Installing Docker Engine..."
  sudo apt-get update
  sudo apt-get install -y ca-certificates curl
  curl -fsSL https://get.docker.com | sudo sh
fi

if command -v ufw >/dev/null 2>&1; then
  sudo ufw allow OpenSSH || true
  sudo ufw allow 80/tcp || true
  sudo ufw allow 443/tcp || true
fi

if [ -n "$DOMAIN" ]; then
  echo "Configuring automatic HTTPS SSL for $DOMAIN and www.$DOMAIN..."
  cat > ./Caddyfile <<EOF
$DOMAIN, www.$DOMAIN {
	reverse_proxy bm-textiles:3000
}
EOF
else
  echo "Configuring HTTP on port 80 (pass your .in domain later to enable HTTPS)..."
  cat > ./Caddyfile <<EOF
:80 {
	reverse_proxy bm-textiles:3000
}
EOF
fi

mkdir -p ./data
sudo docker compose up -d --build --force-recreate

echo ""
echo "=== B.M Textiles Deployed Successfully ==="
if [ -n "$DOMAIN" ]; then
  echo "Website URL: https://$DOMAIN (and https://www.$DOMAIN)"
else
  PUBLIC_IP=$(curl -s ifconfig.me || echo "<YOUR_VPS_IP>")
  echo "Website URL: http://$PUBLIC_IP"
  echo "Later, after pointing your .in domain A record to $PUBLIC_IP, run:"
  echo "  ./deploy-aic.sh yourdomain.in"
fi
