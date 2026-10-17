# 🚀 Varina Furniture — Production Server Deployment Guide

This guide walks you through deploying the complete **Varina Furniture Luxury E-Commerce Platform** to a Linux VPS (Ubuntu 20.04 / 22.04 / 24.04 LTS) using your domain names:
- **Storefront**: `https://varinafurniture.in` & `https://www.varinafurniture.in`
- **Admin Dashboard**: `https://admin.varinafurniture.in`
- **Central REST API**: `https://api.varinafurniture.in`

---

## 📋 Architecture Overview

```
                      [ Internet Clients / Browsers ]
                                    │
                                    ▼
                     [ Nginx Reverse Proxy (Port 80/443) ]
                     [ Free SSL via Let's Encrypt Certbot ]
                                    │
       ┌────────────────────────────┼────────────────────────────┐
       ▼                            ▼                            ▼
[ Storefront (Next.js) ]    [ Admin Dashboard (Next.js) ]   [ Backend REST API (Node/Express) ]
   Port: 3000                   Port: 3001                       Port: 5000
   PM2 Cluster                  PM2 Fork                         PM2 Cluster
                                                                 │
                                                                 ▼
                                                    [ MySQL Database (Port 3306) ]
```

---

## ⚡ Method 1: PM2 + Nginx (Recommended — Highest Performance)

### Step 1: DNS Records Configuration
In your domain registrar (GoDaddy, Cloudflare, Namecheap, etc.), add the following **A Records** pointing to your server's public IP address:

| Type | Name | Value / Target | TTL |
| :--- | :--- | :--- | :--- |
| **A** | `@` (or `varinafurniture.in`) | `YOUR_SERVER_IP` | Automatic / 300s |
| **A** | `www` | `YOUR_SERVER_IP` | Automatic / 300s |
| **A** | `admin` | `YOUR_SERVER_IP` | Automatic / 300s |
| **A** | `api` | `YOUR_SERVER_IP` | Automatic / 300s |

---

### Step 2: One-Click Server Initialization
SSH into your server and run the automated preparation script:

```bash
# 1. SSH into your VPS
ssh root@YOUR_SERVER_IP

# 2. Upload or clone your repository to /var/www/varina
git clone <YOUR_GIT_REPO_URL> /var/www/varina
# OR use SCP/SFTP to upload the project folder directly to /var/www/varina

# 3. Make scripts executable
cd /var/www/varina
chmod +x infrastructure/scripts/*.sh

# 4. Run base server setup (Installs Node 20, Nginx, MySQL, PM2, Certbot, Firewall)
./infrastructure/scripts/setup-server.sh
```

---

### Step 3: MySQL Database Setup
Log in to MySQL and set up the production database:

```bash
sudo mysql
```

Run these SQL commands inside the MySQL prompt:
```sql
CREATE DATABASE varina_furniture CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'varina_admin'@'localhost' IDENTIFIED BY 'YourStrongPassword2026!';
GRANT ALL PRIVILEGES ON varina_furniture.* TO 'varina_admin'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

---

### Step 4: Configure Production Environment Variables
Create your production `.env.production` file:

```bash
cp infrastructure/.env.production.example .env.production
nano .env.production
```

Update your database credentials, JWT secrets, and domain URLs:
```ini
NODE_ENV=production
PORT=5000
DATABASE_URL="mysql://varina_admin:YourStrongPassword2026!@localhost:3306/varina_furniture"
JWT_SECRET="generate_a_random_64_character_string_here"
JWT_REFRESH_SECRET="generate_another_random_64_character_string_here"
CORS_ORIGIN="https://varinafurniture.in,https://www.varinafurniture.in,https://admin.varinafurniture.in"
FRONTEND_URL="https://varinafurniture.in"
ADMIN_URL="https://admin.varinafurniture.in"
NEXT_PUBLIC_API_URL="https://api.varinafurniture.in"
```

---

### Step 5: Configure Nginx & Activate Domains
Copy the configured Nginx configuration and link it:

```bash
# Copy Nginx config
sudo cp infrastructure/nginx/varina.conf /etc/nginx/sites-available/varina

# Enable site
sudo ln -sf /etc/nginx/sites-available/varina /etc/nginx/sites-enabled/

# Remove default Nginx welcome page
sudo rm -f /etc/nginx/sites-enabled/default

# Test Nginx syntax and reload
sudo nginx -t
sudo systemctl reload nginx
```

---

### Step 6: Deploy & Start Applications
Run the automated build and zero-downtime deployment script:

```bash
./infrastructure/scripts/deploy.sh
```

This single command will:
1. Install all dependencies across workspaces.
2. Synchronize Prisma schemas with MySQL (`prisma db push`).
3. Compile TypeScript backend (`apps/backend/dist`).
4. Build Next.js production bundles for Storefront & Admin.
5. Launch and daemonize all 3 apps under PM2 with cluster mode and automatic restarts.

Check service status anytime:
```bash
pm2 status
pm2 logs
```

---

### Step 7: Issue Free Let's Encrypt SSL Certificates
Run Certbot to automatically configure HTTPS for all 3 subdomains:

```bash
sudo certbot --nginx -d varinafurniture.in -d www.varinafurniture.in -d admin.varinafurniture.in -d api.varinafurniture.in
```

Certbot will automatically obtain certificates, configure SSL in Nginx, and enable HTTP -> HTTPS redirection.

---

## 🐳 Method 2: Docker Compose (Alternative Containerized Setup)

If you prefer running via Docker containers:

```bash
# 1. Navigate to docker directory
cd infrastructure/docker

# 2. Copy and configure .env
cp ../.env.production.example .env

# 3. Build and launch all containers
docker compose -f docker-compose.prod.yml up -d --build

# 4. View container status
docker compose -f docker-compose.prod.yml ps
```

---

## 🛠️ Maintenance & Day-to-Day Operations

### Updating the Live Site After Code Changes:
Simply pull changes and run the deploy script:
```bash
cd /var/www/varina
git pull origin main
./infrastructure/scripts/deploy.sh
```

### Viewing Real-Time Logs:
```bash
pm2 logs varina-backend
pm2 logs varina-admin
pm2 logs varina-storefront
```

### Automated Database Backups:
Add a daily cron job at 3:00 AM:
```bash
(crontab -l 2>/dev/null; echo "0 3 * * * /var/www/varina/infrastructure/scripts/backup-db.sh >> /var/log/varina-backup.log 2>&1") | crontab -
```
