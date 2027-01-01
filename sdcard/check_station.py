"""
Station check: is everything plugged in and working?

Run:  robotlab check          (on the Pi)
      robotlab check --sim    (pretend robot)

Runs automatically at every boot; the result is in STATION-STATUS.txt on the
desktop and shown in every new terminal.
"""

import os
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, REPO)
if "--sim" in sys.argv:
    sys.path.insert(0, os.path.join(REPO, "lessons", "sim"))

import config  # noqa: E402

EXPECT = {  # what config.PORTS says should be on each port -> a word in the device name
    "left": "motor", "right": "motor", "gripper": "motor",
    "distance": "distance", "colour": "color", "force": "force",
}


def station_number():
    for boot in ("/boot/firmware", "/boot"):
        path = os.path.join(boot, "station.txt")
        if os.path.isfile(path):
            for line in open(path, encoding="utf-8", errors="ignore"):
                key, _, value = line.partition("=")
                if key.strip().upper() == "STATION" and value.strip().isdigit():
                    return int(value.strip())
    return None


def main():
    problems = 0
    n = station_number()
    print(f"Station: {n if n else 'not set (edit station.txt on the boot partition)'}")

    try:
        from buildhat import Hat
        hat = Hat()
        devices = hat.get()
        vin = hat.get_vin()
    except Exception as e:  # Build HAT missing, serial off, or no power
        print(f"✗ Build HAT: not found ({e})")
        print("  Check: HAT seated on the pins? 8 V power plugged in? Serial port enabled?")
        print("RESULT: NOT READY")
        return 1

    if vin < 7.0:
        print(f"✗ Power: {vin:.1f} V. Motors need the 8 V supply (or a charged 7.5 V battery pack).")
        problems += 1
    else:
        print(f"✓ Power: {vin:.1f} V")

    for role, port in config.PORTS.items():
        if not port:
            continue
        dev = devices.get(port, {})
        name = f"{dev.get('name', '')} {dev.get('description', '')}".strip()
        if not dev.get("connected"):
            print(f"✗ Port {port} ({role}): nothing plugged in")
            problems += 1
        elif EXPECT.get(role, "") not in name.lower():
            print(f"✗ Port {port} ({role}): found '{name}', expected a {EXPECT.get(role)}")
            problems += 1
        else:
            print(f"✓ Port {port} ({role}): {name}")

    if "D" not in config.PORTS.values():     # port D changes with the lesson, so nothing there is fine
        dev = devices.get("D", {})
        found = dev.get("name") if dev.get("connected") else "nothing plugged in"
        print(f"– Port D: {found} (lesson 4: force sensor, optional; lesson 5: colour sensor)")

    try:
        from picamera2 import Picamera2
        cams = Picamera2.global_camera_info()
        print(f"✓ Camera: {cams[0].get('Model', 'found')}" if cams else "– Camera: none (needed for lessons 6–7)")
    except Exception:
        print("– Camera: picamera2 not available (needed for lessons 6–7)")

    model = os.path.join(REPO, "models", "gestures", "model_unquant.tflite")
    print("✓ Hand-sign model: installed" if os.path.isfile(model) else "– Hand-sign model: not yet (lesson 6)")

    print("RESULT: READY" if problems == 0 else f"RESULT: CHECK {problems} ITEM(S)")
    return 0 if problems == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
