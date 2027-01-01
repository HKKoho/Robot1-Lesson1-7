"""
Lesson 1 · What is a robot?  —  A spinning fan

Build: one motor on port A with a LEGO propeller or beam on it.
Run:   robotlab lesson 1          (or: robotlab lesson 1 --sim)

Big idea: a robot SENSES, THINKS and ACTS. Today it only acts.
First it tells you what is plugged in: good code ASKS what is there, it does not guess.
Try it: PREDICT what each port will say. Then unplug the motor and run again.
Question: is a fan a robot? What would it need to sense?
"""

from buildhat import Hat, Motor

ports = Hat().get()                 # ask the Build HAT what is plugged in
print("What is plugged into me?")
for port in "ABCD":
    print("  Port", port, "-", ports[port]["description"] or "nothing")

if ports["A"]["name"] != "Motor":
    raise SystemExit("I need a motor on port A for the fan. Plug one in and run again.")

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
