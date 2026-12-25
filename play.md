(
set -Eeuo pipefail

cd /opt/legacy-stack/sites/dankhue-khachhang/brand-web

export PATH="/opt/native-runtime/dankhue/node_modules/node/bin:$PATH"

echo "===== 1. KIEM TRA MOI TRUONG ====="

node -v
npm -v
systemctl is-active mariadb

echo "===== 2. BUILD NEXTJS ====="

NODE_OPTIONS="--max-old-space-size=1536" node scripts/native.cjs build

echo "===== 3. DONG BO TAI NGUYEN ====="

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

echo "===== 4. RESTART DU AN ====="

pm2 restart dankhue-khachhang

sleep 5

echo "===== 5. KIEM TRA WEBSITE ====="

curl -fsS --max-time 30 -o /dev/null \
  -w 'Native: HTTP %{http_code}\n' \
  http://127.0.0.1:3102/

curl -fsS --max-time 30 -o /dev/null \
  -w 'Website: HTTP %{http_code}\n' \
  https://dankhue.azmedia.com.vn/

echo "===== 6. TRANG THAI HE THONG ====="

pm2 list
free -h
df -h /

echo "===== BUILD VA CAP NHAT THANH CONG ====="
)

<!-- 3. Khi chỉ muốn khởi động lại, không build
pm2 restart dankhue-khachhang &&
sleep 3 &&
pm2 list &&
curl -I https://dankhue.azmedia.com.vn/

4. Khi có cập nhật cấu trúc database
Nếu bạn đã tạo script cập nhật database theo hướng dẫn trước:
update-dankhue-db /duong-dan/file-migration.sql -->