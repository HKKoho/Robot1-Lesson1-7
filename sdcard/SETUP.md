# Setting up a class's worth of robots (e.g. 10 groups)

One **master card** is set up once, then cloned. Each copy activates itself as its own station the first time it boots — this is a trimmed copy of robot-ai-one-junior's own `sdcard/SETUP.md`, scoped to this repo's lessons 1–7. See `lessons/01_what_is_a_robot/howtostart.md` for the fully-spelled-out single-Pi walkthrough if you only have one Pi right now — this page is the quick-reference version for scaling that up to a class, plus a troubleshooting table.

```
Master card  ──clone──►  10 cards  ──edit station.txt──►  insert & boot  ──►  robot-01 … robot-10, checked and ready
```

## What you need

- Raspberry Pi 3, 4, or 5 (Build HAT works with all three), Build HAT and its own 8V power supply — one set per group
- A microSD card, 16GB or bigger, per station, plus one for the master
- A screen, keyboard and mouse for setting up the master (or SSH)
- Optional: a camera (Pi Camera Module, or a CSI/USB camera) for lessons 6–7

See the top-level `README.md`'s budget section for actual prices and sourcing notes (including the LEGO Education SPIKE Prime retirement situation, which affects the motors/sensors side of this).

## 1. Make the master card (about an hour, once)

