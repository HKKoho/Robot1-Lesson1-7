"""
Lesson 4 · Robot eyes  —  Stop before you hit the wall

Build: the lesson 3 car, plus the distance sensor on port C (facing forward)
       and the force sensor on port D, as a bump backup.
Run:   robotlab lesson 4

Big idea: SENSE → THINK → ACT.
  Sense: read the distance.   Think: is the wall too close?   Act: stop the motors.
Challenge: stop as close to the wall as you can WITHOUT touching it.

Why two sensors? The distance sensor can miss something thin, angled, or
too close to focus on, and returns -1 ("sees nothing") in those cases.
The force sensor can't be fooled that way -- it only ever reports "pressed"
when something is actually touching it. One sensor plans ahead; the other
is the safety net if the plan was wrong. Real robots almost always have
a backup like this for anything safety-critical.
"""

from buildhat import DistanceSensor, ForceSensor, Motor

left = Motor("A")
right = Motor("B")
eye = DistanceSensor("C")
bump = ForceSensor("D")

STOP_MM = 150     # stop when the wall is closer than 15 cm
SPEED = 40

left.start(-SPEED)      # wheels face opposite ways
right.start(SPEED)

while True:
    d = eye.get_distance()          # millimetres, or -1 when it sees nothing
    if 0 < d < STOP_MM:
        left.stop()
        right.stop()
        print("Wall at", d, "mm. Stopped!")
        break
    if bump.is_pressed():
        left.stop()
        right.stop()
        print("Bump sensor caught it -- the distance sensor missed this one!")
        break
