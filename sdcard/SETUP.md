# Setting up this one robot

This is a single-Pi, single-station version of robot-ai-one-junior's `sdcard/SETUP.md` (which covers a 10-station classroom). See `lessons/01_what_is_a_robot/howtostart.md` for the full step-by-step walkthrough — this page is the quick-reference version plus the troubleshooting table.

## What you need

- Raspberry Pi 3, 4, or 5, Build HAT and its own 8V power supply
- A microSD card, 16GB or bigger
- A screen, keyboard and mouse (or SSH)
- Optional: a camera (Pi Camera Module, or a CSI/USB camera) for lessons 6-7

## Setup

1. With **Raspberry Pi Imager**, flash **Raspberry Pi OS Bookworm** (32-bit or 64-bit, either works). Set a username, Wi-Fi and SSH in Imager's advanced settings.
2. Boot the Pi with the Build HAT fitted. **On a Pi 3 only:** add `dtoverlay=disable-bt` to `/boot/firmware/config.txt`, run `sudo systemctl disable hciuart`, and reboot once before continuing — the Pi 3's onboard Bluetooth otherwise conflicts with the Build HAT's serial port. Pi 4/5 don't need this.
3. In a terminal:
   ```bash
   git clone <this repo's URL>
   cd Robot1-Lesson1-7
   sudo ./sdcard/install.sh
   ```
4. Reboot. Plug in a robot (A, B = wheels, C = distance sensor, D = force sensor / gripper / colour sensor, depending on the lesson) and run:
   ```bash
   robotlab check
   ```
5. Once you've trained a hand-sign model in lesson 6, copy it into `models/gestures/`.

## The robotlab command

| Command | What it does |
|---|---|
| `robotlab lesson 4` | Run lesson 4 on the robot |
| `robotlab lesson 4 --guided` | The fill-in-the-numbers version for Grade 5 |
| `robotlab lesson 4 --sim` | Pretend robot, no hardware |
| `robotlab mine` | Programs saved or sent from the Robot Lab |
| `robotlab run NAME` | Run one of them (add `--sim` to pretend) |
| `robotlab check` | Which parts are plugged in, power, camera, model |
| `robotlab lab` | The web lab: lessons in a browser |
| `robotlab update` | Get the newest files from this repo's remote |

## Fixing problems

| Problem | Try |
|---|---|
| `Build HAT: not found` | Is the HAT pressed fully onto the pins? Is the 8V supply plugged into the HAT? On a Pi 3, is Bluetooth disabled (see step 2 above)? Run `sudo ./sdcard/install.sh` again. |
| `Power: 5.1V` | The Pi is powered by USB-C only. Plug the 8V supply into the Build HAT. |
| `Port C: nothing plugged in` | Push the LEGO plug in until it clicks. Check `config.py` matches your wiring. |
| Camera not found (`robotlab check`) | Run `rpicam-hello --list-cameras` (or `libcamera-hello --list-cameras` on older images) to confirm the Pi itself sees it, before suspecting the course code. |

## What install.sh changes

- **Packages:** `python3-venv`, `python3-picamera2`, `python3-numpy`, `git`.
- **Serial port:** turns the serial port on and the serial login console off, as the Build HAT needs.
- **Python environment:** creates `.venv` in the repo, with `buildhat`, `pytest`, and a TFLite runtime.
- **Command:** adds `/usr/local/bin/robotlab`.

This is intentionally lighter than the full course's `install.sh` — no multi-station boot services, no station numbering, no teacher-status broadcast service. Add those back (copy from `robot-ai-one-junior`'s `sdcard/`) only if this grows into a multi-robot classroom setup.
