#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "Usage: $0 <frontend_url> <backend_url>"
  echo "Example: $0 https://app.example.com https://api.example.com"
  exit 1
fi

FRONTEND_URL="${1%/}"
BACKEND_URL="${2%/}"

echo "Checking backend health..."
curl -fsS "$BACKEND_URL/health" | sed -n '1,2p'

echo
echo "Checking frontend reachability..."
curl -I -fsS "$FRONTEND_URL" | sed -n '1,5p'

echo
echo "Checking backend auth route is reachable (expected 400/401/404 acceptable)..."
STATUS="$(curl -s -o /dev/null -w '%{http_code}' "$BACKEND_URL/auth/me")"
echo "HTTP $STATUS from $BACKEND_URL/auth/me"

echo
echo "Smoke test completed."
