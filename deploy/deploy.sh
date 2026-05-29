#!/bin/bash
# ============================================================
# WYDR — VPS Deployment Script
# ============================================================
# Usage: chmod +x deploy/deploy.sh && ./deploy/deploy.sh
#
# Prerequisites on VPS:
#   - Ubuntu 22.04+ / Debian 12+
#   - SSH access with sudo
#   - Domain DNS A record pointing to VPS IP
# ============================================================

set -euo pipefail

# ---- Colors ----
RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
NC='\033[0m'

log()  { echo -e "${GREEN}[WYDR]${NC} $1"; }
warn() { echo -e "${RED}[WYDR]${NC} $1"; }
info() { echo -e "${CYAN}[WYDR]${NC} $1"; }

# ============================================================
# STEP 1: System packages
# ============================================================
log "Step 1/6 — Installing system packages..."
sudo apt-get update -qq
sudo apt-get install -y -qq git curl nginx certbot python3-certbot-nginx

# ============================================================
# STEP 2: Install Docker (if not present)
# ============================================================
if ! command -v docker &> /dev/null; then
    log "Step 2/6 — Installing Docker..."
    curl -fsSL https://get.docker.com | sudo sh
    sudo usermod -aG docker "$USER"
    info "Docker installed. You may need to log out and back in for group changes."
else
    log "Step 2/6 — Docker already installed, skipping."
fi

# ============================================================
# STEP 3: Clone / update repository
# ============================================================
APP_DIR="$HOME/wydr"

if [ -d "$APP_DIR" ]; then
    log "Step 3/6 — Updating existing repository..."
    cd "$APP_DIR"
    git pull origin main
else
    log "Step 3/6 — Cloning repository..."
    read -rp "GitHub repo URL (e.g. https://github.com/user/WYDR.git): " REPO_URL
    git clone "$REPO_URL" "$APP_DIR"
    cd "$APP_DIR"
fi

# ============================================================
# STEP 4: Environment configuration
# ============================================================
if [ ! -f .env.local ]; then
    log "Step 4/6 — Creating .env.local..."
    cat > .env.local << 'ENVEOF'
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# AI OCR (optional — only needed for receipt scanning)
GEMINI_API_KEY=your-gemini-api-key
ENVEOF
    warn ">>> EDIT .env.local with your real keys before continuing!"
    warn ">>> Run: nano .env.local"
    exit 1
else
    log "Step 4/6 — .env.local exists, skipping."
fi

# ============================================================
# STEP 5: Build & run Docker
# ============================================================
log "Step 5/6 — Building and starting Docker containers..."

# Source env for build args
set -a
source .env.local
set +a

docker compose up -d --build

info "Container status:"
docker compose ps

# ============================================================
# STEP 6: Nginx + SSL
# ============================================================
log "Step 6/6 — Configuring Nginx & SSL..."

read -rp "Your domain name (e.g. wydr.example.com): " DOMAIN

# Generate nginx config from template
sudo cp deploy/nginx.conf /etc/nginx/sites-available/wydr
sudo sed -i "s/yourdomain.com/$DOMAIN/g" /etc/nginx/sites-available/wydr

# Enable site
sudo ln -sf /etc/nginx/sites-available/wydr /etc/nginx/sites-enabled/wydr
sudo rm -f /etc/nginx/sites-enabled/default

# Test config
sudo nginx -t

# Reload nginx (HTTP only first, for Certbot challenge)
sudo systemctl reload nginx

# Obtain SSL certificate
read -rp "Email for Let's Encrypt notifications: " SSL_EMAIL
sudo certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" --non-interactive --agree-tos -m "$SSL_EMAIL"

# Auto-renewal cron
sudo systemctl enable certbot.timer

echo ""
log "=============================="
log "  DEPLOYMENT COMPLETE!"
log "=============================="
info "  URL: https://$DOMAIN"
info "  Container: docker compose ps"
info "  Logs: docker compose logs -f"
info "  Rebuild: docker compose up -d --build"
echo ""
