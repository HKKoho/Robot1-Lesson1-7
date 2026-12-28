"""
Lesson 2 · Guided version (Grade 5)

Fill in the ✏️ numbers. PREDICT where the pointer will end up before you run it.
填 ✏️ 的數字。執行前先預測指針會停在哪裏。
"""

from buildhat import Motor

motor = Motor("A")

FIRST_TURN = 360     # ✏️ degrees: 360 is one full turn   角度：360 是一個圈
SECOND_TURN = 0      # ✏️ try -180. What does the minus sign do?   試試 -180，負號有甚麼作用？
SPEED = 40           # ✏️ 1 is very slow, 100 is fastest   1 最慢，100 最快

motor.run_for_degrees(FIRST_TURN, speed=SPEED)
motor.run_for_degrees(SECOND_TURN, speed=SPEED)

print("Total degrees turned:", motor.get_position())
print("Was your prediction right?  你預測對了嗎？")
