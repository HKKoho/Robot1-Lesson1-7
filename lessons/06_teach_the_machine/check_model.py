"""
Lesson 6 · Teach the machine  —  Test YOUR model before it drives anything

After you have trained and exported your Teachable Machine model (see README.md),
this shows what the robot's AI eye sees. No motors move.

Run:  robotlab lesson 6            watch what it sees, live
      robotlab lesson 6 --score    give it a test and count right and wrong
      add --sim for no camera (live: type signs instead; score: a pretend model)

Experiment:
  1. Score it with someone who WAS in the training photos.
  2. Score it with someone who was NOT. Did it learn the sign, or only the person?
  3. Find the weakest sign. Add photos of it, train again, and compare the scores.
  4. Dim the lights, or stand far away. What fools it?
Better examples fix it, not more code. Scores are saved in my_runs/lesson06_scores.csv.
"""

import os
import random
import sys
import time

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from aieye import AIEye  # noqa: E402
from scorecard import NOT_SURE, ScoreCard  # noqa: E402

SCORE = "--score" in sys.argv     # in the browser: change this to  SCORE = True
SIGNS = ["forward", "stop", "left", "right", "nothing"]
TESTS_PER_SIGN = 4                # 4 tests x 5 signs = 20
SURE_ENOUGH = 0.80                # the same line lesson 7 uses before it moves the car


def ask(prompt):
    if eye.sim:
        print(prompt)
        return ""
    return input(prompt + " ").strip().lower()


def score_test(new_person):
    """Ask for each sign in a surprise order and count right, wrong and not sure."""
    card = ScoreCard(6, "new person" if new_person else "person in the photos")
    print(f"\n== Testing: {card.test} ==  A partner presses Enter while you hold the sign.")
    signs = SIGNS * TESTS_PER_SIGN
    random.shuffle(signs)
    try:
        for n, real in enumerate(signs, start=1):
            ask(f"{n}/{len(signs)}: show {real.upper()}, hold it, then press Enter.")
            sign, confidence = eye.look_at(real, new_person)
            answer = sign if confidence >= SURE_ENOUGH else NOT_SURE
            score = card.add(real, answer, how_sure=f"{sign} {confidence:.0%}")
            print(f"   I see: {sign} ({confidence:.0%} sure)  {score}")
    except KeyboardInterrupt:
        print("\nStopped early.")
    card.report()


eye = AIEye()
if SCORE:
    try:
        if eye.sim:                         # the pretend model shows both tests, one after the other
            score_test(new_person=False)
            score_test(new_person=True)
        else:
            score_test(new_person=ask("Was this person in the training photos? (y/n)").startswith("n"))
    finally:
        eye.close()
    sys.exit()

print("Show your hand signs to the camera. Ctrl+C to finish.\n")
try:
    while True:
        sign, confidence = eye.see()
        if sign == "quit":
            break
        bar = "█" * int(confidence * 20)
        print(f"  {sign:<10} {confidence:4.0%}  {bar}")
        time.sleep(0.3)
except KeyboardInterrupt:
    pass
finally:
    eye.close()
