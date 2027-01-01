"""
A PRETEND buildhat library, so lessons run on a laptop with no robot.

Student code stays exactly the same:  from buildhat import Motor, DistanceSensor
`robotlab lesson 4 --sim` puts this folder first on the Python path, so this
file is imported instead of the real library.

The pretend room: a wall starts 50 cm in front of the robot. Driving forward
(left motor negative, right motor positive, as in lesson 3) brings it closer.
Turning on the spot faces a new wall at a new distance.

Like a real car, the pretend car cannot stop instantly: the distance sensor
reports a moment late, and after start() or stop() the speed changes gradually.
So a faster car needs more room. The numbers below are made up to show the
idea. They are NOT measured from a real robot: measure yours in lessons 3 and 4.

The pretend room also remembers where the car is, so lesson 3 can ask how far
it ended from its start. Every run_for_degrees() lands up to 1% off, as wheels do.
"""

import math
import os
import random
import time
from collections import deque

FAST = float(os.environ.get("ROBOTLAB_SIM_SPEED", "4"))   # pretend time runs 4x faster
MM_PER_SPEED_PER_S = 2.0                                   # speed 50 ≈ 10 cm per second
DEG_PER_SPEED_PER_S = 3.0                                  # spinning at speed 50 ≈ 150° per second
SENSOR_DELAY_S = 0.1                                       # the distance reading is this old
SPEED_CHANGE_PER_S = 200.0                                 # braking from speed 100 takes 0.5 s
MOVE_ERROR = 0.01                                          # a move lands up to 1% off
SENSOR_NOISE_MM = 3                                        # readings wobble a little
_rng = random.Random(7)
_noise = random.Random()                                   # different every run, like a real sensor


def _say(msg):
    print(f"  [sim] {msg}", flush=True)


class _World:
    def __init__(self):
        self.front_mm = 500.0
        self.speeds = {}                        # port -> speed right now
        self.targets = {}                       # port -> speed it is heading for
        self.pretend_t = 0.0
        self.seen = deque([(0.0, 500.0)])       # recent (pretend time, front_mm), for the late sensor
        self.remaining = {}                     # port -> pretend seconds left in a run_for_... move
        self.x = self.y = self.heading = 0.0    # where the car is (mm) and faces (degrees)
        self.turned = 0.0
        self.t = time.monotonic()
        self.brick = 0
        self.bricks = [("red", (180, 30, 30)), ("green", (30, 160, 50)),
                       ("blue", (30, 50, 170)), ("yellow", (200, 180, 40))]
        self.other_bricks = [("orange", (210, 110, 30)), ("purple", (110, 40, 140)), ("white", (220, 220, 220))]
        self.brick_there = None                 # set by put_brick(); until then the bricks take turns

    def put_brick(self, colour):
        """Put one brick under the colour sensor. A colour not in self.bricks means "something else"."""
        known = dict(self.bricks)
        self.brick_there = (colour, known[colour]) if colour in known else _noise.choice(self.other_bricks)

    def update(self):
        now = time.monotonic()
        dt = (now - self.t) * FAST
        self.t = now
        moving = any(self.speeds.values()) or any(self.targets.values())
        step = max(0.01, dt / 2000) if moving else dt
        while dt > 0:
            self._step(min(step, dt))
            dt -= step

    def set_speed(self, port, speed):
        """The motor is at this speed now (run_for_... moves, which the HAT controls closely)."""
        self.speeds[port] = self.targets[port] = speed

    def run_for(self, port, speed, seconds):
        self.set_speed(port, speed)
        self.remaining[port] = seconds

    def start_from(self):
        """How far the car is from where the program started, in mm."""
        return round(math.hypot(self.x, self.y))

    def _wheel(self, port, dt):
        """Average speed of this wheel over the step, ending a run_for_... move exactly on time."""
        speed = self.speeds.get(port, 0)
        if port in self.remaining:
            left_over = self.remaining[port]
            self.remaining[port] -= dt
            if left_over <= dt:
                del self.remaining[port]
                self.set_speed(port, 0)
                speed *= left_over / dt
        return speed

    def _step(self, dt):
        self.pretend_t += dt
        for port, target in self.targets.items():
            change = SPEED_CHANGE_PER_S * dt
            now = self.speeds.get(port, 0)
            self.speeds[port] = min(target, now + change) if target > now else max(target, now - change)
        left, right = self._wheel("A", dt), self._wheel("B", dt)
        for port in [p for p in self.remaining if p not in ("A", "B")]:
            self._wheel(port, dt)
        forward = (right - left) / 2            # wheels face opposite ways
        spin = (right + left) / 2
        self.front_mm = max(0.0, self.front_mm - forward * MM_PER_SPEED_PER_S * dt)
        self.heading += spin * DEG_PER_SPEED_PER_S * dt
        self.x += forward * MM_PER_SPEED_PER_S * dt * math.cos(math.radians(self.heading))
        self.y += forward * MM_PER_SPEED_PER_S * dt * math.sin(math.radians(self.heading))
        self.turned += abs(spin) * DEG_PER_SPEED_PER_S * dt     # degrees turned on the spot
        if self.turned > 30:                                    # facing somewhere new: a new wall
            self.front_mm = 200 + _rng.random() * 600
            self.turned = 0.0
        self.seen.append((self.pretend_t, self.front_mm))
        while len(self.seen) > 1 and self.seen[1][0] <= self.pretend_t - SENSOR_DELAY_S:
            self.seen.popleft()

    def late_front_mm(self):
        """What the distance sensor reports: where the wall WAS a moment ago."""
        return self.seen[0][1]


