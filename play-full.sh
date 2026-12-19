#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="/opt/legacy-stack/sites/dankhue-khachhang"
APP_DIR="$ROOT_DIR/brand-web"
PROJECT="dankhue-khachhang"
MIGRATION_FILE="database/mariadb/024-nang-cap-vps-19-12-2026.sql"
APPLY_DB_MIGRATION="${APPLY_DB_MIGRATION:-0}"
SYNC_GIT="${SYNC_GIT:-0}"
HEALTHCHECK_URL="${HEALTHCHECK_URL:-https://dankhue.azmedia.com.vn}"

cd "$ROOT_DIR"

echo "===== 1. KIEM TRA SOURCE CODE ====="
git status --short
test "$(git branch --show-current)" = "main"

if [[ "$SYNC_GIT" == "1" ]]; then
    echo "===== 2. DONG BO NHANH MAIN ====="
    git fetch origin main
    git diff --stat HEAD..origin/main
    git pull --ff-only origin main
fi

echo "===== 3. COMMIT HIEN TAI ====="
git log -1 --oneline

cd "$APP_DIR"

dc() {
    local compose_files=(-f docker-compose.yml)
    if [[ -f docker-compose.prod.yml ]]; then
        compose_files+=(-f docker-compose.prod.yml)
    fi
    docker compose -p "$PROJECT" "${compose_files[@]}" "$@"
}

echo "===== 4. KIEM TRA CAU HINH DOCKER ====="
dc config --quiet

echo "===== 5. KHOI DONG DATABASE VA DOI HEALTHY ====="
dc up -d --wait db

if [[ "$APPLY_DB_MIGRATION" == "1" ]]; then
    echo "===== 6. BACKUP DATABASE TRUOC KHI MIGRATE ====="
    BACKUP_FILE="$ROOT_DIR/sao-luu-truoc-024-$(date +%Y%m%d-%H%M%S).sql"
    dc exec -T db sh -c \
        'mariadb-dump --single-transaction -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' \
        > "$BACKUP_FILE"
    test -s "$BACKUP_FILE"
    echo "Backup: $BACKUP_FILE"
    tail -n 1 "$BACKUP_FILE"

    echo "===== 7. AP DUNG MIGRATION DATABASE ====="
    test -f "$MIGRATION_FILE"
    dc exec -T db sh -c \
        'mariadb --default-character-set=utf8mb4 -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' \
        < "$MIGRATION_FILE"
else
    echo "===== 6. BO QUA MIGRATION DATABASE ====="
    echo "Dung APPLY_DB_MIGRATION=1 neu can ap dung 024 cho database hien huu."
fi

echo "===== 8. BUILD FRONTEND KHONG CACHE ====="
dc build --no-cache frontend

echo "===== 9. KHOI DONG LAI FRONTEND ====="
dc up -d --no-deps --no-build --force-recreate --wait frontend

echo "===== 10. DAM BAO NGINX DANG CHAY ====="
dc up -d --no-build --wait nginx

echo "===== 11. KIEM TRA VA RELOAD NGINX ====="
dc exec -T nginx nginx -t
dc exec -T nginx nginx -s reload

echo "===== 12. KIEM TRA CONTAINER ====="
dc ps

echo "===== 13. KIEM TRA LOG FRONTEND ====="
dc logs --tail=30 frontend

echo "===== 14. KIEM TRA WEBSITE ====="
curl -fsSL --retry 5 --retry-delay 3 --max-time 30 \
    -o /dev/null \
    -w 'HTTP STATUS: %{http_code}\n' \
    "$HEALTHCHECK_URL"

echo "===== CAP NHAT THANH CONG ====="
