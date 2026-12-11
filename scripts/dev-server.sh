#!/bin/sh
# Start, stop, or check the Vite dev server.
# The server is launched in its own session, so it keeps running after this
# script (and the terminal that called it) exits.
set -eu

ROOT="$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)"
HOST=127.0.0.1
PORT=5173
LOG=/tmp/vistap-dev.log
PIDFILE=/tmp/vistap-dev.pid

listening_pid() {
  lsof -nP -iTCP:"$PORT" -sTCP:LISTEN -t 2>/dev/null | head -1 || true
}

cmd_status() {
  pid="$(listening_pid)"
  if [ -n "$pid" ]; then
    echo "running pid=$pid http://$HOST:$PORT/"
    echo "log: $LOG"
    exit 0
  fi
  echo "stopped"
  exit 1
}

cmd_stop() {
  if [ -f "$PIDFILE" ]; then
    leader="$(cat "$PIDFILE" 2>/dev/null || true)"
    if [ -n "${leader:-}" ]; then
      # Negative pid targets the session we started, including npm and Vite.
      kill -TERM -- "-$leader" 2>/dev/null || kill -TERM "$leader" 2>/dev/null || true
    fi
    rm -f "$PIDFILE"
  fi
  pid="$(listening_pid)"
  if [ -n "$pid" ]; then
    kill -TERM "$pid" 2>/dev/null || true
  fi
  i=0
  while [ "$i" -lt 10 ]; do
    [ -z "$(listening_pid)" ] && break
    i=$((i + 1))
    sleep 0.3
  done
  if [ -n "$(listening_pid)" ]; then
    echo "still listening on $PORT"
    exit 1
  fi
  echo "stopped"
}

cmd_start() {
  pid="$(listening_pid)"
  if [ -n "$pid" ]; then
    echo "already running pid=$pid http://$HOST:$PORT/"
    exit 0
  fi
  leader="$(
    python3 - "$ROOT" "$HOST" "$PORT" "$LOG" <<'PY'
import subprocess, sys
root, host, port, log_path = sys.argv[1:]
log = open(log_path, "a")
proc = subprocess.Popen(
    ["npm", "run", "dev", "--", "--host", host, "--port", port, "--strictPort"],
    cwd=root,
    stdout=log,
    stderr=subprocess.STDOUT,
    stdin=subprocess.DEVNULL,
    start_new_session=True,
)
print(proc.pid)
PY
  )"
  echo "$leader" > "$PIDFILE"
  i=0
  while [ "$i" -lt 20 ]; do
    pid="$(listening_pid)"
    if [ -n "$pid" ]; then
      echo "started pid=$pid http://$HOST:$PORT/"
      echo "log: $LOG"
      exit 0
    fi
    i=$((i + 1))
    sleep 0.5
  done
  echo "failed to start, see $LOG"
  exit 1
}

usage() {
  echo "usage: $0 {start|stop|restart|status}"
  exit 2
}

case "${1:-}" in
  start) cmd_start ;;
  stop) cmd_stop ;;
  restart) cmd_stop; cmd_start ;;
  status) cmd_status ;;
  *) usage ;;
esac
