# How to start — Lesson 1: What is a robot?

*(This repo is a lessons-1–7 slice of [robot-ai-one-junior](https://github.com/HKKoho/robot-ai-one-junior), made to validate the whole setup on a Raspberry Pi 3 first. Once everything here works, the plan is to fold any fixes back into the full course.)*

Two separate things need to exist before you run lesson 1 for real: the **Robot Lab** web app (on a laptop, for trying it in the browser first) and a **Raspberry Pi (3, 4, or 5) + Build HAT station** (the actual robot). You can do the first entirely without the second — **start with Part A**, even if you've never used a terminal before.

**Good news for Part A:** the Robot Lab needs *only* Python itself — no pip packages, no Node.js/npm, no Docker. If a step below ever asks you to install something else, something's gone wrong; stop and re-check.

## Part A — Start the Robot Lab web app (laptop)

This runs entirely on your own Mac or Windows computer, in a browser, using a pretend robot — no Raspberry Pi, no hardware, no account, nothing to buy.

### A1. Get the files onto your computer

You do **not** need to know git for this. The simplest way:

1. Open this repo's GitHub page in any browser.
2. Click the green **`<> Code`** button, then **`Download ZIP`**.
3. Find the downloaded file (usually in your **Downloads** folder) and **unzip it** — on a Mac, just double-click it; on Windows, right-click it and choose **Extract All**.
4. You should now have a folder named something like `Robot1-Lesson1-7-main`. Remember where it is — you'll need to point your terminal at it in a moment.

*(If you're comfortable with git and prefer `git clone` instead, that works identically — just skip to A3.)*

### A2. Check whether Python is already installed

**On a Mac:**
1. Open **Terminal**: press `Cmd + Space`, type `Terminal`, press Enter.
2. Type this and press Enter:
   ```bash
   python3 --version
   ```
3. If you see something like `Python 3.11.5`, you're set — skip to A3. If instead you see an error like "command not found", you need to install it: go to **https://www.python.org/downloads/**, download the macOS installer, open it, and click through with the default options. Then close and reopen Terminal and try the `python3 --version` check again.

**On Windows 11:**
1. Open a terminal: press the **Start** button, type `PowerShell`, press Enter. (Command Prompt also works for everything in this guide.)
2. Type this and press Enter:
   ```powershell
   python --version
   ```
3. If you see something like `Python 3.12.1`, you're set — skip to A3. If instead Windows offers to open the **Microsoft Store**, that's actually the easiest install path: let it open the Store, find **"Python 3.12"** (published by the Python Software Foundation), click **Get/Install**, wait for it to finish, then close and reopen PowerShell and try `python --version` again.

You do **not** need to separately install `pip` — both installers above include it automatically.

### A3. Open a terminal *in* the folder you unzipped

**On a Mac:**
- In **Finder**, navigate into the unzipped `robot-ai-one-junior-main` folder.
- Right-click (or Control-click) anywhere empty inside that folder's Finder window and choose **"New Terminal at Folder"**. (If you don't see that option, open Terminal normally and type `cd ` (with a trailing space), then drag the folder from Finder into the Terminal window, then press Enter — this fills in the correct path for you.)

**On Windows 11:**
- In **File Explorer**, navigate into the unzipped `robot-ai-one-junior-main` folder.
- Click once in the empty area of the address bar at the top (so it shows the folder path), type `cmd`, and press Enter — this opens Command Prompt already inside that folder. (Alternatively: right-click inside the folder and look for **"Open in Terminal"**.)

### A4. Start the server

In that terminal:

**Mac:**
```bash
python3 docker/lab/server.py
```

**Windows:**
```powershell
py docker\lab\server.py
```

You should see a message saying it's running (and no errors). **Leave this terminal window open** — closing it stops the server.

### A5. Open it in your browser

Go to **http://localhost:8080**.

You'll see the **Student view** with all 16 lessons' notes (English or 繁體中文 — a button at the top, or add `?lang=zh` to the URL). Lesson 1 runs on the pretend robot right there in the browser — try it now, before touching any hardware.

*(If you ever want to stop the server, go back to that terminal window and press `Ctrl+C`.)*

## Part B — Prepare the real robot (Raspberry Pi + Build HAT)

Only needed once you want lesson 1 to move a real motor.

**What you need:**
- Raspberry Pi 3, 4, or 5 (Build HAT works with all three)
- Raspberry Pi Build HAT **and its own 8V power supply** (plugging the HAT in without this is the single most common setup mistake — USB-C alone is not enough)
- A microSD card, 16GB or bigger (16GB is plenty for lessons 1–7 specifically; the full 16-lesson course recommends 32GB)
- One LEGO motor + a propeller or beam for its shaft (see `lego_motor_example.jpg` in this folder for what a compatible motor looks like)
- A screen/keyboard/mouse for the Pi, or SSH

**If you're unpacking an official LEGO Education SPIKE™ Prime Set for this:** you need its motors, sensors, and Technic building pieces — but **not** its Large Hub, Hub battery, or micro USB cable. The Raspberry Pi + Build HAT replaces the SPIKE Hub entirely; nothing in this course talks to it. Don't spend time charging or pairing it.

**Steps:**

1. Using **Raspberry Pi Imager**, pick your board, then flash **Raspberry Pi OS Bookworm** — not the newer Trixie, the Build HAT doesn't support it yet. 32-bit or 64-bit both work fine for this repo (on a Pi 3, Imager may only offer 32-bit by default — that's fine, use it). In Imager's advanced settings, set a username, Wi-Fi and enable SSH while you're there.
2. Fit the Build HAT onto the Pi's GPIO header **before** the first boot, then boot it.
3. **Pi 3 only, one extra step:** the Pi 3's onboard Bluetooth shares the same hardware UART the Build HAT needs on GPIO14/15 (Pi 4/5 don't have this conflict — they have a spare UART). Add this line to `/boot/firmware/config.txt` (or `/boot/config.txt` on older images):
   ```
   dtoverlay=disable-bt
   ```
   then run `sudo systemctl disable hciuart` and reboot, before continuing to step 4. Skip this step entirely on a Pi 4 or 5.