WORLD = _World()


def _wait(port):
    """Wait until this motor's run_for_... move is finished."""
    while port in WORLD.remaining:
        WORLD.update()
        time.sleep(0.01)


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
        WORLD.remaining.pop(self.port, None)
        WORLD.targets[self.port] = speed
        _say(f"Motor {self.port}: start({speed})")

    def stop(self):
        WORLD.update()
        WORLD.remaining.pop(self.port, None)
        WORLD.targets[self.port] = 0
        _say(f"Motor {self.port}: stop()")

    def run_for_degrees(self, degrees, speed=None, blocking=True):
        speed = abs(self.default_speed if speed is None else speed)
        _say(f"Motor {self.port}: run_for_degrees({degrees}, speed={speed})")
        sign = 1 if degrees >= 0 else -1
        really = degrees * (1 + _noise.uniform(-MOVE_ERROR, MOVE_ERROR))
        WORLD.update()
        WORLD.run_for(self.port, sign * speed, abs(really) / max(1, speed * 7.2))   # speed 50 ≈ 360°/s
        if blocking:
            _wait(self.port)
        self.position += round(really)

    def run_for_seconds(self, seconds, speed=None, blocking=True):
        speed = self.default_speed if speed is None else speed
        _say(f"Motor {self.port}: run_for_seconds({seconds}, speed={speed})")
        WORLD.update()
        WORLD.run_for(self.port, speed, seconds)
        self.position += int(speed * 7.2 * seconds)
        if blocking:
            _wait(self.port)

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
        d = WORLD.late_front_mm()
        if d > 5:                               # touching the wall reads a steady 0-5
            d = max(1, d + _noise.uniform(-SENSOR_NOISE_MM, SENSOR_NOISE_MM))
        d = round(d)
        return d if d < 2000 else -1


class ColorSensor:
    def __init__(self, port):
        self.port = port
        _say(f"Colour sensor plugged into port {port}")

    def _next(self):
        if WORLD.brick_there:
            return WORLD.brick_there
        name, rgb = WORLD.bricks[WORLD.brick % len(WORLD.bricks)]
        WORLD.brick += 1
        return name, rgb

    def get_color(self):
        return self._next()[0]

    def get_color_rgb(self):
        _name, rgb = self._next()
        return [max(0, min(255, c + _noise.randint(-15, 15))) for c in rgb]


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
