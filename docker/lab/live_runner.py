"""Bootstrap for "Run on the real Pi" (the Live Robot view in the Robot Lab web app).

Run as:  live_runner.py <path-to-student-main.py>

This is the ONE process that ends up owning the real Build HAT + camera for
this run -- exactly as if the student had typed `robotlab lesson N` on the
Pi's own terminal. It does not talk to a second process for hardware, so
there is no port-contention risk between "what the web UI shows" and "what
is actually plugged in": they are the same buildhat.Motor / DistanceSensor /
AIEye objects.

It works by monkeypatching a few buildhat/aieye methods, BEFORE exec'ing the
student's lesson file unchanged, to additionally print one line of JSON per
event, prefixed "##LIVE##", to stdout:

    ##LIVE## {"type": "motor", "port": "A", "position": 340, "speed": 30}
    ##LIVE## {"type": "distance", "port": "C", "mm": 182}
    ##LIVE## {"type": "camera", "sign": "forward", "confidence": 0.93, "frame": "data:image/jpeg;base64,..."}

docker/lab/server.py's run_code_live() reads these lines and relays them to
the browser as they happen -- the actual Bits2Atoms loop: the student's code
(bits) moves a real motor or reads a real sensor (atoms), and that physical
result streams straight back into the browser (bits again), live.

Plain print() lines from the student's own code pass through unprefixed, so
the browser's console panel still shows normal program output too.
"""

import importlib.util
import json
import os
import sys
import threading
import time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)  # for frame_encode
sys.path.insert(0, REPO)  # for `rai1j` (aieye's real-camera path) and `buildhat`

_last_emit_lock = threading.Lock()


def _emit(obj):
    with _last_emit_lock:
        # Leading newline: a sensor reading often follows input() or a prompt
        # print() with no trailing "\n" yet (e.g. lesson 5's "Put a RED
        # brick... " then immediately get_color_rgb()). Without forcing a
        # fresh line here, that prompt text and our "##LIVE##" marker would
        # land on the same stdout line and fail the startswith() check below.
        print("\n##LIVE##" + json.dumps(obj), flush=True)


def _safe(fn, *a, **kw):
    try:
        return fn(*a, **kw)
    except Exception:
        return None


# ------------------------------------------------------------- buildhat
_tracked_motors = {}  # port -> Motor instance, for the background poll loop

if importlib.util.find_spec("buildhat") is None:
    _emit({"type": "error", "message": "buildhat library not installed on this machine"})
else:
    import buildhat

    _orig_motor_init = buildhat.Motor.__init__

    def _motor_init(self, port, *a, **kw):
        _orig_motor_init(self, port, *a, **kw)
        self._live_port = port
        _tracked_motors[port] = self

    buildhat.Motor.__init__ = _motor_init

    def _wrap_motor_method(name):
        orig = getattr(buildhat.Motor, name, None)
        if orig is None:
            return

        def wrapped(self, *a, **kw):
            result = orig(self, *a, **kw)
            _emit({
                "type": "motor",
                "port": getattr(self, "_live_port", "?"),
                "call": name,
                "position": _safe(self.get_position),
                "speed": _safe(self.get_speed),
            })
            return result

        setattr(buildhat.Motor, name, wrapped)

    for _m in ("start", "stop", "run_for_seconds", "run_for_degrees", "run_to_position"):
        _wrap_motor_method(_m)

    def _poll_motors():
        while True:
            for port, motor in list(_tracked_motors.items()):
                pos = _safe(motor.get_position)
                spd = _safe(motor.get_speed)
                if pos is not None:
                    _emit({"type": "motor", "port": port, "call": "poll", "position": pos, "speed": spd})
            time.sleep(0.15)

    threading.Thread(target=_poll_motors, daemon=True).start()

    def _wrap_sensor(cls_name, method_name, event_type, field_name):
        cls = getattr(buildhat, cls_name, None)
        if cls is None:
            return
        orig_init = cls.__init__

        def _init(self, port, *a, **kw):
            orig_init(self, port, *a, **kw)
            self._live_port = port

        cls.__init__ = _init

        orig_method = getattr(cls, method_name, None)
        if orig_method is None:
            return

        def _method(self, *a, **kw):
            value = orig_method(self, *a, **kw)
            _emit({"type": event_type, "port": getattr(self, "_live_port", "?"), field_name: value})
            return value

        setattr(cls, method_name, _method)

    _wrap_sensor("DistanceSensor", "get_distance", "distance", "mm")
    _wrap_sensor("ForceSensor", "is_pressed", "force", "pressed")
    _wrap_sensor("ColorSensor", "get_color_rgb", "colour", "rgb")

# ------------------------------------------------------------------ aieye
_last_frame_emit = 0.0
_FRAME_MIN_INTERVAL = 0.25  # seconds; caps bandwidth regardless of model speed

try:
    sys.path.insert(0, os.path.join(REPO, "lessons", "common"))
    import aieye

    _orig_see = aieye.AIEye.see

    def _see(self):
        global _last_frame_emit
        sign, confidence = _orig_see(self)
        now = time.monotonic()
        frame = getattr(self, "last_frame", None)
        if frame is not None and now - _last_frame_emit >= _FRAME_MIN_INTERVAL:
            _last_frame_emit = now
            from frame_encode import encode_frame

            _emit({"type": "camera", "sign": sign, "confidence": confidence, "frame": _safe(encode_frame, frame)})
        else:
            _emit({"type": "camera", "sign": sign, "confidence": confidence})
        return sign, confidence

    aieye.AIEye.see = _see
except ImportError:
    pass  # lessons 1-5 don't use the camera; nothing to patch


# -------------------------------------------------------------------- run
def main():
    if len(sys.argv) < 2:
        _emit({"type": "error", "message": "live_runner.py needs a file to run"})
        sys.exit(1)
    path = sys.argv[1]
    source = open(path, encoding="utf-8").read()
    _emit({"type": "start"})
    glb = {"__name__": "__main__", "__file__": path}
    exec(compile(source, path, "exec"), glb)


if __name__ == "__main__":
    main()
