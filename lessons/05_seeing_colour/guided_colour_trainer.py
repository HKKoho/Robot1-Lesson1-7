"""
Lesson 5 · Guided version (Grade 5)

Teach the robot TWO colours, then give it a test. Then add more in ✏️ and see if it still works.
先教機械人兩種顏色，再考考它。然後在 ✏️ 加更多，看看它是否仍然認得。
"""

import math
import os
import random
import sys

from buildhat import ColorSensor

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from scorecard import NOT_SURE, ScoreCard, put_brick  # noqa: E402

COLOURS = ["red", "blue"]      # ✏️ add "green" and "yellow" when it works   成功後加入 "green" 和 "yellow"
TOO_FAR = 50                   # ✏️ try 500, then 10. When does it say "not sure"?   試試 500 和 10，它何時會說「不肯定」？
TESTS = 3                      # ✏️ tests for each colour   每種顏色考多少次

eye = ColorSensor("D")

examples = []
for colour in COLOURS:
    put_brick(colour, f"Show me a {colour} brick.  給我看一塊 {colour} 積木。")
    examples.append((colour, eye.get_color_rgb()[:3]))

card = ScoreCard(5, f"guided colours={len(COLOURS)} too_far={TOO_FAR}")
bricks = (COLOURS + ["other"]) * TESTS       # other = a colour you did NOT teach   other = 沒有教過的顏色
random.shuffle(bricks)
for real in bricks:
    put_brick(real, f"Test! Put this brick: {real}.  考試！請放積木：{real}。")
    seen = eye.get_color_rgb()[:3]
    answer, example = min(examples, key=lambda ex: math.dist(seen, ex[1]))
    if math.dist(seen, example) > TOO_FAR:   # nothing is close: admit it   沒有相近的例子：老實說不肯定
        answer = NOT_SURE
    print("   I say  我說：", answer)
    card.add(real, answer, right_answer=NOT_SURE if real == "other" else None)

card.report()      # right / wrong / not sure   答對 / 答錯 / 不肯定
