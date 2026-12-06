#!/usr/bin/env bash
# ==============================================================================
# Daily MySQL 8.0 & Uploads Backup Script — SMK Marhas Margahayu
# Recommended Cron (02:00 WIB daily):
#   0 2 * * * /var/www/Company_Profile_Marhas/scripts/backup-mysql.sh >> /var/log/marhas-backup.log 2>&1
# ==============================================================================

set -euo pipefail

BACKUP_ROOT="${BACKUP_ROOT:-/var/backups/smk-marhas}"
APP_DIR="${APP_DIR:-/var/www/Company_Profile_Marhas}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_NAME="${DB_NAME:-smk_marhas_db}"
DB_USER="${DB_USER:-marhas_app}"
# Set MYSQL_PWD in environment or ~/.my.cnf (chmod 600) so password is never visible in ps aux

STAMP="$(date +%Y-%m-%d_%H-%M-%S)"
DB_DIR="${BACKUP_ROOT}/mysql"
MEDIA_DIR="${BACKUP_ROOT}/media"

mkdir -p "${DB_DIR}" "${MEDIA_DIR}"

echo "[$(date -Iseconds)] Starting backup for ${DB_NAME}..."

DB_OUT="${DB_DIR}/${DB_NAME}_${STAMP}.sql.gz"
mysqldump \
  --host="${DB_HOST}" \
  --port="${DB_PORT}" \
  --user="${DB_USER}" \
  --single-transaction \
  --quick \
  --routines \
  --triggers \
  --default-character-set=utf8mb4 \
  "${DB_NAME}" | gzip -9 > "${DB_OUT}"

echo "[$(date -Iseconds)] Database dump saved: ${DB_OUT} ($(du -h "${DB_OUT}" | cut -f1))"

UPLOADS_PATH="${APP_DIR}/backend/storage/uploads"
if [ -d "${UPLOADS_PATH}" ]; then
  MEDIA_OUT="${MEDIA_DIR}/uploads_${STAMP}.tar.gz"
  tar -czf "${MEDIA_OUT}" -C "${APP_DIR}/backend/storage" uploads
  echo "[$(date -Iseconds)] Uploads archive saved: ${MEDIA_OUT} ($(du -h "${MEDIA_OUT}" | cut -f1))"
else
  echo "[$(date -Iseconds)] Warning: uploads directory not found at ${UPLOADS_PATH}, skipping media archive."
fi

# Prune archives older than RETENTION_DAYS
find "${DB_DIR}" -type f -name "*.sql.gz" -mtime +"${RETENTION_DAYS}" -delete
find "${MEDIA_DIR}" -type f -name "*.tar.gz" -mtime +"${RETENTION_DAYS}" -delete

echo "[$(date -Iseconds)] Backup finished cleanly (retention: ${RETENTION_DAYS} days)."
