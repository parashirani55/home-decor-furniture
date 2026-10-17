#!/usr/bin/env bash
# ==============================================================================
# Varina Furniture - One-Click Ubuntu Server Setup Script
# Target OS: Ubuntu 20.04 / 22.04 / 24.04 LTS
# ==============================================================================

set -e

echo "=========================================================="
echo " Starting Varina Furniture Luxury Atelier Server Setup..."
echo "=========================================================="

# 1. Update and Upgrade Base System
echo "[1/8] Updating system packages..."
sudo apt-get update -y && sudo apt-get upgrade -y
sudo apt-get install -y curl wget git build-essential ufw software-properties-common certbot python3-certbot-nginx

# 2. Install Node.js 20 LTS
echo "[2/8] Installing Node.js 20.x LTS..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi
echo "Node version: $(node -v)"
echo "NPM version: $(npm -v)"

# 3. Install Global Process Manager (PM2)
echo "[3/8] Installing PM2 Process Manager..."
sudo npm install -g pm2
pm2 startup systemd -u $USER --hp $HOME || true

# 4. Install & Enable MySQL Server (if not installed)
echo "[4/8] Setting up MySQL Server..."
if ! command -v mysql &> /dev/null; then
    sudo apt-get install -y mysql-server
    sudo systemctl enable mysql
    sudo systemctl start mysql
    echo "MySQL installed and running."
else
    echo "MySQL is already installed."
fi

# 5. Install & Configure Nginx
echo "[5/8] Setting up Nginx Web Server..."
sudo apt-get install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx

# 6. Configure UFW Firewall
echo "[6/8] Securing Server with UFW Firewall..."
sudo ufw allow 'OpenSSH'
sudo ufw allow 'Nginx Full'
sudo ufw --force enable
sudo ufw status

# 7. Create Application Directory Structure
echo "[7/8] Preparing Application Directories..."
sudo mkdir -p /var/www/varina
sudo chown -R $USER:$USER /var/www/varina
mkdir -p /var/www/varina/logs
mkdir -p /var/www/certbot

# 8. Complete
echo "=========================================================="
echo " Server Base Setup Complete!"
echo " Next Steps:"
echo " 1. Clone or copy your project repository to /var/www/varina"
echo " 2. Configure /var/www/varina/.env.production"
echo " 3. Copy infrastructure/nginx/varina.conf to /etc/nginx/sites-available/varina"
echo " 4. Run: sudo ln -sf /etc/nginx/sites-available/varina /etc/nginx/sites-enabled/"
echo " 5. Run: sudo nginx -t && sudo systemctl reload nginx"
echo " 6. Run: ./infrastructure/scripts/deploy.sh"
echo " 7. Issue Free SSL with: sudo certbot --nginx -d varinafurniture.in -d www.varinafurniture.in -d admin.varinafurniture.in -d api.varinafurniture.in"
echo "=========================================================="
