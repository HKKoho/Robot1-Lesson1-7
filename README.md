# Robot1-Lesson1-7

A lessons-1–7 slice of [`robot-ai-one-junior`](https://github.com/HKKoho/robot-ai-one-junior) — LEGO Technic motors/sensors on a Raspberry Pi + Build HAT, taught through short Python programs students read, predict, run and change.

## Why this is a separate repo

This exists to validate the whole setup — OS image, Build HAT wiring, a Raspberry Pi 3 specifically, and a wired LEGO-compatible camera — on real hardware first, in a small enough scope to debug quickly. Once lessons 1–7 run cleanly here, the plan is to carry any fixes (wiring notes, setup-script corrections, sensor additions like lesson 4's force-sensor backup) back into the full course.

## Start here

**[`lessons/01_what_is_a_robot/howtostart.md`](lessons/01_what_is_a_robot/howtostart.md)** — step-by-step, assumes no prior Raspberry Pi or terminal experience. Covers both:
- **Part A** — the Robot Lab web app, runs entirely on a laptop with a pretend robot, no hardware needed.
- **Part B** — the real Raspberry Pi + Build HAT setup, including the one extra step a Pi 3 needs that a Pi 4/5 doesn't (onboard Bluetooth conflicts with the Build HAT's serial port).

See **[`lessons/README.md`](lessons/README.md)** for the full lesson table, wiring, and how to run things once set up. **[`sdcard/PREPARE_SD_CARD.md`](sdcard/PREPARE_SD_CARD.md)** is the short version of "build the OS and set up one robot" once you've done it the fully-explained way at least once. **[`sdcard/SETUP.md`](sdcard/SETUP.md)** is the quick-reference version for a whole class (cloning one master card to every group's Pi) plus a troubleshooting table.

## Connect Your Mac to the Pi 3

A Mac never runs the lessons itself — it only talks to the Pi over Wi-Fi, since the Pi is the one machine with a physical connection to the Build HAT.