1. With **Raspberry Pi Imager**, flash **Raspberry Pi OS Bookworm** (32-bit or 64-bit, either works — on a Pi 3, Imager may only offer 32-bit by default, that's fine). Set a username, Wi-Fi and SSH in Imager's advanced settings.
2. Boot the Pi with the Build HAT fitted. **On a Pi 3 only:** add `dtoverlay=disable-bt` to `/boot/firmware/config.txt`, run `sudo systemctl disable hciuart`, and reboot once before continuing — the Pi 3's onboard Bluetooth otherwise conflicts with the Build HAT's serial port. Pi 4/5 don't need this.
3. In a terminal:
   ```bash
   git clone <this repo's URL>
   cd Robot1-Lesson1-7
   sudo ./sdcard/install.sh
   ```
   This installs everything, turns on the serial port, adds the `robotlab` command, and sets up the boot activation that every clone will use to give itself a unique identity.
4. Reboot. Plug in a robot (A, B = wheels, C = distance sensor, D = force sensor / gripper / colour sensor, depending on the lesson) and run:
   ```bash
   robotlab check
   ```
5. Once you've trained a hand-sign model in lesson 6, copy it into `models/gestures/` on the master **before** cloning, so every station gets it.

## 2. Clone it (once per group)

Shut the master down cleanly (`sudo shutdown now`, then unplug power once the LEDs settle). Then copy it to each card with **SD Card Copier** (on the Pi, with a USB card reader) or with Raspberry Pi Imager / balenaEtcher on a laptop, from an image of the master.

## 3. Number each card

Put each copy into any Windows or Mac laptop. Open the small **bootfs** drive, open `station.txt`, and set:

```
STATION=4
```

Write the same number on the card, the Pi, and the LEGO box for that group. To let students send saved programs over Wi-Fi from the Robot Lab web app, also set a class code (any word you choose):

```
CLASS_CODE=maple
```

Leave it empty to turn Wi-Fi uploads off.

## Getting students' programs onto a robot

Students write and test their programs in the **Robot Lab on a laptop** (`docker/lab/`), then use one of two routes:

- **SD card:** press **💾 Save for SD card**, put the card in the laptop, and copy the file into **bootfs → my_programs**. The robot picks it up when it starts.
- **Wi-Fi:** press **📡 Send over Wi-Fi** (if the "💾 Save or send to robot" button is open), type the robot (`robot-04.local`, or its IP address) and the class code.

On the robot: `robotlab mine` lists the programs, and `robotlab run NAME` runs one. A robot **never runs a program it receives automatically** — a person always starts it.

## 4. Insert and boot

On its first boot the card:
- gives itself its own identity (new machine ID and SSH keys, because cloned cards would otherwise clash on the network);
- renames itself `robot-04` (or whatever `STATION` you set);
- **restarts once by itself.**

From then on, every boot runs the station check. See the result with `robotlab station`, or from the **Teacher view** (`docker/lab/`'s `/teacher` page) once a few stations are on the same network — the web lab service `install.sh` already turned on answers that view automatically, no extra setup per station.

## The robotlab command

| Command | What it does |
|---|---|
| `robotlab lesson 4` | Run lesson 4 on the robot |
| `robotlab lesson 4 --guided` | The fill-in-the-numbers version for Grade 5 |
| `robotlab lesson 4 --sim` | Pretend robot, no hardware |
| `robotlab mine` | Programs saved or sent from the Robot Lab |
| `robotlab run NAME` | Run one of them (add `--sim` to pretend) |
| `robotlab check` | Which parts are plugged in, power, camera, model |
| `robotlab station` | This station's number and last boot check |
| `robotlab lab` | The web lab: lessons in a browser (already running in the background as `robotlab-lab.service` — only needed manually for local testing; stop the service first with `sudo systemctl stop robotlab-lab` to free port 8080) |
| `robotlab update` | Get the newest files from this repo's remote |

## Fixing problems

| Problem | Try |
|---|---|
| `Build HAT: not found` | Is the HAT pressed fully onto the pins? Is the 8V supply plugged into the HAT? On a Pi 3, is Bluetooth disabled (see step 2 above)? Run `sudo ./sdcard/install.sh` again. |
| `Power: 5.1V` | The Pi is powered by USB-C only. Plug the 8V supply into the Build HAT. |
| `Port C: nothing plugged in` | Push the LEGO plug in until it clicks. Check `config.py` matches your wiring. |
| Camera not found (`robotlab check`) | Run `rpicam-hello --list-cameras` (or `libcamera-hello --list-cameras` on older images) to confirm the Pi itself sees it, before suspecting the course code. |
| Card didn't rename itself | Check `station.txt` says `STATION=` with a number, then reboot. |
| Two robots have the same name | Two cards have the same `STATION` number. |
| Make a card the master again | Set `STATION=0`. |
| "Could not reach robot-04" when sending | Same Wi-Fi as the laptop? Some school networks block `.local` names: use the robot's IP address (on the robot: `hostname -I`). |
| "Wrong class code" | Check `CLASS_CODE` in that card's `station.txt`. |
| A card keeps showing a `RobotLab-Setup-...` Wi-Fi network | It has no working Wi-Fi yet. Connect to that network from a phone/laptop and open `http://10.42.0.1/` to give it the real Wi-Fi name/password — see "Ask for Wi-Fi" in `sdcard/PREPARE_SD_CARD.md`. |

## What install.sh changes

So nothing is hidden:
- **Packages:** `python3-venv`, `python3-pip`, `python3-numpy`, `python3-picamera2`, `git`.
- **Serial port:** turns the serial port on and the serial login console off, as the Build HAT needs.
- **Ask-for-Wi-Fi:** installs `robotlab-wifi-setup.service`, which hosts a temporary Wi-Fi hotspot + a one-page form at every boot, but only while there's no working Wi-Fi connection yet (see `sdcard/PREPARE_SD_CARD.md`).
- **Python environment:** creates `.venv` in the repo, with `buildhat`, `pytest`, and a TFLite runtime.
- **Commands and service:** adds `/usr/local/bin/robotlab`, `/etc/robotlab.conf`, and the `robotlab-station` service (gives a cloned card its own identity, then runs the check, every boot) and the `robotlab-lab` service — the full web lab, running persistently on port 8080 from boot, token-gated by this station's `CLASS_CODE` (empty = no token required). A laptop on the same network can open `http://<hostname>.local:8080` directly; no SSH or manual `robotlab lab` needed. The `/api/status` endpoint it also exposes is what the teacher view polls across every station.
- **Discovery (mDNS):** also registers `_robotlab._tcp` on port 8080 via Avahi, so a laptop can find every robot on the network (`dns-sd -B _robotlab._tcp local.`) without already knowing its hostname.
- **Boot partition:** copies `station.txt` there if it isn't there yet, and creates `my_programs/` for uploaded programs.
- **Desktop shortcut:** only if a desktop environment is actually installed (skipped automatically on a Lite/headless image).
