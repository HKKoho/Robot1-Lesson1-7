"""
Lesson 5 · Seeing colour  —  Train the robot to know colours (your first AI!)

Build: colour sensor on port D, pointing down at a brick.
Run:   robotlab lesson 5            then follow the prompts
       robotlab lesson 5 --demo     fully automatic, for a quick look

Big idea: the robot is not told rules like "red means R > 150".
It is shown EXAMPLES, and it guesses the colour whose examples are closest.
This is called "nearest neighbour", a simple kind of machine learning.

Questions: what happens with only one example per colour? With bad lighting?
"""

import json
import math
import os
import sys

from buildhat import ColorSensor

eye = ColorSensor("D")
COLOURS = ["red", "green", "blue", "yellow"]
EXAMPLES_PER_COLOUR = 3
SAVE_TO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "my_colours.json")
DEMO = "--demo" in sys.argv


def ask(prompt):
    if DEMO:
        print(prompt)
        return ""
    return input(prompt)


def train():
    examples = []
    for colour in COLOURS:
        for n in range(EXAMPLES_PER_COLOUR):
            ask(f"Put a {colour.upper()} brick under the sensor, then press Enter ({n + 1}/{EXAMPLES_PER_COLOUR}) ")
            rgb = eye.get_color_rgb()[:3]
            examples.append({"colour": colour, "rgb": rgb})
            print("   saw", rgb)
    with open(SAVE_TO, "w") as f:
        json.dump(examples, f, indent=1)
    print(f"Trained on {len(examples)} examples, saved to my_colours.json")
    return examples


def guess(rgb, examples):
    """Find the example whose colour numbers are closest to what the sensor sees."""
    best = min(examples, key=lambda ex: math.dist(rgb, ex["rgb"]))
    return best["colour"], round(math.dist(rgb, best["rgb"]))


examples = train()
print("\nNow test it! Put any brick under the sensor.")
for _ in range(4):
    ask("Press Enter to guess ")
    rgb = eye.get_color_rgb()[:3]
    colour, how_far = guess(rgb, examples)
    print(f"   I think it is {colour.upper()}  (difference {how_far}, smaller = surer)")
