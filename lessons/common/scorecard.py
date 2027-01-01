"""
A score card for anything that guesses: lessons 5 and 6.

    card = ScoreCard(5, "first try")
    card.add(real="red", answer="red")          # right
    card.add(real="blue", answer=NOT_SURE)      # not sure: no harm done, but no help either
    card.report()

Every guess is saved in my_runs/lesson05_scores.csv, so you can compare today's
robot with yesterday's.
"""

import csv
import os
import sys
import time

from runlog import FOLDER, which_robot

NOT_SURE = "not sure"
COLUMNS = ["test_started", "robot", "test", "real", "answer", "score", "how_sure"]


def put_brick(colour, prompt):
    """Ask for a brick and wait for Enter. The pretend room puts the brick there itself."""
    world = getattr(sys.modules.get("buildhat"), "WORLD", None)
    if world is not None:
        print(prompt)
        world.put_brick(colour)
    else:
        input(prompt + " Then press Enter. ")


class ScoreCard:
    def __init__(self, lesson, test):
        self.path = os.path.join(FOLDER, f"lesson{lesson:02d}_scores.csv")
        self.test = test
        self.started = time.strftime("%Y-%m-%d %H:%M:%S")
        self.rows = []

    def add(self, real, answer, how_sure="", right_answer=None):
        """Score one guess. right_answer is for bricks the robot was never taught:
        there the right answer is NOT_SURE."""
        if answer == (right_answer or real):
            score = "right"
        elif answer == NOT_SURE:
            score = "not sure"
        else:
            score = "wrong"
        self.rows.append({"test_started": self.started, "robot": which_robot(), "test": self.test,
                          "real": real, "answer": answer, "score": score, "how_sure": how_sure})
        return score

    def report(self):
        """Print the score for each thing, find the weakest one, save, and compare with earlier tests."""
        if not self.rows:
            print("Nothing was tested, so there is no score.")
            return
        print(f"\n{'':10} right  wrong  not sure")
        weakest, lowest = None, 2.0
        for real in dict.fromkeys(r["real"] for r in self.rows):
            mine = [r for r in self.rows if r["real"] == real]
            count = {s: sum(r["score"] == s for r in mine) for s in ("right", "wrong", "not sure")}
            print(f"{real:10} {count['right']:>5}  {count['wrong']:>5}  {count['not sure']:>8}")
            if count["right"] / len(mine) < lowest:
                weakest, lowest = real, count["right"] / len(mine)
        print("Score:", _total(self.rows))
        if lowest < 1:
            mistakes = sorted({r["answer"] for r in self.rows if r["real"] == weakest and r["score"] != "right"})
            advice = ("It should have said it was not sure." if weakest == "other"
                      else "Give it better examples of this one.")
            print(f"Weakest: {weakest} (the robot said: {', '.join(mistakes)}). {advice}")
        self._save_and_compare()

    def _save_and_compare(self):
        try:
            os.makedirs(FOLDER, exist_ok=True)
            with open(self.path, "a", newline="", encoding="utf-8") as f:
                writer = csv.DictWriter(f, COLUMNS)
                if f.tell() == 0:
                    writer.writeheader()
                writer.writerows(self.rows)
            with open(self.path, newline="", encoding="utf-8") as f:
                saved = [r for r in csv.DictReader(f) if r["robot"] == which_robot()]
        except OSError as e:
            print(f"Could not save the score ({e.strerror}). Write it down on paper!")
            return
        tests = {}
        for r in saved:
            tests.setdefault((r["test_started"], r["test"]), []).append(r)
        print(f"Saved in my_runs/{os.path.basename(self.path)}")
        if len(tests) > 1:
            print("Your last tests:")
            for (started, test), rows in list(tests.items())[-5:]:
                print(f"   {started}  {test}: {_total(rows)}")


def _total(rows):
    count = [sum(r["score"] == s for r in rows) for s in ("right", "wrong", "not sure")]
    return f"{count[0]} out of {len(rows)} right, {count[1]} wrong, {count[2]} not sure"
