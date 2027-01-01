# Find Robots.app

A double-clickable Mac app for teachers who aren't comfortable with the
Terminal: it finds every robot on the network (advertised by `install.sh`
as `_robotlab._tcp`, see `sdcard/install.sh`) and lets you either open its
web lab directly in Safari, or open a Terminal with SSH ready to go — no
typing an IP address or hostname by hand either way.

## Use it

Double-click **Find Robots.app**. It takes a few seconds to scan the
network, then shows every robot it found. Pick one, then pick:

- **Open Web Lab** — opens `http://<robot>:8080` in Safari. If the robot's
  `station.txt` sets a `CLASS_CODE`, type it into the page's "Class code"
  field before pressing "Run on the pretend robot" or "🔌 Run on the real
  Pi" — both need it once a class code is set.
- **Open Terminal (SSH)** — opens Terminal with `ssh <username>@<robot>`
  typed in (asks for the username once, remembers it next time).

If nothing is found: make sure the Pi is powered on, has run
`sudo ./sdcard/install.sh` (which sets up the `_robotlab._tcp`
advertisement), and is on the same network — same Wi-Fi, or directly
cabled by Ethernet/USB-C as described in the top-level README.

## How it works

- **`find_robots.sh`** — does the actual work: `dns-sd -B _robotlab._tcp`
  to browse for robots, then `dns-sd -L` to resolve each one to a
  `hostname:port`. Plain shell + the `dns-sd` tool built into every Mac,
  no dependencies to install.
- **`Find Robots.applescript`** — the source for the app: shows the
  "looking…" message, calls `find_robots.sh`, lists what it found, and
  acts on your choice. Edit this file to change behaviour.
- **`Find Robots.app`** — the compiled, double-clickable app (AppleScript
  compiled with `osacompile`, a standard macOS tool — no Xcode needed).

## Rebuilding after an edit

If you change `Find Robots.applescript` or `find_robots.sh`, rebuild the
app:

```bash
cd mac-app
rm -rf "Find Robots.app"
osacompile -o "Find Robots.app" "Find Robots.applescript"
mkdir -p "Find Robots.app/Contents/Resources"
cp find_robots.sh "Find Robots.app/Contents/Resources/find_robots.sh"
chmod +x "Find Robots.app/Contents/Resources/find_robots.sh"
```
