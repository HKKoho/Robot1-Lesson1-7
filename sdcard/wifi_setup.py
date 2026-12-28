#!/usr/bin/env python3
"""
"Ask for Wi-Fi" first-boot setup. Python standard library only (matches
docker/lab/server.py's own house rule), talking to Wi-Fi only through
`nmcli` (Raspberry Pi OS Bookworm's own default network manager).

Run at every boot (systemd: robotlab-wifi-setup.service, installed by
install.sh). If the Pi already has a working Wi-Fi connection, this exits
immediately and does nothing -- it only matters the first time, or if
Wi-Fi was never configured at flash time.

What it does when there's no Wi-Fi yet:
  1. Turns the Pi's own Wi-Fi radio into a small hotspot named
     "RobotLab-Setup-<hostname>" (NetworkManager's `nmcli ... hotspot`
     handles the DHCP/IP side itself -- no separate dnsmasq needed).
  2. Serves a tiny page at http://10.42.0.1/ (NetworkManager's default
     hotspot gateway address) asking for the REAL classroom Wi-Fi name
     and password.
  3. On submit, tries to join that network. Success: turns the hotspot
     off and lets the Pi reconnect to lessons as normal (and shows a
     "done" message to whoever submitted it; it has a few seconds to
     read it before the setup Wi-Fi disappears). Failure: shows why, and
     the form is still there to try again.

Honest limitation: this is a "manual portal," not the fully-automatic
"your phone pops up a sign-in sheet by itself" kind (Apple/Android do
that by hijacking DNS for every domain, which needs a DNS server too --
left out here to keep this to one plain Python file, no new daemons).
Connect to the hotspot, then open http://10.42.0.1/ yourself.

Gives up after TIMEOUT_MINUTES if nobody submits the form, so a single
failed attempt can't strand the Pi in setup mode forever -- it tries
again next boot.
"""

import http.server
import socket
import subprocess
import sys
import threading
import time
import urllib.parse

HOTSPOT_PREFIX = "RobotLab-Setup"
HOTSPOT_PASSWORD = "robotlab1"   # only live for the few minutes setup takes; not meant to stay secret
PORT = 80
TIMEOUT_MINUTES = 15
WLAN_IFACE = "wlan0"


def run(*args, check=False):
    return subprocess.run(list(args), capture_output=True, text=True, check=check)


def already_connected():
    """True if some Wi-Fi device already has a real (non-hotspot) connection."""
    r = run("nmcli", "-t", "-f", "TYPE,STATE,CONNECTION", "device")
    for line in r.stdout.splitlines():
        parts = line.split(":")
        if len(parts) >= 3 and parts[0] == "wifi" and parts[1] == "connected" \
                and not parts[2].startswith(HOTSPOT_PREFIX) and parts[2] != "Hotspot":
            return True
    return False


def list_networks():
    """Nearby Wi-Fi names, for a convenience dropdown -- best-effort, never fatal."""
    try:
        r = run("nmcli", "-t", "-f", "SSID", "device", "wifi", "list", "--rescan", "yes")
    except Exception:
        return []
    seen = []
    for line in r.stdout.splitlines():
        name = line.strip()
        if name and name not in seen and not name.startswith(HOTSPOT_PREFIX):
            seen.append(name)
    return seen


def start_hotspot(hostname):
    """Returns the hotspot's SSID and its NetworkManager connection name (for stopping it later)."""
    ssid = f"{HOTSPOT_PREFIX}-{hostname}"
    run("nmcli", "device", "wifi", "hotspot", "ifname", WLAN_IFACE,
        "ssid", ssid, "password", HOTSPOT_PASSWORD, check=True)
    r = run("nmcli", "-t", "-f", "NAME,DEVICE", "connection", "show", "--active")
    con_name = "Hotspot"
    for line in r.stdout.splitlines():
        parts = line.split(":")
        if len(parts) >= 2 and parts[1] == WLAN_IFACE:
            con_name = parts[0]
            break
    return ssid, con_name


def stop_hotspot(con_name):
    run("nmcli", "connection", "down", con_name)


def try_connect(ssid, password):
    args = ["nmcli", "device", "wifi", "connect", ssid]
    if password:
        args += ["password", password]
    r = run(*args)
    return r.returncode == 0, (r.stdout + r.stderr).strip()


PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Robot Lab -- Wi-Fi setup</title>
<style>
  body {{ font:16px/1.5 system-ui, sans-serif; background:#FAF7F0; color:#1B2A41; margin:0; padding:24px; }}
  .card {{ max-width:420px; margin:0 auto; background:#FFFDF8; border:1px solid #E6DECB; border-radius:14px; padding:20px 24px; }}
  h1 {{ font-size:20px; margin:0 0 4px; }}
  p.sub {{ color:#4A5568; margin:0 0 18px; }}
  label {{ display:block; font-weight:700; margin:14px 0 4px; }}
  input, select {{ width:100%; font:inherit; padding:9px 10px; border:1px solid #E6DECB; border-radius:8px; box-sizing:border-box; }}
  button {{ margin-top:18px; width:100%; background:#1B2A41; color:#FAF7F0; border:0; border-radius:10px;
            padding:11px; font:inherit; font-weight:700; cursor:pointer; }}
  .msg {{ padding:10px 12px; border-radius:8px; margin-bottom:14px; font-weight:700; }}
  .ok {{ background:#D9F2E3; color:#1E7A46; }} .err {{ background:#FCE0DD; color:#B42318; }}
</style></head>
<body>
<div class="card">
  <h1>\U0001F916 Robot Lab -- Wi-Fi setup</h1>
  <p class="sub">This robot (<b>{hostname}</b>) needs your classroom Wi-Fi name and password.</p>
  {message}
  <form method="post" action="/connect">
    <label for="ssid">Wi-Fi name</label>
    <input list="networks" id="ssid" name="ssid" autocomplete="off" required>
    <datalist id="networks">{options}</datalist>
    <label for="password">Wi-Fi password</label>
    <input type="password" id="password" name="password" autocomplete="off">
    <button type="submit">Connect</button>
  </form>
</div>
</body></html>
"""


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def render(hostname, message_html="", networks=None):
    options = "".join(f'<option value="{esc(n)}">' for n in (networks or []))
    return PAGE.format(hostname=esc(hostname), message=message_html, options=options)


class Handler(http.server.BaseHTTPRequestHandler):
    hostname = socket.gethostname()

    def log_message(self, fmt, *args):
        sys.stderr.write("wifi-setup: " + fmt % args + "\n")

    def _send(self, code, body):
        data = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path in ("/", "/index.html"):
            self._send(200, render(self.hostname, networks=list_networks()))
        else:
            self._send(404, "Not found")

    def do_POST(self):
        if self.path != "/connect":
            return self._send(404, "Not found")
        length = int(self.headers.get("Content-Length") or 0)
        fields = urllib.parse.parse_qs(self.rfile.read(length).decode("utf-8", errors="replace"))
        ssid = (fields.get("ssid") or [""])[0].strip()
        password = (fields.get("password") or [""])[0]
        if not ssid:
            msg = '<p class="msg err">Please enter a Wi-Fi name.</p>'
            return self._send(200, render(self.hostname, msg, list_networks()))
        ok, detail = try_connect(ssid, password)
        if ok:
            msg = (f'<p class="msg ok">Connected to {esc(ssid)}. '
                   f'This setup Wi-Fi will switch off in a few seconds.</p>')
            self._send(200, render(self.hostname, msg))
            self.server.connected.set()
        else:
            msg = f'<p class="msg err">Could not connect to {esc(ssid)}: {esc(detail)}</p>'
            self._send(200, render(self.hostname, msg, list_networks()))


def main():
    if already_connected():
        print("wifi-setup: already on a real Wi-Fi network, nothing to do.")
        return 0

    hostname = socket.gethostname()
    ssid, con_name = start_hotspot(hostname)
    print(f"wifi-setup: started hotspot '{ssid}' (password: {HOTSPOT_PASSWORD})")
    print(f"wifi-setup: connect to it, then open http://10.42.0.1/ in a browser")

    server = http.server.ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    server.connected = threading.Event()
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    deadline = time.monotonic() + TIMEOUT_MINUTES * 60
    while time.monotonic() < deadline:
        if server.connected.wait(timeout=2):
            time.sleep(3)   # let the "connected" page actually render for whoever submitted it
            break
        if already_connected():   # connected some other way (e.g. Imager-time config kicked in late)
            break
    else:
        print(f"wifi-setup: no one finished setup within {TIMEOUT_MINUTES} minutes, will retry next boot.")

    server.shutdown()
    stop_hotspot(con_name)
    return 0


if __name__ == "__main__":
    sys.exit(main())
