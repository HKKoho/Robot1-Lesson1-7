"""
Lesson 2 · Hello, Python  —  Speed and degrees

Build: one motor on port A with a pointer (a beam) on it, so you can see the angle.
Run:   robotlab lesson 2

Big idea: a computer follows commands EXACTLY, in order, with numbers.
"""

from buildhat import Motor

motor = Motor("A")

print("One full turn: 360 degrees")
motor.run_for_degrees(360, speed=40)

print("Half a turn back: -180 degrees")
motor.run_for_degrees(-180, speed=40)

print("A quarter turn, very slowly")
motor.run_for_degrees(90, speed=10)

print("The motor has turned", motor.get_position(), "degrees in total")

# Challenge: make the pointer point at 12 o'clock, 3, 6 and 9 o'clock in order.
