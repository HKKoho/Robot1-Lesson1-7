#!/usr/bin/env bash
# One-time setup for a SINGLE Pi running this repo. Run on the Raspberry Pi:
#
#   cd ~/Robot1-Lesson1-7
#   sudo ./sdcard/install.sh
#
# Safe to run again.
#
# This is a trimmed copy of robot-ai-one-junior's sdcard/install.sh, with the
# multi-station classroom machinery (SD card cloning, station numbers, the
# teacher status page) removed -- this repo is for one Pi, validating the
# setup before folding fixes back into the full course.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then echo "Please run with sudo:  sudo ./sdcard/install.sh"; exit 1; fi
USER_NAME="${SUDO_USER:-}"
if [ -z "$USER_NAME" ] || [ "$USER_NAME" = root ]; then echo "Run it with sudo from your normal user, not as root."; exit 1; fi
REPO="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
USER_HOME="$(getent passwd "$USER_NAME" | cut -d: -f6)"

step() { echo; echo "── $1"; }

step "1/6 Checking the operating system"
. /etc/os-release
echo "Found: $PRETTY_NAME"
if [ "${VERSION_CODENAME:-}" != "bookworm" ] && [ "${FORCE:-0}" != 1 ]; then
  echo "The Build HAT needs Raspberry Pi OS Bookworm (it does not yet support ${VERSION_CODENAME:-this version})."
  echo "Flash Bookworm with Raspberry Pi Imager, or run with FORCE=1 to try anyway."
  exit 1
fi

step "2/6 Installing system packages"
apt-get update
apt-get install -y python3-venv python3-pip python3-numpy python3-picamera2 git

step "3/6 Turning on the serial port for the Build HAT"
raspi-config nonint do_serial_hw 0      # serial hardware ON
raspi-config nonint do_serial_cons 1    # login console over serial OFF
usermod -aG dialout,video,gpio "$USER_NAME" || true
if grep -qi "Raspberry Pi 3" /proc/cpuinfo 2>/dev/null || grep -qi "BCM2837" /proc/cpuinfo 2>/dev/null; then
  echo "Pi 3 detected: the onboard Bluetooth shares the Build HAT's UART."
  echo "If you haven't already, add 'dtoverlay=disable-bt' to /boot/firmware/config.txt,"
  echo "run 'sudo systemctl disable hciuart', and reboot -- see howtostart.md."
fi

step "4/6 Python environment (.venv) with the robot libraries"
sudo -u "$USER_NAME" python3 -m venv --system-site-packages "$REPO/.venv"
sudo -u "$USER_NAME" "$REPO/.venv/bin/pip" install --upgrade pip
sudo -u "$USER_NAME" "$REPO/.venv/bin/pip" install buildhat pytest
sudo -u "$USER_NAME" "$REPO/.venv/bin/pip" install ai-edge-litert \
  || sudo -u "$USER_NAME" "$REPO/.venv/bin/pip" install tflite-runtime \
  || echo "WARNING: no TFLite runtime installed: lessons 6-7 will not work yet."

step "5/6 The robotlab command"
chmod +x "$REPO/sdcard/robotlab"
ln -sf "$REPO/sdcard/robotlab" /usr/local/bin/robotlab

step "6/6 Quick test in simulation"
sudo -u "$USER_NAME" PYTHONPATH="$REPO/lessons/sim:$REPO" "$REPO/.venv/bin/python" "$REPO/sdcard/check_station.py" --sim || true

cat <<EOF

✔ Ready.

Next:
  1. Reboot, plug in the robot, and run:  robotlab check
  2. Try a lesson:  robotlab lesson 1
EOF
