"""
Lesson 5 · Guided version (Grade 5)

Teach the robot TWO colours first. Then add more in ✏️ and see if it still works.
先教機械人兩種顏色，再在 ✏️ 加更多，看看它是否仍然認得。
"""

import math

from buildhat import ColorSensor

eye = ColorSensor("D")
COLOURS = ["red", "blue"]      # ✏️ add "green" and "yellow" when it works   成功後加入 "green" 和 "yellow"

examples = []
for colour in COLOURS:
    input(f"Show me a {colour} brick and press Enter  給我看一塊 {colour} 積木，然後按 Enter ")
    examples.append((colour, eye.get_color_rgb()[:3]))

while True:
    if input("Press Enter to guess, or type q to stop  按 Enter 猜，輸入 q 停止 ") == "q":
        break
    seen = eye.get_color_rgb()[:3]
    colour, _rgb = min(examples, key=lambda ex: math.dist(seen, ex[1]))
    print("I think it is", colour, " 我覺得是", colour)
