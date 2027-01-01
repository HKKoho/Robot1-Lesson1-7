# The lessons

This repo has **lessons 1–7** of [robot-ai-one-junior](https://github.com/HKKoho/robot-ai-one-junior)'s full 16-lesson course, carried over to validate the whole Raspberry Pi 3 + Build HAT + camera setup on real hardware before folding any fixes back into the full course.

中文版：每課資料夾內的 `README.zh-Hant.md`。

Short Python programs that students read, predict, run and change. Most lessons have two versions:

- `name.py` — the full program (Grades 6–7)
- `guided_name.py` — fill in the ✏️ numbers (Grade 5)

| # | Lesson | Program | Big idea | AI thread |
|---|---|---|---|---|
| 1 | What is a robot? | `fan.py` | Sense, think, act | Spot the AI: which robots learn? |
| 2 | Hello, Python | `motor_basics.py` | Commands and numbers | An AI helper explains an error (teacher's screen) |
| 3 | Driving base | `square.py` | Sequences and loops | Rules: a robot only does what it's told |
| 4 | Robot eyes | `stop_at_wall.py` | Sensors and if/else | Sensor data: what the robot "sees", and why a second sensor as backup matters |
| 5 | Seeing colour | `colour_trainer.py` | Decisions with data | Train it: nearest neighbour on colour readings |
| 6 | Teach the machine | `check_model.py` + [README](06_teach_the_machine/README.md) | Data becomes a model | Teachable Machine hand signs |
| 7 | AI driver | `hand_sign_driver.py` | AI inside a robot | The AI names, the code decides |

## Wiring used by these lessons

| Port | Part |
|---|---|
| A | left wheel motor (or the fan in lessons 1–2) |
| B | right wheel motor |
| C | distance sensor, facing forward |
| D | force sensor (lesson 4, optional bump backup), colour sensor (lesson 5), or a gripper motor |

Camera (lessons 6–7) connects to the Pi's own CSI port directly — it does not use any of the Build HAT's four ports.

## Running

| Where | How |
|---|---|
| Laptop, Robot Lab | pick the lesson, press **▶ Run on the pretend robot** |
| Robot | `robotlab lesson 4` · `robotlab lesson 4 --guided` |
| Robot, pretend mode | `robotlab lesson 4 --sim` |
| A student's own program | `robotlab mine`, then `robotlab run lesson04_stop_at_wall` |

## The run notebook

Lessons 2, 3 and 4 save every run in `my_runs/` (for example `my_runs/lesson04.csv`): settings, prediction, result and error. Run the same settings five times, then change one number. In lesson 3 you type in your ruler measurement, so on the real robot run it in the terminal (`robotlab lesson 3`): the browser's **Run on the real Pi** button cannot wait for you to type. Lessons 5 and 6 (`robotlab lesson 6 --score`) keep a score of right, wrong and "not sure" in `my_runs/`, and on the real robot they need the terminal for the same reason. Programs add a line with `log_run(...)` from `common/runlog.py`.

## The pretend robot

`sim/buildhat/` is a stand-in for the real `buildhat` library, so the same code runs on a laptop. In its pretend room, a wall starts 50 cm in front of the robot. Driving forward brings the wall closer, and turning faces a new wall. The distance reading is slightly late and the car needs time to brake, so a faster car stops closer to the wall. Those numbers are made up to show the idea, not measured from a real robot. It also tracks where the car is, so lesson 3 can report the gap from the start. In lesson 5 it puts the brick the program asks for under the colour sensor. The force sensor only reports "pressed" on genuine contact (`front_mm <= 5`), independent of whatever the distance sensor reads.

`common/aieye.py` is the camera + Teachable Machine model for lessons 6–7. In simulation, students type the sign instead, or a pretend model with made-up scores answers `lesson 6 --score`.
