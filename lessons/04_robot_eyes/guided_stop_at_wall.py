"""
Lesson 4 · Guided version (Grade 5)

The robot must stop before the wall. Fill in ✏️, PREDICT where it will end up, run, and compare.
機械人要在撞牆前停下。填 ✏️，預測它最後停在哪裏，執行，再比較。
Run the same numbers five times before you change one.   同一組數字先試五次，才改其中一個。
"""

import os
import sys
import time

from buildhat import DistanceSensor, ForceSensor, Motor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from runlog import log_run  # noqa: E402

STOP_MM = 300     # ✏️ 300 mm = 30 cm. Try 200, then 100. How close dare you go?   300 毫米 = 30 厘米，試試 200、100
SPEED = 30        # ✏️ faster robots need a bigger STOP_MM. Why?   車越快，STOP_MM 要越大，為甚麼？
PREDICT_MM = 300  # ✏️ how far from the wall will it END UP?   你預測它最後離牆多遠？
MAX_SECONDS = 10  # never drive longer than this   最多行這麼多秒

left = Motor("A")
right = Motor("B")
eye = DistanceSensor("C")
try:
    bump = ForceSensor("D")   # a backup: triggers only on real contact   後備感應器：真正碰到才會觸發
except Exception:
    bump = None               # no force sensor: carry on without it   沒有力量感應器也可以繼續

start_time = time.monotonic()
left.start(-SPEED)
right.start(SPEED)
try:
    while True:
        d = eye.get_distance()               # SENSE   感知
        if 0 < d < STOP_MM:                  # THINK: is the wall too close?   思考：牆太近嗎？
            why = "distance sensor"
            break
        if bump and bump.is_pressed():       # THINK: did we touch it anyway?   思考：有沒有真的碰到？
            why = "bump sensor"
            break
        if time.monotonic() - start_time > MAX_SECONDS:
            why = "time limit"
            break
finally:
    left.stop()                              # ACT   行動
    right.stop()

print("Stopped by the", why)
time.sleep(1)                                # wait until it is still, then MEASURE   等車停定，再量度
result = eye.get_distance()
if result < 0:
    print("The sensor sees nothing now: no result.  感應器看不到東西：沒有結果。")
    result = None
else:
    print(f"Predicted {PREDICT_MM} mm, got {result} mm.  預測 {PREDICT_MM} 毫米，實際 {result} 毫米。")

log_run(4, {"SPEED": SPEED, "STOP_MM": STOP_MM}, PREDICT_MM, result, note=why)
