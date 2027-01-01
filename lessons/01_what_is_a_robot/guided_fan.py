"""
Lesson 1 · Guided version (Grade 5)

Change the numbers marked ✏️, then run:  robotlab lesson 1 --guided
PREDICT first: what will happen? Then run it and check.
改 ✏️ 的數字，然後執行。先預測會發生甚麼，再執行看看。
"""

from buildhat import Hat, Motor

ports = Hat().get()                 # ask the Build HAT what is plugged in   問 Build HAT 接了甚麼
for port in "ABCD":
    print("Port", port, "-", ports[port]["description"] or "nothing 沒有東西")

if ports["A"]["name"] != "Motor":
    raise SystemExit("Plug a motor into port A, then run again.  請把摩打接到接口 A，再執行。")

fan = Motor("A")

SPEED = 0        # ✏️ try 20, then 50, then 100. What about -50?   試試 20、50、100，-50 呢？
SECONDS = 3      # ✏️ how long should the fan spin?   風扇要轉多少秒？

if SPEED == 0:
    print("The fan will not move: change SPEED first!  風扇不會動：請先改 SPEED！")

fan.run_for_seconds(SECONDS, speed=SPEED)
print("Done!  完成！")
