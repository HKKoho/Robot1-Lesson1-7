"""
Lesson 5 · Seeing colour  —  Train the robot to know colours, then SCORE it (your first AI!)

Build: colour sensor on port D, pointing down at a brick.
       You need red, green, blue and yellow bricks, and some other colours too.
Run:   robotlab lesson 5            then follow the prompts

Big idea: the robot is not told rules like "red means R > 150".
It is shown EXAMPLES, and it guesses the colour whose examples are closest.
This is called "nearest neighbour", a simple kind of machine learning.
And when nothing is close, a safe robot says "I am not sure". It does not guess.

Experiment:
  1. PREDICT the score out of 20, then run and compare.
  2. Change EXAMPLES_PER_COLOUR to 1. Does the score drop?
  3. Change TOO_FAR to 500, so the robot never says "not sure". What does it call an orange brick?
     Then try 10. Is a robot that is never sure any use?
  4. Dim the lights and test again. Every guess is saved in my_runs/lesson05_scores.csv.
"""

import json
import math
import os
import random
import sys

from buildhat import ColorSensor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from scorecard import NOT_SURE, ScoreCard, put_brick  # noqa: E402

COLOURS = ["red", "green", "blue", "yellow"]
EXAMPLES_PER_COLOUR = 3
TESTS_PER_COLOUR = 4        # 4 tests x (4 colours + "other") = 20 bricks
TOO_FAR = 50                # a bigger difference than this means "I am not sure"
PREDICT_SCORE = 15          # how many of the 20 will it get right?
SAVE_TO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "my_colours.json")

eye = ColorSensor("D")


def train():
    examples = []
    for colour in COLOURS:
        for n in range(EXAMPLES_PER_COLOUR):
            put_brick(colour, f"Put a {colour.upper()} brick under the sensor ({n + 1}/{EXAMPLES_PER_COLOUR}).")
            rgb = eye.get_color_rgb()[:3]
            examples.append({"colour": colour, "rgb": rgb})
            print("   saw", rgb)
    with open(SAVE_TO, "w") as f:
        json.dump(examples, f, indent=1)
    print(f"Trained on {len(examples)} examples, saved to my_colours.json")
    return examples


def guess(rgb, examples):
    """Find the closest example. If even that one is far away, admit it: not sure."""
    best = min(examples, key=lambda ex: math.dist(rgb, ex["rgb"]))
    how_far = round(math.dist(rgb, best["rgb"]))
    return (best["colour"] if how_far <= TOO_FAR else NOT_SURE), how_far


examples = train()

print("\nNow the test! OTHER means any brick with a colour you did NOT teach.")
card = ScoreCard(5, f"examples={EXAMPLES_PER_COLOUR} too_far={TOO_FAR}")
bricks = (COLOURS + ["other"]) * TESTS_PER_COLOUR
random.shuffle(bricks)                      # a surprise order, so the test is fair
for n, real in enumerate(bricks, start=1):
    put_brick(real, f"{n}/{len(bricks)}: put a brick under the sensor: {real.upper()}.")
    answer, how_far = guess(eye.get_color_rgb()[:3], examples)
    # for a colour it never learned, "not sure" is the right answer
    score = card.add(real, answer, how_sure=f"difference {how_far}",
                     right_answer=NOT_SURE if real == "other" else None)
    print(f"   I say: {answer.upper()}  (difference {how_far}, smaller = surer)  {score}")

card.report()
print(f"You predicted {PREDICT_SCORE} right.")
