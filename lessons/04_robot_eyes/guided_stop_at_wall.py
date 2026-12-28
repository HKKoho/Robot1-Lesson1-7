"""
Lesson 4 · Guided version (Grade 5)

The robot must stop before the wall. Fill in ✏️ and PREDICT where it will stop.
機械人要在撞牆前停下。填 ✏️，並預測它會停在哪裏。
"""

from buildhat import DistanceSensor, ForceSensor, Motor

left = Motor("A")
right = Motor("B")
eye = DistanceSensor("C")
bump = ForceSensor("D")   # a backup: triggers only on real contact   後備感應器：真正碰到才會觸發

STOP_MM = 300     # ✏️ 300 mm = 30 cm. Try 200, then 100. How close dare you go?   300 毫米 = 30 厘米，試試 200、100
SPEED = 30        # ✏️ faster robots need a bigger STOP_MM. Why?   車越快，STOP_MM 要越大，為甚麼？

left.start(-SPEED)
right.start(SPEED)

while True:
    d = eye.get_distance()
    if 0 < d < STOP_MM:              # THINK: is the wall too close?   思考：牆太近嗎？
        left.stop()                  # ACT   行動
        right.stop()
        print("Stopped", d, "mm from the wall  停在離牆", d, "毫米")
        break
    if bump.is_pressed():            # THINK: did we touch it anyway?   思考：有沒有真的碰到？
        left.stop()
        right.stop()
        print("Bump backup caught it!  後備感應器救了一命！")
        break