1. **Flash the SD card.** Use **Raspberry Pi Imager** on the Mac: board = Raspberry Pi 3, OS = **Raspberry Pi OS Bookworm** (not Trixie — the Build HAT doesn't support it yet). In the gear-icon advanced settings, set a username/password, your Wi-Fi SSID/password, a hostname (e.g. `robot1`), and **enable SSH**. Write it, then boot the Pi and give it about a minute to join your Wi-Fi.

2. **SSH in from the Mac** — no IP-hunting needed, since Macs resolve `.local` hostnames (Bonjour) natively:
   ```bash
   ssh youruser@robot1.local
   ```
   If that doesn't resolve, check your router's client list for `robot1`, or run `ping robot1.local`. Don't know/remember the hostname you set? `install.sh` (next step) makes the Pi advertise itself over mDNS as `_robotlab._tcp` — once it's set up, find it from the Mac with:
   ```bash
   dns-sd -B _robotlab._tcp local.     # lists every robot on the network, e.g. "robot1 Robot Lab"
   ```

3. **Get the repo onto the Pi and install**, still over that SSH session:
   ```bash
   git clone https://github.com/HKKoho/Robot1-Lesson1-7.git
   cd Robot1-Lesson1-7
   sudo ./sdcard/install.sh        # apt packages, serial port, .venv, robotlab CLI
   ```
   Reboot, then run `robotlab check` — confirms the Build HAT's 8V supply is seen and which ports have something plugged in. **Pi 3 only:** the onboard Bluetooth shares the UART the Build HAT needs; `install.sh` sets `dtoverlay=disable-bt` for you, but `robotlab check` is how you'd notice if that step didn't take.

4. **Open the Robot Lab from the Mac's browser — no SSH needed for this part.** `install.sh` sets up the web lab as an always-on background service (`robotlab-lab`), so it's already running after the reboot in step 3. On the Mac, open `http://robot1.local:8080` — same `.local` hostname trick. The Pi does the running; the Mac is just a remote screen for it. Once real hardware is detected, you'll see a **"🔌 Run on the real Pi"** button alongside "Run on the pretend robot," which moves the real motors/sensors and streams their live telemetry back to that browser tab. If you set `CLASS_CODE` in `station.txt`, type it into the page's "Class code" field before running code — both buttons need it once a class code is set.

## Two complementary UIs

- **`docker/lab/`** (`robotlab lab`, or `python3 docker/lab/server.py` → `localhost:8080`) — the working code editor: pick a lesson, edit the real Python, run it on the pretend robot, save/send it to the actual Pi.
- **`cartoon-lab/`** (`cd cartoon-lab && npm run dev` → a browser tab, default `localhost:3000`; or built and served by `docker/lab/server.py` at `/cartoon/`, see below) — a cartoon-guided conceptual walkthrough of lessons 1–7, originally built separately in Google AI Studio for lessons 1–5 ([`RoboticLego/RobotLab_Lesson1-5`](https://github.com/RoboticLego/RobotLab_Lesson1-5)) and since extended here to cover lesson 6's hand-sign AI training and lesson 7's AI driver: story panels, a build-step/wiring guide, a "predict what happens" quiz per lesson, live simulators, and a voice-command lab using the browser's own speech recognition. It's self-contained (static lesson data + `localStorage` for progress) — it doesn't talk to `docker/lab/`'s backend or run real Python, and needs no API key despite listing `@google/genai` as a dependency (nothing in the code actually calls it).

## One server, both UIs

`docker/lab/server.py` now also serves `cartoon-lab`'s static build at `/cartoon/`, so a single `python3 docker/lab/server.py` gives you both UIs on one port (`localhost:8080` for the code editor, `localhost:8080/cartoon/` for the cartoon guide), with a link in each header to jump to the other. Build the cartoon UI once before starting the server:

```bash
cd cartoon-lab && npm install && npm run build && cd ..
python3 docker/lab/server.py
```

(`npm run dev` inside `cartoon-lab/` still works on its own, at `localhost:3000`, for local iteration on the cartoon UI itself.)

Use the first to actually write and run code; use the second to explain the *ideas* before students touch a keyboard.

## What's in this repo vs. the full course

| Included | Not included (see the full course for these) |
|---|---|
| Lessons 1–7 and their shared code (`lessons/common`, `lessons/sim`) | Lessons 8–16 (reinforcement learning, ROS 2, the full AI orchestrator) |
| The Robot Lab web app (`docker/lab/`) | The multi-station classroom setup (SD card cloning, station numbering, teacher status page) |
| `config.py`, trimmed to what lessons 1–7 actually read | `config.py`'s voice/C30D/AI-planner settings |
| Just enough of `rai1j` (`inputs/gesture.py`, `inputs/commands.py`) for lesson 6–7's camera + model code | The rest of `rai1j` (validator, safety, orchestrator — lesson 15's subject) |
| `cartoon-lab/` — not from the full course at all; added here directly | — |

## Budget: running this for a class of 30 (10 groups of 3)

Prices below are in Singapore dollars (S$/SGD), checked December 2026. One **group kit** = 1× Raspberry Pi 3, 1× Build HAT, 2× LEGO motors, 1× Distance Sensor, 1× Color Sensor — enough for a group to build a fan (lessons 1–2), a two-motor driving base (lesson 3+), and their own colour-picking robot idea, same as the hardware already validated elsewhere in this repo.

### What each part actually is (plain English, no jargon)

| Part | What it looks like | What it does | In this budget? |
|---|---|---|---|
| **Raspberry Pi 3** | A bare circuit board about the size of a credit card (85×56mm), with USB/HDMI/network ports along the edges — no case, no screen by itself. | The "brain": runs Linux, runs the Python lessons, talks to everything else below over its own pins. | ✅ one per group |
| **Build HAT** | A smaller board, about the same footprint as the Pi, that plugs directly on top of it (stacks via its 40 header pins) — this is called a "HAT" (Hardware Attached on Top), not a physical hat. | A translator: converts the LEGO motors'/sensors' own electrical signals into something the Pi can read/control over one cable. | ✅ one per group |
| **Build HAT power supply** | A plain wall power brick with a barrel-tip cable, like a laptop charger. | Powers the Build HAT (which in turn powers both the LEGO motors *and* the Pi itself — no second power brick needed). | ✅ one per group |
| **microSD card** | A tiny memory card, like the kind in a camera — smaller than a fingernail. | Where the Pi's whole operating system and this course's files live; slots into the Pi. | ✅ one per group |
| **Medium Motor** | A small grey LEGO Technic brick-shaped block (~1.5cm cube-ish) with a rotating axle sticking out one end and a cable out the other. | Spins a wheel, a fan blade, or anything built onto its axle. Lessons use 2 per group (one per wheel). | ✅ two per group |
| **Distance Sensor** | A small black LEGO block with two round "eyes" on its front, each with a light-up ring. | Measures how far away the nearest thing in front of it is, in millimetres — used so the robot can "see" a wall coming. | ✅ one per group |
| **Color Sensor** | A similar small LEGO block, but with one round lens instead of two "eyes." | Reads the colour of whatever's directly under it — used to train the robot to recognise red/green/blue/yellow bricks. | ✅ one per group |
| **Raspberry Pi Pico** | *(not part of this course's kit — only mentioned here because it came up earlier)* A tiny board, much smaller than the Pi 3, about the size of a stick of gum. | A different, much simpler kind of chip (a "microcontroller," not a full computer) — useful for things like a self-balancing robot's fast control loop, not for running lessons 1–7. | ❌ not needed for this budget |

For an actual photo of every LEGO part (motors, sensors, and all the building bricks), see LEGO Education's own **"SPIKE Prime Set — Element Overview"** poster — the same one already reviewed for this course (`docs/SPIKE Core Set.pdf` in the `robot-ai-one-junior` repo).

**Running this in Singapore:** prices below are in **S$ (SGD)**, using real Singapore retail prices where confirmed (not just a currency conversion), checked December 2026 at ≈US$1 = S$1.30. Singapore's **9% GST** applies on top of these local prices unless stated as GST-inclusive — check each listing.

### The compute side (per group) — stable, confirmed Singapore prices

| Item | Price (SGD) | Source |
|---|---|---|
| Raspberry Pi 3 Model B+ (1GB) | S$60.50 | [Cytron Technologies Singapore](https://sg.cytron.io/p-raspberry-pi-3-model-b-plus) |
| Raspberry Pi Build HAT | S$37.12 (sale; S$41.07 list) | [Cytron Technologies Singapore](https://sg.cytron.io/) |
| Build HAT power supply (8V/6A — also powers the Pi itself, no separate Pi power supply needed) | S$19.71 (sale; S$24.64 list) | [Cytron Technologies Singapore](https://sg.cytron.io/p-48w-8vdc-power-adapter-for-build-hat-uk) |
| microSD card, 32GB | ~S$18 | typical Lazada/Shopee SG street price (ranges S$12–28) |
| **Subtotal — compute** | **≈S$135** | |

Real Singapore retail here runs noticeably *above* a straight USD→SGD conversion (e.g. the Pi 3 converts to ~S$52 but actually retails at S$60.50 locally) — this table uses the real local figures, not the conversion, so it should be close to what you'd actually pay.

### The LEGO side (per group) — genuinely uncertain, read this before buying

LEGO Education **retired the SPIKE Prime Core Set on 30 June 2026** — the set this whole course's motors/sensors/building bricks come from. In Singapore specifically:

- **Duck Learning is the official, exclusive LEGO Education distributor for Singapore** — `+65 6747 4236`, `learn@ducklearning.com`, [ducklearning.com](https://ducklearning.com/collections/lego-education). **Call them first**, before buying anything, and ask directly whether they still hold old SPIKE Prime Core Set stock at or near the original list price. "Retired" means LEGO stopped manufacturing more, not that every local distributor's shelf is already empty — this is the single most important step in this whole budget, because of the next point.
- **Checked a real Singapore listing: one local reseller (Nullspace Robotics) currently shows the SPIKE Prime Core Set at S$970, on back-order.** That's roughly 2–3× the set's original local price — real evidence of the same retirement-driven scarcity seen on the US secondary market, not a one-off. **Do not budget around this number without first trying Duck Learning** — if they have any remaining old stock, it will very likely be far below S$970.
- **Its announced successor, the "Computer Science & AI" kit, is very likely NOT compatible with the Build HAT.** Its own listing describes "a controller," a USB **charging cable** (i.e. a rechargeable hub), and its own dedicated app — strong signs of a new proprietary hub generation, not the classic LPF2/Powered Up motors this course's `buildhat` Python library talks to. **Do not buy this kit for this course without confirming compatibility with Duck Learning first** — at roughly S$560–690 per kit, guessing wrong is expensive.
- **Buying the exact LEGO Education parts individually** (same LPF2 ecosystem this course already uses) — approximate SGD, converted from confirmed official US list prices, not yet checked against a Singapore listing:

  | Part | Price (approx. SGD) |
  |---|---|
  | Medium Motor × 2 | ≈S$138 (2 × ≈S$69) |
  | Distance Sensor | ≈S$75 |
  | Color Sensor | ≈S$117 |
  | **Subtotal — motors + sensors only** | **≈S$330** |

  This does **not** include the force sensor: lesson 4 can use one as a bump backup, but runs without it. It also does **not** include the Technic beams/axles/wheels/connectors needed to actually build a fan or chassis — budget an extra S$50–100/group, loosely, for a basic Technic building-element assortment on top.
- **Secondhand, outside Duck Learning**: check **Carousell** (Singapore's local secondhand marketplace) for used Core Sets, the same way BrickLink/eBay works in the US — no confirmed local price found yet, worth checking directly.

### Per-group and class totals

| LEGO sourcing path | Compute | LEGO | **Total per group** |
|---|---|---|---|
| Duck Learning has old stock near original price (ask first!) | S$135 | ≈S$430 (estimate, confirm with Duck Learning) | **≈S$565** |
| No old stock left — new-condition/back-order pricing (confirmed Nullspace listing) | S$135 | S$970 | **≈S$1,105** |

| Class of 10 groups | Best case (old stock found) | Worst case (back-order pricing) |
|---|---|---|
| All 10 groups from scratch | **≈S$5,650** | **≈S$11,050** |
| If you already own 1 complete group kit — only 9 more needed | **≈S$5,085** | **≈S$9,945** |

That's close to a 2× spread between best and worst case — all riding on one phone call to Duck Learning. Treat these as planning ranges, not quotes; the compute-side ≈S$135/group is solid and shouldn't move much, GST (9%) is on top of all of the above, and used-LEGO pricing can shift quickly while SPIKE Prime stock keeps draining.

## Status

- ⬜ Pi 3 + Build HAT + wired LEGO-compatible camera — setup in progress
- ⬜ Lessons 1–7 run-through on real hardware

## What's next: one possible path beyond lesson 7

This repo stops at lesson 7 on purpose (see "Why this is a separate repo," above). But it's worth saying out loud where lessons 6–7's own idea — "AI suggests, code decides" — could go from here, across two other projects already underway. **None of this exists yet** — it's the plan, not a status report — and it's a proposed direction for *this* repo's own story, not a description of `robot-ai-one-junior`'s actual (different) lessons 8–16.

See **[`docs/the-three-layers.md`](docs/the-three-layers.md)** for why this matters pedagogically: most "educational robot" products (including one well-known $399 robot duck) seal firmware, driver, and AI code into one opaque button-press — this project's own work makes all three visible and inspectable, with one concrete real example of each.

**Lessons 6–7, what they actually are:** training a real narrow-AI model with **Google Teachable Machine** — students record examples of hand signs (`forward`, `stop`, `left`, `right`, `nothing`), Teachable Machine trains an image classifier from those examples in the browser, and it's exported as a `.tflite` file the Pi runs locally. The point lesson 7 drives home: the AI only ever **names** what it sees ("stop," 94% sure) — it never touches a motor directly. The student's own code is what decides whether that's confident enough to act on. Narrow, trained-not-programmed, and still on a tight leash.

**Lessons 8–12 (proposed): a two-wheel Pi 4 car, racing as a team** — this is [`PiCarSwarm`](https://github.com/HKKoho/PiCarSwarm)'s territory. The step up from lesson 7: a hand sign is static and a human supplies it on demand, but a race track isn't — the gap to another car, the clearance ahead, all of it keeps changing in real time, inside one fixed, rule-bound setting (the track/arena itself doesn't change, what's *on* it does). That difference is the whole pedagogical point of this stretch: reacting to an ever-changing environment means the AI can't just hand a human a label anymore — it has to be wired directly into the moment-to-moment decision loop, continuously, not once per hand sign. PiCarSwarm's own answer keeps lesson 7's discipline intact at team scale: a coordinator (even an LLM-backed one, via OpenClaw) only ever *suggests* a strategy; each car's own local, instant safety check is still what decides whether to actually move — same shape as lesson 7, just running constantly instead of on a single still frame.

**Lessons 13 onward (proposed): a four-wheel Nvidia car, working alongside a human** — this is [`NvidiaCarRace`](https://github.com/HKKoho/NvidiaCarRace)'s territory, and a deliberate contrast with 8–12 rather than more of the same. Where the swarm cars react to *the track*, this one's job is reacting to *a person* — voice-activated instructions, in real time, which takes meaningfully more onboard compute than a hand-sign classifier: a strong enough local computer (a Jetson, running inference on-device rather than round-tripping to a cloud server) is specifically what makes it possible to hold a real conversation with a moving robot instead of a single pre-trained gesture. Same "AI suggests, code checks" discipline carried all the way from lesson 7 — just now the thing it's suggesting is a lot more open-ended, and the thing checking it has to be a lot more capable too.
