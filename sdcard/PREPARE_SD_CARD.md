# Preparing an SD card — the short version for a teacher

This is just the "build the operating system" part, pulled out on its own. If you want the fully-explained, assumes-nothing version (with screenshots-in-words for every click), use `lessons/01_what_is_a_robot/howtostart.md` instead — this page is for once you've done it that way at least once and just want the steps.

## To make ONE working robot

1. Download and open **Raspberry Pi Imager** (free, from raspberrypi.com/software) on your own Mac or Windows computer.
2. Insert a microSD card (16GB or bigger).
3. In Imager: **Choose Device** → your Raspberry Pi model (3, 4, or 5) → **Choose OS** → **Raspberry Pi OS** → **Bookworm** (32-bit or 64-bit, either is fine).
4. Click the **⚙️ gear icon** before writing — set a username/password, your Wi-Fi name/password, and turn on SSH. This saves you from needing a monitor/keyboard on the Pi itself later.
5. Write it, then put the card in the Pi and power it on.
6. Once it's booted (give it a minute or two the first time), connect to it — either plug in a monitor/keyboard, or from your computer's terminal: `ssh <the username you set>@<the Pi's address>`.
7. **If this is a Raspberry Pi 3 specifically**, one extra one-time step before continuing — its Bluetooth radio otherwise conflicts with the Build HAT:
   ```bash
   echo "dtoverlay=disable-bt" | sudo tee -a /boot/firmware/config.txt
   sudo systemctl disable hciuart
   sudo reboot
   ```
   (Skip this step entirely on a Pi 4 or 5.)
8. Once it's back up, run:
   ```bash
   git clone <this repo's URL>
   cd Robot1-Lesson1-7
   sudo ./sdcard/install.sh
   ```
   This one script installs everything else — the Build HAT library, the serial port setting, the `robotlab` command.
9. Reboot once more, plug in the Build HAT with its motors/sensors, and check it worked:
   ```bash
   robotlab check
   ```

That's it — that one card is now a complete, working robot.

## If you need more than one (a whole class)

Don't repeat all of the above for every single Pi. Instead:
1. Do all of the above **once**, fully, on one card — this becomes your **master card**.
2. **Copy** that card to as many blank cards as you need, using Raspberry Pi Imager's own "Use custom" option pointed at an image of the master card (or the Pi's own **SD Card Copier** tool with a USB card reader).
3. On each copy, open its small **bootfs** drive on any computer and edit one line in `station.txt` to give it a different number (`STATION=1`, `STATION=2`, ...).
4. Put each copy in its own Pi. The first time it boots, it automatically renames itself and restarts once by itself — no further typing needed.

See **`sdcard/SETUP.md`** for the full version of this (including the Wi-Fi upload class-code, and a troubleshooting table).
