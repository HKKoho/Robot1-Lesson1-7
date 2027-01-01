"""Settings for your robot. Measure YOUR wheels and robot, then change these.

This is a trimmed config.py — only what lessons 1-7 and `robotlab check`
actually read. The full course's config.py (robot-ai-one-junior) has more
keys for later lessons (voice, the C30D chassis, the AI planner); add them
back here only if you bring those lessons into this repo too.
"""

# Which Build HAT port each part is plugged into ("A".."D"), or None if not fitted.
PORTS = {
    "left": "A",
    "right": "B",
    "distance": "C",
    # Port D changes with the lesson: force sensor (4, optional), colour sensor (5).
    # Leave these as None and `robotlab check` just tells you what is on port D.
    # Set one to "D" if that part always stays on your robot.
    "force": None,
    "gripper": None,
    "colour": None,
}
