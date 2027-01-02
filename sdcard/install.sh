#!/usr/bin/env bash
# One-time setup of the MASTER card. Run on the Raspberry Pi:
#
#   cd ~/Robot1-Lesson1-7
#   sudo ./sdcard/install.sh
#
# Safe to run again (for example after `robotlab update`).
#
# This is a trimmed copy of robot-ai-one-junior's sdcard/install.sh -- the
# teacher-upload class-code flow is kept (it's already wired into
# docker/lab/server.py), but Thonny auto-config is dropped since this repo
# doesn't assume a desktop environment is installed.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then echo "Please run with sudo:  sudo ./sdcard/install.sh"; exit 1; fi
USER_NAME="${SUDO_USER:-}"
if [ -z "$USER_NAME" ] || [ "$USER_NAME" = root ]; then echo "Run it with sudo from your normal user, not as root."; exit 1; fi
REPO="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
USER_HOME="$(getent passwd "$USER_NAME" | cut -d: -f6)"
BOOT=/boot/firmware; [ -d "$BOOT" ] || BOOT=/boot

step() { echo; echo "── $1"; }

step "1/9 Checking the operating system"
. /etc/os-release
echo "Found: $PRETTY_NAME"
if [ "${VERSION_CODENAME:-}" != "bookworm" ] && [ "${FORCE:-0}" != 1 ]; then
  echo "The Build HAT needs Raspberry Pi OS Bookworm (it does not yet support ${VERSION_CODENAME:-this version})."
  echo "Flash Bookworm with Raspberry Pi Imager, or run with FORCE=1 to try anyway."
  exit 1
fi

step "2/10 Installing system packages"
apt-get update
apt-get install -y python3-venv python3-pip python3-numpy python3-picamera2 git avahi-daemon

step "3/10 Turning on the serial port for the Build HAT"
raspi-config nonint do_serial_hw 0      # serial hardware ON
raspi-config nonint do_serial_cons 1    # login console over serial OFF
usermod -aG dialout,video,gpio "$USER_NAME" || true
CONFIG_TXT=/boot/firmware/config.txt; [ -f "$CONFIG_TXT" ] || CONFIG_TXT=/boot/config.txt
if grep -qiE "Raspberry Pi 3|Zero 2" /proc/cpuinfo 2>/dev/null || grep -qi "BCM2837" /proc/cpuinfo 2>/dev/null; then
  echo "Pi 3 / Zero 2 W detected: the onboard Bluetooth shares the Build HAT's UART."
  if ! grep -q "^dtoverlay=disable-bt" "$CONFIG_TXT" 2>/dev/null; then
    echo "dtoverlay=disable-bt" >> "$CONFIG_TXT"
    echo "Added dtoverlay=disable-bt to $CONFIG_TXT."
  fi
  systemctl disable hciuart 2>/dev/null || true
  echo "Bluetooth disabled on the shared UART -- takes effect after the reboot below."
fi

step "4/10 Python environment (.venv) with the robot libraries"
sudo -u "$USER_NAME" python3 -m venv --system-site-packages "$REPO/.venv"
sudo -u "$USER_NAME" "$REPO/.venv/bin/pip" install --upgrade pip
sudo -u "$USER_NAME" "$REPO/.venv/bin/pip" install buildhat pytest
sudo -u "$USER_NAME" "$REPO/.venv/bin/pip" install ai-edge-litert \
  || sudo -u "$USER_NAME" "$REPO/.venv/bin/pip" install tflite-runtime \
  || echo "WARNING: no TFLite runtime installed: lessons 6-7 will not work yet."

step "5/10 The robotlab command"
chmod +x "$REPO/sdcard/robotlab" "$REPO/sdcard/station-boot.sh" "$REPO/sdcard/wifi_setup.py"
ln -sf "$REPO/sdcard/robotlab" /usr/local/bin/robotlab

step "6/10 Advertising this robot for discovery (mDNS, _robotlab._tcp)"
cat > /etc/avahi/services/robotlab.service <<'EOF'
<?xml version="1.0" standalone='no'?>
<!DOCTYPE service-group SYSTEM "avahi-service.dtd">
<service-group>
  <name replace-wildcards="yes">%h Robot Lab</name>
  <service>
    <type>_robotlab._tcp</type>
    <port>8080</port>
  </service>
</service-group>
EOF
systemctl enable --now avahi-daemon
systemctl restart avahi-daemon

