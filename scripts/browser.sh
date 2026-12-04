#!/usr/bin/env bash
# The browser class's program: Chromium, maximized with its own toolbar, on the
# display the desktop already started. Run as `sandbox-desktop browser`, so the X server, the window
# manager and the VNC pair are that script's business and this one only draws
# into them.
#
# Also supports lifecycle subcommands:
#   browser status   — JSON status of Chromium, CDP port, profile, and extensions
#   browser start    — start or resume the persistent Chromium session
#   browser stop     — cleanly stop Chromium (preserving /work/.browser profile)
#   browser suspend  — freeze Chromium processes in-place via SIGSTOP
#   browser resume   — thaw suspended Chromium processes via SIGCONT (or start if stopped)
#   browser cdp      — print the active CDP WebSocket / HTTP endpoint
#
# Persistent profile defaults to /work/.browser so cookies, IndexedDB, LocalStorage,
# 1Password, LastPass, and Hanzo Extension state survive sandbox pause/resume.
set -euo pipefail

PORT="${SANDBOX_CDP_PORT:-9222}"
PROFILE="${SANDBOX_BROWSER_PROFILE:-/work/.browser}"
START="${SANDBOX_BROWSER_START:-https://post.hanzo.ai}"
SCREEN="${SANDBOX_SCREEN:-1280x800x24}"
WIDTH="${SCREEN%%x*}"
REST="${SCREEN#*x}"
HEIGHT="${REST%%x*}"
STATE_DIR="${PROFILE}/.state"
PID_FILE="${STATE_DIR}/chromium.pid"
STOPPED_FLAG="${STATE_DIR}/stopped"
SUSPENDED_FLAG="${STATE_DIR}/suspended"

# Extension IDs pre-installed via Chromium policy + external extensions:
# - 1Password: aeblfdkhhhdcdjpifhhbdiojplfjncoa
# - LastPass:  hdokiejnpimakedhajhdlcegeplioahd
# - Hanzo AI:  biingenefmanpecedoafkfajbnlgdmbl
EXT_1PASSWORD="aeblfdkhhhdcdjpifhhbdiojplfjncoa"
EXT_LASTPASS="hdokiejnpimakedhajhdlcegeplioahd"
EXT_HANZO="biingenefmanpecedoafkfajbnlgdmbl"

log() { printf '[browser] %s\n' "$*" >&2; }

mkdir -p "${PROFILE}" "${STATE_DIR}"

find_chromium_pid() {
  if [[ -f "${PID_FILE}" ]]; then
    local pid
    pid="$(cat "${PID_FILE}" 2>/dev/null || true)"
    if [[ -n "${pid}" ]] && kill -0 "${pid}" 2>/dev/null; then
      echo "${pid}"
      return 0
    fi
  fi
  pgrep -f "chromium.*--user-data-dir=${PROFILE}" | head -n 1 || true
}

cmd_status() {
  local pid state
  pid="$(find_chromium_pid)"
  if [[ -z "${pid}" ]]; then
    state="stopped"
  elif [[ -f "${SUSPENDED_FLAG}" ]]; then
    state="suspended"
  else
    state="running"
  fi
  printf '{"state":"%s","pid":%s,"cdpPort":%s,"cdpUrl":"http://127.0.0.1:%s","profile":"%s","extensions":["1password:%s","lastpass:%s","hanzo:%s"]}\n' \
    "${state}" "${pid:-null}" "${PORT}" "${PORT}" "${PROFILE}" "${EXT_1PASSWORD}" "${EXT_LASTPASS}" "${EXT_HANZO}"
}

cmd_suspend() {
  local pid
  pid="$(find_chromium_pid)"
  if [[ -z "${pid}" ]]; then
    log "chromium is not running"
    exit 1
  fi
  touch "${SUSPENDED_FLAG}"
  pkill -STOP -f "chromium.*--user-data-dir=${PROFILE}" || kill -STOP "${pid}"
  log "suspended chromium (pid ${pid})"
  cmd_status
}

cmd_resume() {
  rm -f "${SUSPENDED_FLAG}" "${STOPPED_FLAG}"
  local pid
  pid="$(find_chromium_pid)"
  if [[ -n "${pid}" ]]; then
    pkill -CONT -f "chromium.*--user-data-dir=${PROFILE}" || kill -CONT "${pid}"
    log "resumed chromium (pid ${pid})"
  else
    log "cleared stop/suspend flags; supervisor or background launch starting chromium"
    if ! pgrep -f "sandbox-desktop browser" >/dev/null 2>&1; then
      nohup "$0" supervise >/dev/null 2>&1 &
      sleep 1
    fi
  fi
  cmd_status
}

