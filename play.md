(
set -Eeuo pipefail
umask 077

cd /opt/legacy-stack/sites/dankhue-khachhang/brand-web

export PATH="/opt/native-runtime/dankhue/node_modules/node/bin:$PATH"

echo "===== 1. KIEM TRA DATABASE ====="

systemctl is-active mariadb

echo "===== 2. BACKUP DATABASE ====="

mkdir -p /root/backups/dankhue

BACKUP="/root/backups/dankhue/db-$(date +%Y%m%d-%H%M%S).sql.gz"

mariadb-dump --single-transaction \
  --routines --events --triggers \
  --databases dankhue_khachhang | gzip > "$BACKUP.tmp"

gzip -t "$BACKUP.tmp"
mv "$BACKUP.tmp" "$BACKUP"

echo "===== 3. BUILD NEXTJS ====="

NODE_OPTIONS="--max-old-space-size=1536" node scripts/native.cjs build

echo "===== 4. DONG BO TAI NGUYEN ====="

cd frontend

TARGET="$PWD/.next/standalone/frontend"

test -f "$TARGET/server.js"

mkdir -p "$TARGET/.next/static"
mkdir -p "$TARGET/public"
mkdir -p "$TARGET/src/data"

cp -a .next/static/. "$TARGET/.next/static/"
cp -a public/. "$TARGET/public/"

test -f "$PWD/src/data/faq.json"
test -d "$PWD/public/faq"

rm -f "$TARGET/src/data/faq.json"
ln -s "$PWD/src/data/faq.json" "$TARGET/src/data/faq.json"

rm -rf "$TARGET/public/faq"
ln -s "$PWD/public/faq" "$TARGET/public/faq"

echo "===== 5. RESTART DU AN ====="

pm2 restart dankhue-khachhang

sleep 5

echo "===== 6. KIEM TRA WEBSITE ====="

curl -fsS -o /dev/null \
  -w 'Native: HTTP %{http_code}\n' \
  http://127.0.0.1:3102/

curl -fsS -o /dev/null \
  -w 'Website: HTTP %{http_code}\n' \
  https://dankhue.azmedia.com.vn/

echo "===== 7. TRANG THAI ====="

pm2 list
free -h
df -h /

echo "===== CAP NHAT THANH CONG ====="
echo "BACKUP: $BACKUP"
)


3. Khi chỉ muốn khởi động lại, không build
pm2 restart dankhue-khachhang &&
sleep 3 &&
pm2 list &&
curl -I https://dankhue.azmedia.com.vn/

4. Khi có cập nhật cấu trúc database
Nếu bạn đã tạo script cập nhật database theo hướng dẫn trước:
update-dankhue-db /duong-dan/file-migration.sql