"""
Lesson 1 · What is a robot?  —  A spinning fan

Build: one motor on port A with a LEGO propeller or beam on it.
Run:   robotlab lesson 1          (or: robotlab lesson 1 --sim)

Big idea: a robot SENSES, THINKS and ACTS. Today it only acts.
Question: is a fan a robot? What would it need to sense?
"""

from buildhat import Motor

fan = Motor("A")

print("Slow...")
fan.run_for_seconds(2, speed=20)

print("Medium...")
fan.run_for_seconds(2, speed=50)

print("Fast!")
fan.run_for_seconds(2, speed=100)

print("Other way!")
fan.run_for_seconds(2, speed=-50)

print("Done. Is this a robot yet?")
