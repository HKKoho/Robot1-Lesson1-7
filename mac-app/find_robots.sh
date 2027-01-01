#!/usr/bin/env bash
# Finds every robot advertising _robotlab._tcp on the local network (Wi-Fi,
# or a direct Ethernet/USB-C cable to one Pi) and prints one line per robot:
#   <friendly name>|http://<hostname>.local:<port>
#
# Used by "Find Robots.app" (see Find Robots.applescript) -- kept as a
# separate, readable script rather than inline AppleScript shell-outs.
set -uo pipefail

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# 1. Browse for 3 seconds, collect every instance name advertised.
dns-sd -B _robotlab._tcp local. > "$TMP/browse.txt" 2>&1 &
BPID=$!
sleep 3
kill "$BPID" 2>/dev/null
wait "$BPID" 2>/dev/null

awk '$2 == "Add" { for (i = 7; i <= NF; i++) printf "%s%s", $i, (i < NF ? " " : "\n") }' \
  "$TMP/browse.txt" | sort -u > "$TMP/names.txt"

[ -s "$TMP/names.txt" ] || exit 0   # nothing found -- print nothing, that's a valid result

# 2. Resolve each name to a hostname:port.
while IFS= read -r name; do
  [ -z "$name" ] && continue
  dns-sd -L "$name" _robotlab._tcp local. > "$TMP/resolve.txt" 2>&1 &
  LPID=$!
  sleep 2
  kill "$LPID" 2>/dev/null
  wait "$LPID" 2>/dev/null

  # Line looks like: "...can be reached at robot1.local.:8080 (...)"
  hostport="$(grep -o 'reached at [^ ]*' "$TMP/resolve.txt" | head -1 | sed 's/reached at //; s/\.$//')"
  [ -z "$hostport" ] && continue
  host="${hostport%:*}"
  host="${host%.}"
  port="${hostport##*:}"
  printf '%s|http://%s:%s\n' "$name" "$host" "$port"
done < "$TMP/names.txt"
