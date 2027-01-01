"""
Lesson 7 · Guided version (Grade 5)

The car knows "forward" and "stop". Fill in ✏️ to teach it "left" and "right" too.
車子認得 "forward" 和 "stop"。填 ✏️ 教它 "left" 和 "right"。
"""

import os
import sys

from buildhat import Motor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from aieye import AIEye  # noqa: E402

left = Motor("A")
right = Motor("B")
eye = AIEye()
SURE_ENOUGH = 0.80   # ✏️ what happens if you change this to 0.3? To 0.99?   改成 0.3 或 0.99 會怎樣？

try:
    while True:
        sign, confidence = eye.see()
        if sign == "quit":
            break
        if sign == "stop":                # stopping is always allowed, even when unsure   「停」永遠有效，就算不肯定
            left.stop()
            right.stop()
        elif confidence < SURE_ENOUGH:
            continue                      # not sure: do nothing   不肯定：甚麼都不做
        elif sign == "forward":
            left.start(-30)
            right.start(30)
        # ✏️ add:  elif sign == "left":   both motors start(30)     加入左轉：兩個摩打 start(30)
        # ✏️ add:  elif sign == "right":  both motors start(-30)    加入右轉：兩個摩打 start(-30)
        else:
            left.stop()
            right.stop()
finally:
    left.stop()
    right.stop()
    eye.close()
