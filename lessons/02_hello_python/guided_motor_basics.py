"""
Lesson 2 · Guided version (Grade 5)

Fill in the ✏️ numbers. PREDICT where the pointer will end up before you run it.
填 ✏️ 的數字。執行前先預測指針會停在哪裏。
"""

import os
import sys

from buildhat import Motor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from runlog import log_run  # noqa: E402

FIRST_TURN = 360     # ✏️ degrees: 360 is one full turn   角度：360 是一個圈
SECOND_TURN = 0      # ✏️ try -180. What does the minus sign do?   試試 -180，負號有甚麼作用？
SPEED = 40           # ✏️ 1 is very slow, 100 is fastest   1 最慢，100 最快
PREDICT_DEGREES = 0  # ✏️ add the two turns: where will the pointer end?   把兩個角度加起來：指針會停在哪裏？

motor = Motor("A")
start = motor.get_position()     # remember where the pointer began   記住指針的起點

motor.run_for_degrees(FIRST_TURN, speed=SPEED)
motor.run_for_degrees(SECOND_TURN, speed=SPEED)

result = motor.get_position() - start      # MEASURE   量度
print(f"Predicted {PREDICT_DEGREES}, got {result} degrees.  預測 {PREDICT_DEGREES} 度，實際 {result} 度。")

log_run(2, {"FIRST": FIRST_TURN, "SECOND": SECOND_TURN, "SPEED": SPEED}, PREDICT_DEGREES, result, unit="degrees")
