#!/usr/bin/env bash
# ==============================================================================
# Varina Furniture - Automated MySQL Database Backup Script
# Keeps rolling 7-day backups with gzip compression
# ==============================================================================

set -e

BACKUP_DIR="/var/backups/varina-db"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DB_NAME="varina_furniture"
DB_USER="root"
# If MySQL requires password, specify: DB_PASS="your_password"

mkdir -p "$BACKUP_DIR"

echo "Backing up Varina Furniture Database..."
BACKUP_FILE="$BACKUP_DIR/varina_db_$TIMESTAMP.sql.gz"

# Dump and compress
mysqldump -u "$DB_USER" "$DB_NAME" | gzip -9 > "$BACKUP_FILE"

echo "Backup created at: $BACKUP_FILE"
ls -lh "$BACKUP_FILE"

# Remove backups older than 7 days
find "$BACKUP_DIR" -type f -name "varina_db_*.sql.gz" -mtime +7 -delete
echo "Old backups pruned (retention: 7 days)."