cmd_stop() {
  touch "${STOPPED_FLAG}"
  rm -f "${SUSPENDED_FLAG}"
  local pid
  pid="$(find_chromium_pid)"
  if [[ -n "${pid}" ]]; then
    pkill -CONT -f "chromium.*--user-data-dir=${PROFILE}" 2>/dev/null || true
    pkill -TERM -f "chromium.*--user-data-dir=${PROFILE}" 2>/dev/null || kill -TERM "${pid}" 2>/dev/null || true
    sleep 1
  fi
  rm -f "${PID_FILE}" "${PROFILE}/SingletonLock" "${PROFILE}/SingletonSocket" "${PROFILE}/SingletonCookie"
  log "stopped chromium (profile preserved at ${PROFILE})"
  cmd_status
}

cmd_start() {
  rm -f "${STOPPED_FLAG}" "${SUSPENDED_FLAG}"
  local pid
  pid="$(find_chromium_pid)"
  if [[ -n "${pid}" ]]; then
    pkill -CONT -f "chromium.*--user-data-dir=${PROFILE}" 2>/dev/null || true
    cmd_status
    return 0
  fi
  if ! pgrep -f "sandbox-desktop browser" >/dev/null 2>&1; then
    nohup "$0" supervise >/dev/null 2>&1 &
    sleep 1
  fi
  cmd_status
}

case "${1:-supervise}" in
  status)  cmd_status; exit 0 ;;
  suspend|pause) cmd_suspend; exit 0 ;;
  resume|unpause) cmd_resume; exit 0 ;;
  stop)    cmd_stop; exit 0 ;;
  start)   cmd_start; exit 0 ;;
  cdp)     curl -fsSL "http://127.0.0.1:${PORT}/json/version"; exit 0 ;;
  supervise|"") ;;
  *)
    START="$1"
    ;;
esac

# Build --load-extension list from any unpacked extensions in /opt/hanzo/extensions or SANDBOX_BROWSER_EXTENSIONS
EXTRA_ARGS=()
EXT_DIRS=()
if [[ -d "/opt/hanzo/extensions" ]]; then
  for d in /opt/hanzo/extensions/*; do
    [[ -f "${d}/manifest.json" ]] && EXT_DIRS+=("${d}")
  done
fi
if [[ -n "${SANDBOX_BROWSER_EXTENSIONS:-}" ]]; then
  IFS=',' read -ra USER_EXTS <<< "${SANDBOX_BROWSER_EXTENSIONS}"
  for d in "${USER_EXTS[@]}"; do
    [[ -f "${d}/manifest.json" ]] && EXT_DIRS+=("${d}")
  done
fi
if [[ ${#EXT_DIRS[@]} -gt 0 ]]; then
  JOINED_EXTS="$(IFS=,; echo "${EXT_DIRS[*]}")"
  EXTRA_ARGS+=("--disable-extensions-except=${JOINED_EXTS}" "--load-extension=${JOINED_EXTS}")
fi

rm -f "${PROFILE}/SingletonLock" "${PROFILE}/SingletonSocket" "${PROFILE}/SingletonCookie"

while :; do
  if [[ -f "${STOPPED_FLAG}" ]]; then
    sleep 1
    continue
  fi
  log "chromium on ${DISPLAY:-:0} at ${WIDTH}x${HEIGHT}, devtools on 127.0.0.1:${PORT}, profile ${PROFILE}"
  chromium \
    --no-first-run \
    --no-default-browser-check \
    --disable-dev-shm-usage \
    --password-store=basic \
    --noerrdialogs \
    --hide-crash-restore-bubble \
    --enable-features=WebMCP \
    --disable-features=Translate \
    --start-maximized \
    --window-position=0,0 \
    --window-size="${WIDTH},${HEIGHT}" \
    --remote-debugging-address=127.0.0.1 \
    --remote-debugging-port="${PORT}" \
    --user-data-dir="${PROFILE}" \
    "${EXTRA_ARGS[@]}" \
    "${START}" &
  CHROMIUM_PID=$!
  echo "${CHROMIUM_PID}" > "${PID_FILE}"
  wait "${CHROMIUM_PID}" || true
  rm -f "${PID_FILE}"
  if [[ ! -f "${STOPPED_FLAG}" ]]; then
    log "chromium exited; starting it again"
    rm -f "${PROFILE}/SingletonLock" "${PROFILE}/SingletonSocket" "${PROFILE}/SingletonCookie"
    sleep 1
  fi
done
