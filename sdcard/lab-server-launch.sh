#!/usr/bin/env bash
# Launches the full Robot Lab server at boot (robotlab-lab.service), gated
# by this station's CLASS_CODE (the same code already used for Wi-Fi
# uploads, read from station.txt) as the API's LAB_TOKEN -- so a teacher's
# app on a laptop can find this robot and drive it directly over the
# network, without SSHing in first. Empty CLASS_CODE = no token required.
set -u

CONF=/etc/robotlab.conf
[ -f "$CONF" ] && . "$CONF"
REPO="${ROBOTLAB_REPO:?ROBOTLAB_REPO not set in /etc/robotlab.conf}"
BOOT=/boot/firmware; [ -d "$BOOT" ] || BOOT=/boot

CLASS_CODE="$(grep -iE '^[[:space:]]*CLASS_CODE[[:space:]]*=' "$BOOT/station.txt" 2>/dev/null \
  | head -1 | cut -d= -f2- | tr -d '[:space:]\r')"

PY="$REPO/.venv/bin/python"
[ -x "$PY" ] || PY=python3

export PYTHONPATH="$REPO/lessons/sim:$REPO"
export LAB_TOKEN="$CLASS_CODE"
exec "$PY" "$REPO/docker/lab/server.py"
