# Robot1-Lesson1-7

A lessons-1–7 slice of [`robot-ai-one-junior`](https://github.com/HKKoho/robot-ai-one-junior) — LEGO Technic motors/sensors on a Raspberry Pi + Build HAT, taught through short Python programs students read, predict, run and change.

## Why this is a separate repo

This exists to validate the whole setup — OS image, Build HAT wiring, a Raspberry Pi 3 specifically, and a wired LEGO-compatible camera — on real hardware first, in a small enough scope to debug quickly. Once lessons 1–7 run cleanly here, the plan is to carry any fixes (wiring notes, setup-script corrections, sensor additions like lesson 4's force-sensor backup) back into the full course.

## Start here

**[`lessons/01_what_is_a_robot/howtostart.md`](lessons/01_what_is_a_robot/howtostart.md)** — step-by-step, assumes no prior Raspberry Pi or terminal experience. Covers both:
- **Part A** — the Robot Lab web app, runs entirely on a laptop with a pretend robot, no hardware needed.
- **Part B** — the real Raspberry Pi + Build HAT setup, including the one extra step a Pi 3 needs that a Pi 4/5 doesn't (onboard Bluetooth conflicts with the Build HAT's serial port).

See **[`lessons/README.md`](lessons/README.md)** for the full lesson table, wiring, and how to run things once set up. **[`sdcard/SETUP.md`](sdcard/SETUP.md)** is the quick-reference version plus a troubleshooting table.

## Two complementary UIs

- **`docker/lab/`** (`robotlab lab`, or `python3 docker/lab/server.py` → `localhost:8080`) — the working code editor: pick a lesson, edit the real Python, run it on the pretend robot, save/send it to the actual Pi.
- **`cartoon-lab/`** (`cd cartoon-lab && npm run dev` → a browser tab, default `localhost:3000`) — a cartoon-guided conceptual walkthrough of lessons 1–5, originally built separately in Google AI Studio ([`RoboticLego/RobotLab_Lesson1-5`](https://github.com/RoboticLego/RobotLab_Lesson1-5)): story panels, a build-step/wiring guide, a "predict what happens" quiz per lesson, and a voice-command lab using the browser's own speech recognition. It's self-contained (static lesson data + `localStorage` for progress) — it doesn't talk to `docker/lab/`'s backend or run real Python, and needs no API key despite listing `@google/genai` as a dependency (nothing in the code actually calls it).

Use the first to actually write and run code; use the second to explain the *ideas* before students touch a keyboard.

## What's in this repo vs. the full course

| Included | Not included (see the full course for these) |
|---|---|
| Lessons 1–7 and their shared code (`lessons/common`, `lessons/sim`) | Lessons 8–16 (reinforcement learning, ROS 2, the full AI orchestrator) |
| The Robot Lab web app (`docker/lab/`) | The multi-station classroom setup (SD card cloning, station numbering, teacher status page) |
| `config.py`, trimmed to what lessons 1–7 actually read | `config.py`'s voice/C30D/AI-planner settings |
| Just enough of `rai1j` (`inputs/gesture.py`, `inputs/commands.py`) for lesson 6–7's camera + model code | The rest of `rai1j` (validator, safety, orchestrator — lesson 15's subject) |
| `cartoon-lab/` — not from the full course at all; added here directly | — |

## Status

- ⬜ Pi 3 + Build HAT + wired LEGO-compatible camera — setup in progress
- ⬜ Lessons 1–7 run-through on real hardware
