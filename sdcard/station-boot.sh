#!/usr/bin/env bash
# Runs at every boot (systemd: robotlab-station.service). Installed by install.sh.
#
# 1. Reads STATION from station.txt on the boot partition.
# 2. First boot as a new station (a freshly cloned card): gives the card its own
#    identity (machine-id, SSH keys, hostname robot-NN), then reboots once.
#    Cloned cards would otherwise share one identity and fight over the network.
# 3. Every boot: runs the station check and saves the result for students.
set -u

CONF=/etc/robotlab.conf
[ -f "$CONF" ] && . "$CONF"
STATE=/var/lib/robotlab
mkdir -p "$STATE"
BOOT=/boot/firmware
[ -d "$BOOT" ] || BOOT=/boot

read_key() {  # read_key NAME DEFAULT
  local v
  v="$(grep -iE "^[[:space:]]*$1[[:space:]]*=" "$BOOT/station.txt" 2>/dev/null | head -1 | cut -d= -f2- | tr -d '[:space:]\r')"
  echo "${v:-$2}"
}

STATION="$(read_key STATION 0 | tr -dc '0-9')"
PREFIX="$(read_key PREFIX robot | tr -dc 'a-zA-Z0-9-')"
STATION="${STATION:-0}"
STATION=$((10#$STATION))

if [ "$STATION" -ge 1 ] && [ "$STATION" -le 99 ]; then
  NAME="$(printf '%s-%02d' "${PREFIX:-robot}" "$STATION")"
  if [ "$(cat "$STATE/activated" 2>/dev/null)" != "$NAME" ]; then
    echo "robotlab: activating this card as $NAME"
    rm -f /etc/machine-id /var/lib/dbus/machine-id
    systemd-machine-id-setup >/dev/null
    [ -d /var/lib/dbus ] && ln -sf /etc/machine-id /var/lib/dbus/machine-id
    rm -f /etc/ssh/ssh_host_*
    ssh-keygen -A >/dev/null 2>&1 || true
    echo "$NAME" > /etc/hostname
    if grep -q '^127\.0\.1\.1' /etc/hosts; then
      sed -i "s/^127\.0\.1\.1.*/127.0.1.1\t$NAME/" /etc/hosts
    else
      printf '127.0.1.1\t%s\n' "$NAME" >> /etc/hosts
    fi
    echo "$NAME" > "$STATE/activated"
    sync
    systemctl reboot
    exit 0
  fi
else
  NAME="$(hostname) (master card: STATION=0)"
fi

# ---- every boot: pick up programs saved on the SD card from a laptop ------
REPO="${ROBOTLAB_REPO:-}"
PICKED=0
if [ -n "$REPO" ] && [ -d "$BOOT/my_programs" ]; then
  mkdir -p "$REPO/my_programs"
  for f in "$BOOT"/my_programs/*.py; do
    [ -f "$f" ] || continue
    name="$(basename "$f" | tr -c 'A-Za-z0-9_.\n-' '_')"
    tr -d '\r' < "$f" > "$REPO/my_programs/$name"      # Windows line endings off
    PICKED=$((PICKED + 1))
  done
  [ -n "${ROBOTLAB_USER:-}" ] && chown -R "$ROBOTLAB_USER": "$REPO/my_programs"
fi

# ---- every boot: check the station --------------------------------------
PY="$REPO/.venv/bin/python"
[ -x "$PY" ] || PY=python3
{
  echo "========================================"
  echo " Robot station: $NAME"
  echo " Checked: $(date '+%a %d %b %Y %H:%M')"
  echo "========================================"
  if [ -n "$REPO" ] && [ -f "$REPO/sdcard/check_station.py" ]; then
    PYTHONPATH="$REPO" timeout 90 "$PY" "$REPO/sdcard/check_station.py" 2>&1 || true
  else
    echo "Course files not found. Run sdcard/install.sh again."
  fi
  echo
  [ "$PICKED" -gt 0 ] && echo "Picked up $PICKED program(s) from the SD card. List them:  robotlab mine"
  echo "Start a lesson:  robotlab lesson 1      Your programs:  robotlab mine"
} > "$STATE/status.txt"

if [ -n "${ROBOTLAB_USER:-}" ]; then
  DESK="$(getent passwd "$ROBOTLAB_USER" | cut -d: -f6)/Desktop"
  if [ -d "$DESK" ]; then
    cp "$STATE/status.txt" "$DESK/STATION-STATUS.txt"
    chown "$ROBOTLAB_USER": "$DESK/STATION-STATUS.txt"
  fi
fi
exit 0
