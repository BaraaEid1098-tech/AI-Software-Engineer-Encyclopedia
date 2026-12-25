#!/usr/bin/env bash
# One minute after every release: does the road from the browser to the database really work?
set -euo pipefail
URL="${URL:-http://127.0.0.1:${WEB_PORT:-8088}}"
PASSWORD="${DEMO_PASSWORD:-Demo-pass-2026}"

for i in $(seq 1 30); do
  curl -fsS "$URL/" >/dev/null 2>&1 && break
  [[ $i == 30 ]] && { echo "the site did not start"; exit 1; }
  sleep 2
done

step() { printf '%-42s' "$1"; }
ok() { echo ok; }

step "page and security headers";  curl -fsSI "$URL/" | grep -qi '^content-security-policy'; ok
step "closed without a token";     [[ "$(curl -s -o /dev/null -w '%{http_code}' "$URL/api/v1/orders")" == 401 ]]; ok
step "login"
token="$(curl -fsS "$URL/api/v1/auth/login" -H 'Content-Type: application/json' \
  -d "{\"tenant\":\"nakheel\",\"email\":\"customer@nakheel.test\",\"password\":\"$PASSWORD\"}" | sed -E 's/.*"accessToken":"([^"]+)".*/\1/')"
[[ "$token" == *.*.* ]]; ok
step "products from the database"; curl -fsS "$URL/api/v1/products" -H "Authorization: Bearer $token" | grep -q '"sku"'; ok
step "answer with a source"
curl -fsSN "$URL/api/v1/ai/ask" -H "Authorization: Bearer $token" -H 'Content-Type: application/json' \
  -d '{"question":"\u0643\u0645 \u0645\u062f\u0629 \u0627\u0644\u0625\u0631\u062c\u0627\u0639\u061f"}' | grep -q '"grounded":true'; ok
echo "all good"
