"""
A PRETEND buildhat library, so lessons run on a laptop with no robot.

Student code stays exactly the same:  from buildhat import Motor, DistanceSensor
`robotlab lesson 4 --sim` puts this folder first on the Python path, so this
file is imported instead of the real library.

The pretend room: a wall starts 50 cm in front of the robot. Driving forward
(left motor negative, right motor positive, as in lesson 3) brings it closer.
Turning on the spot faces a new wall at a new distance.
"""

import os
import random
import time

FAST = float(os.environ.get("ROBOTLAB_SIM_SPEED", "4"))   # pretend time runs 4x faster
MM_PER_SPEED_PER_S = 2.0                                   # speed 50 ≈ 10 cm per second
DEG_PER_SPEED_PER_S = 1.5                                  # spinning at speed 50 ≈ 75° per second
_rng = random.Random(7)


def _say(msg):
    print(f"  [sim] {msg}", flush=True)


class _World:
    def __init__(self):
        self.front_mm = 500.0
        self.speeds = {}
        self.deadlines = {}                     # port -> pretend time when a non-blocking move ends
        self.turned = 0.0
        self.t = time.monotonic()
        self.brick = 0
        self.bricks = [("red", (180, 30, 30)), ("green", (30, 160, 50)),
                       ("blue", (30, 50, 170)), ("yellow", (200, 180, 40))]

    def update(self):
        now = time.monotonic()
        dt = (now - self.t) * FAST
        self.t = now
        for port, end in list(self.deadlines.items()):
            if now >= end:
                self.speeds[port] = 0
                del self.deadlines[port]
        left, right = self.speeds.get("A", 0), self.speeds.get("B", 0)
        forward = (right - left) / 2            # wheels face opposite ways
        spin = (right + left) / 2
        self.front_mm = max(0.0, self.front_mm - forward * MM_PER_SPEED_PER_S * dt)
        self.turned += abs(spin) * DEG_PER_SPEED_PER_S * dt     # degrees turned on the spot
        if self.turned > 30:                                    # facing somewhere new: a new wall
            self.front_mm = 200 + _rng.random() * 600
            self.turned = 0.0


WORLD = _World()


def _wait(seconds):
    end = time.monotonic() + seconds / FAST
    while time.monotonic() < end:
        WORLD.update()
        time.sleep(0.01)
    WORLD.update()


class Motor:
    def __init__(self, port):
        self.port = port
        self.position = 0
        self.default_speed = 20
        _say(f"Motor plugged into port {port}")

    def set_default_speed(self, speed):
        self.default_speed = speed

    def start(self, speed=None):
        speed = self.default_speed if speed is None else speed
        WORLD.update()
        WORLD.deadlines.pop(self.port, None)
        WORLD.speeds[self.port] = speed
        _say(f"Motor {self.port}: start({speed})")

    def stop(self):
        WORLD.update()
        WORLD.speeds[self.port] = 0
        _say(f"Motor {self.port}: stop()")

    def run_for_degrees(self, degrees, speed=None, blocking=True):
        speed = abs(self.default_speed if speed is None else speed)
        _say(f"Motor {self.port}: run_for_degrees({degrees}, speed={speed})")
        sign = 1 if degrees >= 0 else -1
        WORLD.update()
        WORLD.speeds[self.port] = sign * speed
        seconds = abs(degrees) / max(1, speed * 7.2)          # speed 50 ≈ 360°/s
        if blocking:
            _wait(seconds)
            WORLD.speeds[self.port] = 0
        else:
            WORLD.deadlines[self.port] = time.monotonic() + seconds / FAST
        self.position += degrees

    def run_for_seconds(self, seconds, speed=None, blocking=True):
        speed = self.default_speed if speed is None else speed
        _say(f"Motor {self.port}: run_for_seconds({seconds}, speed={speed})")
        WORLD.update()
        WORLD.speeds[self.port] = speed
        self.position += int(speed * 7.2 * seconds)
        if blocking:
            _wait(seconds)
            WORLD.speeds[self.port] = 0
        else:
            WORLD.deadlines[self.port] = time.monotonic() + seconds / FAST

    def run_for_rotations(self, rotations, speed=None, blocking=True):
        self.run_for_degrees(int(rotations * 360), speed, blocking)

    def get_position(self):
        return self.position

    def get_speed(self):
        return WORLD.speeds.get(self.port, 0)


class DistanceSensor:
    def __init__(self, port):
        self.port = port
        _say(f"Distance sensor plugged into port {port}")

    def get_distance(self):
        WORLD.update()
        d = int(WORLD.front_mm)
        return d if d < 2000 else -1


class ColorSensor:
    def __init__(self, port):
        self.port = port
        _say(f"Colour sensor plugged into port {port}")

    def _next(self):
        name, rgb = WORLD.bricks[WORLD.brick % len(WORLD.bricks)]
        WORLD.brick += 1
        return name, rgb

    def get_color(self):
        return self._next()[0]

    def get_color_rgb(self):
        _name, rgb = self._next()
        return [max(0, min(255, c + _rng.randint(-15, 15))) for c in rgb]


class ForceSensor:
    def __init__(self, port):
        self.port = port
        _say(f"Force sensor plugged into port {port}")

    def get_force(self):
        WORLD.update()
        return 10 if WORLD.front_mm <= 5 else 0           # only "squeezed" on actual contact

    def is_pressed(self):
        return self.get_force() > 0


ColourSensor = ColorSensor


class Hat:
    """Pretends the parts listed in config.py PORTS are plugged in."""

    KINDS = {"left": ("Motor", "Medium angular motor"), "right": ("Motor", "Medium angular motor"),
             "gripper": ("Motor", "Medium angular motor"), "distance": ("DistanceSensor", "Distance sensor"),
             "colour": ("ColorSensor", "Colour sensor")}

    def get(self):
        try:
            import config
            ports = config.PORTS
        except Exception:
            ports = {"left": "A", "right": "B", "distance": "C", "colour": "D"}
        found = {p: {"typeid": -1, "connected": False, "name": "Disconnected", "description": ""} for p in "ABCD"}
        for role, port in ports.items():
            if port in found and role in self.KINDS:
                name, desc = self.KINDS[role]
                found[port] = {"typeid": 0, "connected": True, "name": name, "description": desc + " (sim)"}
        return found

    def get_vin(self):
        return 8.1
