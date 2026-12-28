"""
Lesson 3 · Driving base  —  Drive a square

Build: a two-wheel car. Left wheel motor on port A, right wheel motor on port B.
       The motors face opposite ways, so the left one turns backwards to go forward.
Run:   robotlab lesson 3

Big idea: a LOOP repeats steps. A square is "drive, turn" four times.
Challenge: park exactly where you started. Tune the two numbers below.
"""

from buildhat import Motor

left = Motor("A")
right = Motor("B")

DRIVE_DEGREES = 720   # how far each side is (wheel degrees). Tune me!
TURN_DEGREES = 200    # wheel degrees for a 90° turn. Tune me!
SPEED = 40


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