4. Open a terminal on the Pi and run:
   ```bash
   git clone <this repo's URL>
   cd Robot1-Lesson1-7
   sudo ./sdcard/install.sh
   ```
   This single script installs the required apt packages, turns on the serial port the Build HAT needs, sets up a Python environment with the `buildhat` library, and installs the `robotlab` command.
5. Reboot the Pi.
6. Plug the LEGO motor into **port A** on the Build HAT (lesson 1's code expects port A specifically).
7. Check everything's actually working:
   ```bash
   robotlab check
   ```
   This should confirm the Build HAT is detected, the power reads as the full 8V (not just 5.1V, which would mean the HAT's own supply isn't plugged in), and port A shows something connected.

## Part C — Run lesson 1

On the Pi itself:

```bash
robotlab lesson 1            # the real thing: moves the actual motor
robotlab lesson 1 --sim       # pretend robot, no hardware needed
robotlab lesson 1 --guided    # simplified fill-in-the-numbers version (Grade 5)
```

What it does: lists what is plugged into each port, then runs the motor at a few different speeds (slow, medium, fast, reverse) and asks the big question — **is a fan a robot?** (A robot senses, thinks, and acts; today it only acts.)

**Before you run it for real:** predict what you think will happen at speed 20, 50, 100, and a negative speed — then run it and check your prediction against what actually happened.

## Troubleshooting

See the full table in `sdcard/SETUP.md` under "Fixing problems" — the most common ones for lesson 1 specifically:

| Problem | Fix |
|---|---|
| `Build HAT: not found` | Is the HAT pressed fully onto the pins? Is its 8V supply actually plugged in? Try `sudo ./sdcard/install.sh` again. |
| `Power: 5.1V` | Only USB-C is powering the Pi — plug the 8V supply into the Build HAT itself. |
| `Port A: nothing plugged in` | Push the LEGO connector in until it clicks. |
