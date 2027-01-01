"""
Lesson 7 · AI driver  —  The car obeys your hand signs

Build: the lesson 3 car (A = left wheel, B = right wheel) with the Pi camera facing you.
Needs: your lesson 6 model in models/gestures/.
Run:   robotlab lesson 7          (or --sim to type signs)

Big idea: AI inside a robot.
  The AI only NAMES what it sees ("stop", 94% sure).
  YOUR CODE decides what to do about it, and only when the AI is sure enough.
"""

import os
import sys

from buildhat import Motor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from aieye import AIEye  # noqa: E402

left = Motor("A")
right = Motor("B")
eye = AIEye()

SURE_ENOUGH = 0.80      # only act when the AI is at least 80% sure
SPEED = 30


def act(sign):
    if sign == "forward":
        left.start(-SPEED)
        right.start(SPEED)
    elif sign == "left":
        left.start(SPEED)
        right.start(SPEED)
    elif sign == "right":
        left.start(-SPEED)
        right.start(-SPEED)
    else:                     # "stop", "nothing", or anything we don't know
        left.stop()
        right.stop()


print("Show a sign: forward, left, right, stop.  Ctrl+C to quit.")
last = None
try:
    while True:
        sign, confidence = eye.see()
        if sign == "quit":
            break
        if sign == "stop":                  # stopping is always allowed, even when unsure
            act("stop")
            last = "stop"
        elif confidence >= SURE_ENOUGH and sign != last:
            print(f"  {sign} ({confidence:.0%} sure)")
            act(sign)
            last = sign                     # remember only signs we ACTED on, not unsure guesses
finally:
    act("stop")
    eye.close()
    print("Motors stopped.")
