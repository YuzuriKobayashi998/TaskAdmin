#!/bin/bash
# TaskAdminをEC2(Amazon Linux 2023)に入れて起動する。
# 初回は設定を質問する。2回目以降は最新のmainを取り込んで入れ直す。
# 使い方: sudo bash setup.sh
set -euo pipefail

REPO=https://github.com/YuzuriKobayashi998/TaskAdmin.git
BASE=/opt/taskadmin
SRC=$BASE/src
ENV_FILE=/etc/taskadmin/api.env

cd /

if [ "$(id -u)" -ne 0 ]; then
  echo "sudo を付けて実行してください: sudo bash setup.sh" >&2
  exit 1
fi

echo "== 1/6 必要なソフトを入れる"
dnf install -y git nginx unzip java-17-amazon-corretto-devel nodejs24 nodejs24-npm

echo "== 2/6 スワップ(メモリの補助)を用意する"
if [ ! -f /swapfile ]; then
  dd if=/dev/zero of=/swapfile bs=1M count=2048 status=none
  chmod 600 /swapfile
  mkswap /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
swapon --show=NAME --noheadings | grep -qx /swapfile || swapon /swapfile

echo "== 3/6 設定ファイルを用意する"
id taskadmin >/dev/null 2>&1 || useradd --system --home-dir "$BASE" --shell /sbin/nologin taskadmin
mkdir -p "$BASE/api" /etc/taskadmin
chown taskadmin: "$BASE" "$BASE/api"
if [ ! -f "$ENV_FILE" ]; then
  read -rp "RDSのエンドポイント: " db_host
  read -rp "DBのユーザー名 [admin]: " db_user
  read -rsp "DBのパスワード(入力しても表示されません): " db_password
  echo
  if [ -z "$db_host" ] || [[ ! $db_password =~ ^[A-Za-z0-9]+$ ]]; then
    echo "エンドポイントが空か、パスワードに英数字以外が含まれています。やり直してください。" >&2
    exit 1
  fi
  (
    umask 077
    cat > "$ENV_FILE" <<EOF
DB_URL=jdbc:mysql://$db_host:3306/taskadmin?sslMode=REQUIRED&createDatabaseIfNotExist=true
DB_USERNAME=${db_user:-admin}
DB_PASSWORD=$db_password
JWT_SECRET=$(openssl rand -hex 32)
CORS_ALLOWED_ORIGINS=http://localhost:3000
SERVER_ADDRESS=127.0.0.1
EOF
  )
fi

echo "== 4/6 ソースコードを取得する"
if [ -d "$SRC/.git" ]; then
  runuser -u taskadmin -- git -C "$SRC" pull --ff-only
else
  runuser -u taskadmin -- git clone "$REPO" "$SRC"
fi

echo "== 5/6 ビルドする(5〜10分かかることがあります)"
systemctl stop taskadmin-web taskadmin-api 2>/dev/null || true
# ビルドに失敗したら、止めたサービスを起動し直してから終わる
trap 'echo "ビルドに失敗しました。元のサービスを起動し直します" >&2; systemctl start taskadmin-api taskadmin-web || true' ERR
runuser -u taskadmin -- env HOME="$BASE" bash -c "cd '$SRC/admin_backend' && ./mvnw -q -B -DskipTests package"
runuser -u taskadmin -- env HOME="$BASE" NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_API_BASE_URL=/api \
  bash -c "cd '$SRC/admin_front' && npm ci --no-audit --no-fund && npm run build"
install -o taskadmin -g taskadmin -m 644 "$SRC"/admin_backend/target/admin-*.jar "$BASE/api/app.jar"
trap - ERR

echo "== 6/6 起動する"
install -m 644 "$SRC/deploy/taskadmin-api.service" "$SRC/deploy/taskadmin-web.service" /etc/systemd/system/
install -m 644 "$SRC/deploy/nginx-taskadmin.conf" /etc/nginx/conf.d/taskadmin.conf
nginx -t
systemctl daemon-reload
systemctl enable nginx taskadmin-api taskadmin-web
systemctl restart taskadmin-api taskadmin-web nginx

echo "起動を待っています..."
for _ in $(seq 60); do
  web=$(curl -s -o /dev/null -w '%{http_code}' http://localhost/user/login || true)
  # ログインしていないので、APIが動いていれば401が返る
  api=$(curl -s -o /dev/null -w '%{http_code}' http://localhost/api/users/mypage || true)
  if [ "$web" = 200 ] && [ "$api" = 401 ]; then
    echo "成功: 画面とAPIが動いています"
    exit 0
  fi
  sleep 3
done
echo "失敗: 画面=$web API=$api" >&2
echo "原因の確認: sudo journalctl -u taskadmin-api -u taskadmin-web -n 50 --no-pager" >&2
exit 1