step "7/10 Ask-for-Wi-Fi at first boot (only runs if there's no Wi-Fi connection yet)"
cat > /etc/systemd/system/robotlab-wifi-setup.service <<EOF
[Unit]
Description=Robot lab: ask for Wi-Fi if not already connected
After=NetworkManager.service
Wants=NetworkManager.service
Before=robotlab-lab.service

[Service]
Type=oneshot
ExecStart=/usr/bin/python3 $REPO/sdcard/wifi_setup.py
RemainAfterExit=yes

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable robotlab-wifi-setup.service

step "8/10 Station activation at boot (so a CLONED card gives itself its own identity)"
cat > /etc/robotlab.conf <<EOF
ROBOTLAB_USER=$USER_NAME
ROBOTLAB_REPO=$REPO
EOF
cat > /etc/systemd/system/robotlab-station.service <<EOF
[Unit]
Description=Robot lab station setup and check
After=local-fs.target network.target
Wants=network.target

[Service]
Type=oneshot
ExecStart=$REPO/sdcard/station-boot.sh
RemainAfterExit=yes

[Install]
WantedBy=multi-user.target
EOF
chmod +x "$REPO/sdcard/lab-server-launch.sh"
if [ -f /etc/systemd/system/robotlab-status.service ]; then
  echo "Removing the old status-only service (replaced by robotlab-lab)."
  systemctl disable --now robotlab-status.service 2>/dev/null || true
  rm -f /etc/systemd/system/robotlab-status.service
fi
cat > /etc/systemd/system/robotlab-lab.service <<EOF
[Unit]
Description=Robot lab: the full web lab, always on, token-gated by this station's CLASS_CODE
After=network-online.target robotlab-station.service

[Service]
User=$USER_NAME
ExecStart=$REPO/sdcard/lab-server-launch.sh
Restart=on-failure

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable robotlab-station.service robotlab-lab.service
if [ ! -f "$BOOT/station.txt" ]; then
  cp "$REPO/sdcard/station.txt" "$BOOT/station.txt"
fi
mkdir -p "$BOOT/my_programs"
cat > "$BOOT/my_programs/README.txt" <<'EOF'
Put programs saved from the Robot Lab (on a laptop) in this folder.
When the robot starts, it copies them to the robot. Then type:
    robotlab mine          to list them
    robotlab run NAME      to run one
EOF
sudo -u "$USER_NAME" mkdir -p "$REPO/my_programs"

step "9/10 Desktop shortcut (only if a desktop environment is installed)"
if [ -d "$USER_HOME/Desktop" ] || [ -n "$(command -v startx || true)" ]; then
  sudo -u "$USER_NAME" mkdir -p "$USER_HOME/Desktop"
  sudo -u "$USER_NAME" ln -sfn "$REPO/lessons" "$USER_HOME/Desktop/Robot Lessons"
else
  echo "No desktop detected (this is normal on Lite/headless) -- skipped."
fi

step "10/10 Quick test in simulation"
sudo -u "$USER_NAME" PYTHONPATH="$REPO/lessons/sim:$REPO" "$REPO/.venv/bin/python" "$REPO/sdcard/check_station.py" --sim || true

cat <<EOF

✔ Master card ready.

Next, if this is the only Pi you have right now:
  1. Reboot, plug in the robot, and run:  robotlab check
  2. Try a lesson:  robotlab lesson 1
  3. The web lab is already running in the background (robotlab-lab.service)
     -- open http://<this Pi's hostname>.local:8080 from a laptop's browser,
     no SSH needed. If you set CLASS_CODE in station.txt, type it into the
     page's "Class code" field before running code. (Manually running
     "robotlab lab" yourself will fail with "Address already in use" while
     this service owns port 8080 -- stop it first with:
     sudo systemctl stop robotlab-lab)

Next, to deploy this to a whole class (see sdcard/SETUP.md for the full version):
  1. Shut down cleanly, then clone this card for each of the other stations
     (Raspberry Pi Imager's "Use custom" with an image of this card, or
     SD Card Copier on a Pi with a USB card reader).
  2. On each clone, open the small "bootfs" drive on any computer and set
     STATION=1, STATION=2, ... in station.txt -- one number per group.
  3. Put the card in that station's Pi. On first boot it renames itself
     robot-01 (or robot-02, ...) and restarts once by itself automatically.
EOF
