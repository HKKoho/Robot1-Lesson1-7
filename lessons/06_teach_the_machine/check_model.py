"""
Lesson 6 · Teach the machine  —  Test YOUR model before it drives anything

After you have trained and exported your Teachable Machine model (see README.md),
this shows what the robot's AI eye sees. No motors move.

Run:  robotlab lesson 6          (camera on the Pi)
      robotlab lesson 6 --sim    (type signs instead)

Experiments:
  - Try someone else's hand. Does it still work?
  - Dim the lights. What happens to the confidence?
  - Stand far away. Then very close.
Write down what fooled your model. Better examples fix it, not more code.
"""

import os
import sys
import time

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "common"))
from aieye import AIEye  # noqa: E402

eye = AIEye()
print("Show your hand signs to the camera. Ctrl+C to finish.\n")
try:
    while True:
        sign, confidence = eye.see()
        if sign == "quit":
            break
        bar = "█" * int(confidence * 20)
        print(f"  {sign:<10} {confidence:4.0%}  {bar}")
        time.sleep(0.3)
except KeyboardInterrupt:
    pass
finally:
    eye.close()
