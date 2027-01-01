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
COLUMNS = ["time", "robot", "settings", "predicted", "result", "error", "unit", "note"]


def which_robot():
    pretend = (hasattr(sys.modules.get("buildhat"), "WORLD") or "--sim" in sys.argv
               or os.environ.get("ROBOTLAB_SIM") == "1")
    return "pretend" if pretend else "real"


def ask_gap(prompt):
    """Ask for a ruler measurement in mm. The pretend room measures it for you.
    Returns None if nothing (or not a number) was typed."""
    world = getattr(sys.modules.get("buildhat"), "WORLD", None)
    if world is not None:
        gap = world.start_from()
        print(f"{prompt} The pretend ruler says {gap}")
        return gap
    try:
        return round(float(input(prompt + " ")))
    except (ValueError, EOFError):
        print("No number typed, so this run has no result.")
        return None


def log_run(lesson, settings, predicted, result, note="", unit="mm"):
    """Save one run. result=None means it could not be measured."""
    row = {
        "time": time.strftime("%Y-%m-%d %H:%M:%S"),
        "robot": which_robot(),
        "settings": " ".join(f"{name}={value}" for name, value in settings.items()),
        "predicted": predicted,
        "result": "" if result is None else result,
        "error": "" if result is None else result - predicted,
        "unit": unit,
        "note": note,
    }
    path = os.path.join(FOLDER, f"lesson{lesson:02d}.csv")
    try:
        os.makedirs(FOLDER, exist_ok=True)
        with open(path, "a", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, COLUMNS)
            if f.tell() == 0:              # a new file: column names first
                writer.writeheader()
            writer.writerow(row)
        with open(path, newline="", encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
    except OSError as e:
        print(f"Could not save this run ({e.strerror}). Write it down on paper!")
        return

    same = [r for r in rows if (r["robot"], r["settings"]) == (row["robot"], row["settings"])]
    results = [float(r["result"]) for r in same if r["result"]]
    print(f"Saved run {len(same)} with {row['settings']} ({row['robot']} robot) in my_runs/{os.path.basename(path)}")
    if len(results) > 1:
        print(f"   {len(results)} measured runs: average {sum(results) / len(results):.0f} {unit}, "
              f"lowest {min(results):.0f}, highest {max(results):.0f}")
