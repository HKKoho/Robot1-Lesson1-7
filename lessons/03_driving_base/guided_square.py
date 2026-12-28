"""
Lesson 3 · Guided version (Grade 5)

The car drives ONE side of the square. Fill in ✏️ to make it drive all four.
車子只行正方形的一條邊。填 ✏️ 令它行完四條邊。
"""

from buildhat import Motor

left = Motor("A")
right = Motor("B")

SIDES = 1             # ✏️ how many sides does a square have?   正方形有幾條邊？
DRIVE_DEGREES = 720   # ✏️ longer sides = bigger number   邊越長，數字越大
TURN_DEGREES = 200    # ✏️ too little turn? too much? adjust until it is 90°   轉得太少或太多？調到 90 度

for side in range(SIDES):
    print("Side", side + 1)
    left.run_for_degrees(-DRIVE_DEGREES, 40, blocking=False)    # drive forward
    right.run_for_degrees(DRIVE_DEGREES, 40)
    left.run_for_degrees(-TURN_DEGREES, 40, blocking=False)     # turn right
    right.run_for_degrees(-TURN_DEGREES, 40)

print("Done!  完成！")
