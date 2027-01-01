"""
Lesson 3 · Guided version (Grade 5)

The car drives ONE side of the square. Fill in ✏️ to make it drive all four.
車子只行正方形的一條邊。填 ✏️ 令它行完四條邊。
"""

import os
import sys

from buildhat import Motor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from runlog import ask_gap, log_run  # noqa: E402

left = Motor("A")
right = Motor("B")

SIDES = 1             # ✏️ how many sides does a square have?   正方形有幾條邊？
DRIVE_DEGREES = 720   # ✏️ longer sides = bigger number   邊越長，數字越大
TURN_DEGREES = 200    # ✏️ too little turn? too much? adjust until it is 90°   轉得太少或太多？調到 90 度
PREDICT_MM = 100      # ✏️ how far from the start will you park?   你預測停在離起點多遠？

for side in range(SIDES):
    print("Side", side + 1)
    left.run_for_degrees(-DRIVE_DEGREES, 40, blocking=False)    # drive forward
    right.run_for_degrees(DRIVE_DEGREES, 40)
    left.run_for_degrees(-TURN_DEGREES, 40, blocking=False)     # turn right
    right.run_for_degrees(-TURN_DEGREES, 40)

print("Done!  完成！")
gap = ask_gap("How many mm from the start?  離起點多少毫米？")      # MEASURE   量度
log_run(3, {"SIDES": SIDES, "DRIVE": DRIVE_DEGREES, "TURN": TURN_DEGREES}, PREDICT_MM, gap)
print("Now change ONE number and try again.  現在只改一個數字，再試一次。")
