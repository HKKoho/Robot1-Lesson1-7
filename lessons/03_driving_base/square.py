"""
Lesson 3 · Driving base  —  Drive a square

Build: a two-wheel car. Left wheel motor on port A, right wheel motor on port B.
       The motors face opposite ways, so the left one turns backwards to go forward.
Run:   robotlab lesson 3

Big idea: a LOOP repeats steps. A square is "drive, turn" four times.
Challenge: park exactly where you started.

Experiment: make the gap smaller.
  1. Mark the start with tape. Predict the gap in PREDICT_MM, then run.
  2. Measure from the tape to the same spot on the car, in mm, and type it in.
  3. Change ONE number (start with TURN_DEGREES) and run again. Do this five times.
  4. Look at my_runs/lesson03.csv. Is the gap shrinking? Which change helped most?
"""

import os
import sys

from buildhat import Motor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from runlog import ask_gap, log_run  # noqa: E402

left = Motor("A")
right = Motor("B")

DRIVE_DEGREES = 720   # how far each side is (wheel degrees). Tune me!
TURN_DEGREES = 200    # wheel degrees for a 90° turn. Tune me!
SPEED = 40
PREDICT_MM = 100      # how far from the start will you park?


def drive_forward(degrees):
    left.run_for_degrees(-degrees, SPEED, blocking=False)
    right.run_for_degrees(degrees, SPEED)


def turn_right(degrees):
    left.run_for_degrees(-degrees, SPEED, blocking=False)
    right.run_for_degrees(-degrees, SPEED)


for side in range(4):
    print("Side", side + 1)
    drive_forward(DRIVE_DEGREES)
    turn_right(TURN_DEGREES)

print("Square done. Did you park where you started?")
gap = ask_gap("How many mm from the start tape?")       # MEASURE
if gap is not None:
    print(f"You predicted {PREDICT_MM} mm and got {gap} mm. Change one number and try again!")
log_run(3, {"DRIVE": DRIVE_DEGREES, "TURN": TURN_DEGREES, "SPEED": SPEED}, PREDICT_MM, gap)
