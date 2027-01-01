"""
Lesson 2 · Hello, Python  —  Speed and degrees

Build: one motor on port A with a pointer (a beam) on it, so you can see the angle.
Run:   robotlab lesson 2

Big idea: a computer follows commands EXACTLY, in order, with numbers.
But does the MOTOR land exactly? Predict, run, measure, and find the error.

Experiment:
  1. Add up the three moves below. Write your prediction in PREDICT_DEGREES, then run.
  2. Run it five times. Is the error always the same?
  3. Change SPEED to 100 and do five more. Is a faster motor less exact?
Every run is saved in my_runs/lesson02.csv.
"""

import os
import sys

from buildhat import Motor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from runlog import log_run  # noqa: E402

PREDICT_DEGREES = 0     # change me! Where will the pointer end, in degrees from its start?
SPEED = 40

motor = Motor("A")
start = motor.get_position()        # the motor may not start at 0, so remember where it was

print("One full turn: 360 degrees")
motor.run_for_degrees(360, speed=SPEED)

print("Half a turn back: -180 degrees")
motor.run_for_degrees(-180, speed=SPEED)

print("A quarter turn, very slowly")
motor.run_for_degrees(90, speed=10)

result = motor.get_position() - start       # MEASURE with the motor's own angle sensor
print("The pointer ended", result, "degrees from its start. You predicted", PREDICT_DEGREES)
print("Error:", result - PREDICT_DEGREES, "degrees")
log_run(2, {"SPEED": SPEED}, PREDICT_DEGREES, result, unit="degrees")

# Challenge: make the pointer point at 12 o'clock, 3, 6 and 9 o'clock in order.
