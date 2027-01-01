"""
The robot's notebook: one line in a CSV file for every run.

    from runlog import log_run
    log_run(4, {"SPEED": 40, "STOP_MM": 150}, predicted=150, result=131)

It works out the error (result - predicted), saves the run in
my_runs/lesson04.csv, and prints a summary of all runs with the SAME settings.
Open the CSV in any spreadsheet to draw a graph.

Pretend-robot runs and real-robot runs are kept apart in the summary: numbers
from the pretend room say nothing exact about your real robot.
"""

import csv
import os
import sys
import time

# realpath: the Robot Lab runs programs in a temporary folder that links here,
# and the notebook must outlive that folder
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.realpath(__file__)), "..", ".."))
FOLDER = os.path.join(REPO, "my_runs")
COLUMNS = ["time", "robot", "settings", "predicted_mm", "result_mm", "error_mm", "note"]


def _which_robot():
    return "pretend" if hasattr(sys.modules.get("buildhat"), "WORLD") else "real"


def log_run(lesson, settings, predicted, result, note=""):
    """Save one run. result=None means it could not be measured."""
    row = {
        "time": time.strftime("%Y-%m-%d %H:%M:%S"),
        "robot": _which_robot(),
        "settings": " ".join(f"{name}={value}" for name, value in settings.items()),
        "predicted_mm": predicted,
        "result_mm": "" if result is None else result,
        "error_mm": "" if result is None else result - predicted,
        "note": note,
    }
    path = os.path.join(FOLDER, f"lesson{lesson:02d}.csv")
    try:
        os.makedirs(FOLDER, exist_ok=True)
        is_new = not os.path.exists(path)
        with open(path, "a", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, COLUMNS)
            if is_new:
                writer.writeheader()
            writer.writerow(row)
        with open(path, newline="", encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
    except OSError as e:
        print(f"Could not save this run ({e.strerror}). Write it down on paper!")
        return

    same = [r for r in rows if (r["robot"], r["settings"]) == (row["robot"], row["settings"])]
    results = [float(r["result_mm"]) for r in same if r["result_mm"]]
    print(f"Saved run {len(same)} with {row['settings']} ({row['robot']} robot) in my_runs/{os.path.basename(path)}")
    if len(results) > 1:
        print(f"   {len(results)} measured runs: average {sum(results) / len(results):.0f} mm, "
              f"lowest {min(results):.0f}, highest {max(results):.0f}")
