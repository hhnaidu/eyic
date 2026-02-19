#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="$ROOT_DIR/.deploy-logs"
PID_DIR="$ROOT_DIR/.deploy-pids"

mkdir -p "$LOG_DIR" "$PID_DIR"

# Stop previous deployment if present
if [[ -f "$PID_DIR/backend.pid" ]]; then
  kill "$(cat "$PID_DIR/backend.pid")" 2>/dev/null || true
  rm -f "$PID_DIR/backend.pid"
fi
if [[ -f "$PID_DIR/frontend.pid" ]]; then
  kill "$(cat "$PID_DIR/frontend.pid")" 2>/dev/null || true
  rm -f "$PID_DIR/frontend.pid"
fi

cd "$ROOT_DIR"

npm --prefix bluefarm-smart-monitor run build

nohup bash -lc 'cd "$0" && npm --prefix bluefarm-backend run start' "$ROOT_DIR" \
  >"$LOG_DIR/backend.log" 2>&1 &
echo $! > "$PID_DIR/backend.pid"

nohup bash -lc 'cd "$0" && npm --prefix bluefarm-smart-monitor run preview -- --host 0.0.0.0 --port 3001' "$ROOT_DIR" \
  >"$LOG_DIR/frontend.log" 2>&1 &
echo $! > "$PID_DIR/frontend.pid"

sleep 2

echo "Deployed locally"
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3001"
echo "Logs: $LOG_DIR"
