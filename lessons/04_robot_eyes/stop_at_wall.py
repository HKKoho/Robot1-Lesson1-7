"""
Lesson 4 · Robot eyes  —  How much room does your robot need to stop?

Build: the lesson 3 car, plus the distance sensor on port C (facing forward).
       Optional: the force sensor on port D, as a bump backup.
Run:   robotlab lesson 4          (put the car back at the same start line each time)

Big idea: SENSE → THINK → ACT → MEASURE.
  Sense: read the distance.   Think: is the wall too close?   Act: stop the motors.
  Measure: where did the car REALLY end up? A moving car cannot stop instantly.

Experiment:
  1. Write your prediction in PREDICT_MM, then run.
  2. Run the SAME numbers five times. Is the result the same every time?
  3. Change only SPEED (20, 40, 80) and do five runs of each.
  4. Open my_runs/lesson04.csv and draw a graph: SPEED against room needed (STOP_MM - result).
(The real sensor is not reliable closer than about 5 cm: use a ruler there.)
Challenge: use your graph to choose the smallest STOP_MM that never touches the wall.

Why a backup? The distance sensor can miss something thin, angled, or too
close to focus on, and returns -1 ("sees nothing"). The force sensor only
reports "pressed" when something really touches it. And if both miss the
wall, MAX_SECONDS stops the car: a limit that needs no sensor at all.
"""

import os
import sys
import time

from buildhat import DistanceSensor, ForceSensor, Motor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from runlog import log_run  # noqa: E402

STOP_MM = 150        # say "stop" when the wall is closer than 15 cm
SPEED = 40
PREDICT_MM = 150     # how far from the wall will the car END UP?
MAX_SECONDS = 10     # never drive longer than this

left = Motor("A")
right = Motor("B")
eye = DistanceSensor("C")
try:
    bump = ForceSensor("D")
except Exception:           # no force sensor on port D: carry on without the backup
    bump = None
    print("No force sensor on port D, so there is no bump backup. Watch the car!")

start_time = time.monotonic()
left.start(-SPEED)          # wheels face opposite ways
right.start(SPEED)
try:
    while True:
        d = eye.get_distance()          # millimetres, or -1 when it sees nothing
        if 0 < d < STOP_MM:
            why = "distance sensor"
            break
        if bump and bump.is_pressed():
            why = "bump sensor"
            break
        if time.monotonic() - start_time > MAX_SECONDS:
            why = "time limit"
            break
finally:
    left.stop()                         # always stop, even after Ctrl+C or an error
    right.stop()

print("Stopped by the", why, "- last reading", d, "mm")

time.sleep(1)                           # let the car come to rest, then MEASURE
result = eye.get_distance()
if result < 0:
    print("The sensor sees nothing now, so this run has no result.")
    result = None
else:
    print(f"Ended up {result} mm from the wall. You predicted {PREDICT_MM} mm.")
    if why == "distance sensor" and result > 0:
        print(f"Room needed to stop: {STOP_MM - result} mm")
    elif result == 0:
        print("It reached the wall! This speed needs a bigger STOP_MM.")

log_run(4, {"SPEED": SPEED, "STOP_MM": STOP_MM}, PREDICT_MM, result, note=why)
