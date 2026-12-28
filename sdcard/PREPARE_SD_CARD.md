# Preparing an SD card — the short version for a teacher

This is just the "build the operating system" part, pulled out on its own. If you want the fully-explained, assumes-nothing version (with screenshots-in-words for every click), use `lessons/01_what_is_a_robot/howtostart.md` instead — this page is for once you've done it that way at least once and just want the steps.

## To make ONE working robot

1. Download and open **Raspberry Pi Imager** (free, from raspberrypi.com/software) on your own Mac or Windows computer.
2. Insert a microSD card (16GB or bigger).
3. In Imager: **Choose Device** → your Raspberry Pi model (3, 4, or 5) → **Choose OS** → **Raspberry Pi OS** → **Bookworm** (32-bit or 64-bit, either is fine).
4. Click the **⚙️ gear icon** before writing — set a username/password, and turn on SSH. **Wi-Fi is optional here** — set it now if you already know the classroom network's name/password (saves a step); if you don't know it yet, leave it blank and skip to the note after step 9 below, which covers connecting it without ever touching Imager's Wi-Fi field. Either way, turning on SSH here still saves you from needing a monitor/keyboard later — unless you leave Wi-Fi blank too, in which case you'll need a monitor/keyboard for just this first card, to reach the one-time "ask for Wi-Fi" page described below.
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

## "Ask for Wi-Fi" — connecting it without ever opening Imager's Wi-Fi field

After step 8 (`install.sh`), this card can get onto a Wi-Fi network **by asking for it itself**, with no typing needed in Raspberry Pi Imager at all — useful if you don't know the network details yet, or if this same card will end up on a different Wi-Fi network than the one you're setting it up on (e.g. a different classroom later).

1. Boot the Pi with no Wi-Fi configured. Within a minute, it creates its **own** temporary Wi-Fi network named **`RobotLab-Setup-<its hostname>`** (password `robotlab1`).
2. On a phone or laptop, connect to that network.
3. Open a browser and go to **`http://10.42.0.1/`** (it won't pop up automatically — you do need to type that address yourself).
4. A small page asks for the real Wi-Fi name and password. Submit it.
5. If it connects, the page says so and the temporary `RobotLab-Setup-...` network disappears within a few seconds — the Pi is now on the real Wi-Fi, same as if you'd typed it into Imager.
6. If it fails (wrong password, out of range), the same page stays up so you can try again. If nobody finishes within 15 minutes, it gives up until the next reboot — it won't get stuck trying forever.

This runs automatically every time the Pi boots without a working Wi-Fi connection — including on cards cloned from this one (see below), so a batch of cards can each be pointed at whatever network they end up near, without pre-configuring any of them.

## If you need more than one (a whole class)

Don't repeat all of the above for every single Pi. Instead:
1. Do all of the above **once**, fully, on one card — this becomes your **master card**.
2. **Copy** that card to as many blank cards as you need, using Raspberry Pi Imager's own "Use custom" option pointed at an image of the master card (or the Pi's own **SD Card Copier** tool with a USB card reader).
3. On each copy, open its small **bootfs** drive on any computer and edit one line in `station.txt` to give it a different number (`STATION=1`, `STATION=2`, ...). You do **not** need to set Wi-Fi per card — "ask for Wi-Fi" above handles that individually on each one's first boot.
4. Put each copy in its own Pi. The first time it boots, it automatically renames itself and restarts once by itself — no further typing needed (beyond the Wi-Fi page above, if it needs one).

See **`sdcard/SETUP.md`** for the full version of this (including the Wi-Fi upload class-code, and a troubleshooting table).
