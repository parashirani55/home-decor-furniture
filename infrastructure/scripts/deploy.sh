#!/usr/bin/env bash
# ==============================================================================
# Varina Furniture - Production Automated Deployment Script
# Zero-Downtime Reload for Backend, Admin, and Storefront
# ==============================================================================

set -e

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$APP_DIR"

echo "=========================================================="
echo " Deploying Varina Furniture Platform"
echo " Location: $APP_DIR"
echo " Timestamp: $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================================="

# 1. Environment Verification
if [ ! -f "$APP_DIR/.env.production" ]; then
    echo "⚠️  WARNING: .env.production file not found!"
    if [ -f "$APP_DIR/infrastructure/.env.production.example" ]; then
        echo "Creating .env.production from template..."
        cp "$APP_DIR/infrastructure/.env.production.example" "$APP_DIR/.env.production"
        echo "Please edit $APP_DIR/.env.production with your real database and JWT secrets!"
    fi
fi

# Ensure log directory exists
mkdir -p "$APP_DIR/logs"

# 2. Install Project Dependencies
echo "[1/6] Installing NPM Dependencies..."
npm install --include=dev

# 3. Database Generation & Schema Synchronization
echo "[2/6] Synchronizing Prisma Client & Database Schema..."
cd "$APP_DIR/apps/backend"
npx prisma generate
npx prisma db push --skip-generate
cd "$APP_DIR"

# 4. Build Central REST API
echo "[3/6] Building Backend REST API..."
cd "$APP_DIR/apps/backend"
npm run build
cd "$APP_DIR"

# 5. Build Executive Admin Dashboard
echo "[4/6] Building Admin Next.js Application..."
cd "$APP_DIR/apps/admin"
export NODE_ENV=production
export NEXT_PUBLIC_API_URL="https://api.varinafurniture.in"
npm run build
cd "$APP_DIR"

# 6. Build Luxury Customer Storefront
echo "[5/6] Building Storefront Next.js Application..."
cd "$APP_DIR/apps/storefront"
export NODE_ENV=production
export NEXT_PUBLIC_API_URL="https://api.varinafurniture.in"
npm run build
cd "$APP_DIR"

# 7. Zero-Downtime Process Reload via PM2
echo "[6/6] Reloading PM2 Processes..."
pm2 startOrReload "$APP_DIR/infrastructure/pm2/ecosystem.config.cjs" --update-env
pm2 save

echo "=========================================================="
echo " Deployment Successfully Completed!"
echo " PM2 Process Overview:"
pm2 status
echo "=========================================================="
