"""
Reinforcement learning for lessons 8 and 9: Q-learning with a table.

The job: drive towards a wall and STOP as close as you can WITHOUT touching it.
Nobody tells the robot the rule. It tries, gets points (rewards), and slowly learns.

  state    how far the wall is, in 4 cm steps (0 = 0–4 cm, 1 = 4–8 cm, … 15 = 60 cm or more)
  actions  fast, slow, stop, back
  reward   + for stopping close, − for every cm too far, −1 per move, a big − for a crash
  Q-table  one score for every (state, action): "how good is this action here?"

Pure Python, no libraries: runs on a laptop, in the Robot Lab, and on a Raspberry Pi.
"""

import json
import random
from dataclasses import asdict, dataclass

ACTIONS = ["fast", "slow", "stop", "back"]
BUCKET_CM = 4
N_STATES = 16
MOVE_CM = {"fast": 6.0, "slow": 2.0, "stop": 0.0, "back": -3.0}   # how far each action drives the pretend robot
MAX_STEPS = 40


def state_of(cm: float) -> int:
    """Distance in cm → state number 0..15."""
    return max(0, min(N_STATES - 1, int(cm // BUCKET_CM)))


def state_label(s: int) -> str:
    return f"{s * BUCKET_CM}+ cm" if s == N_STATES - 1 else f"{s * BUCKET_CM}–{(s + 1) * BUCKET_CM} cm"


@dataclass
class Rewards:
    crash: float = -100.0      # touching the wall
    stop_close: float = 100.0  # stopping right at the wall (0 cm)
    per_cm: float = 4.0        # points lost for every cm between the robot and the wall when it stops
    step: float = 1.0          # points lost for every move (so it doesn't dawdle)

    def for_stop(self, cm: float) -> float:
        return self.stop_close - self.per_cm * cm


class WallWorld:
    """The pretend robot and its wall, for learning fast in simulation."""

    def __init__(self, rewards: Rewards | None = None, rng: random.Random | None = None, start=(30.0, 60.0)):
        self.rewards = rewards or Rewards()
        self.rng = rng or random.Random()
        self.start = start
        self.reset()

    def reset(self) -> int:
        self.cm = self.rng.uniform(*self.start)
        self.steps = 0
        return self.sense()

    def sense(self) -> int:
        return state_of(max(0.0, self.cm + self.rng.uniform(-0.8, 0.8)))   # sensors are a little noisy

    def step(self, action: str):
        """Returns (state, reward, done, what happened)."""
        self.steps += 1
        if action == "stop":
            return self.sense(), self.rewards.for_stop(self.cm), True, f"stopped {self.cm:.0f} cm from the wall"
        wobble = self.rng.uniform(-1.0, 1.0) if action == "fast" else self.rng.uniform(-0.4, 0.4)
        self.cm -= MOVE_CM[action] + wobble
        if self.cm <= 0:
            return 0, self.rewards.crash, True, "CRASH"
        if self.steps >= MAX_STEPS:
            return self.sense(), -self.rewards.step - 20, True, "ran out of time"
        return self.sense(), -self.rewards.step, False, ""


class QTable:
    def __init__(self, q=None):
        self.q = q or [[0.0] * len(ACTIONS) for _ in range(N_STATES)]

    def best(self, s: int) -> str:
        row = self.q[s]
        return ACTIONS[row.index(max(row))]

    def choose(self, s: int, explore: float, rng: random.Random) -> str:
        """Usually the best known action; sometimes (explore) a random one, to find something better."""
        if rng.random() < explore:
            return rng.choice(ACTIONS)
        return self.best(s)

    def learn(self, s: int, action: str, reward: float, s2: int, done: bool, alpha=0.3, gamma=0.95) -> None:
        """The Q-learning rule: nudge the score towards (reward now + the best score from where we land)."""
        a = ACTIONS.index(action)
        target = reward if done else reward + gamma * max(self.q[s2])
        self.q[s][a] += alpha * (target - self.q[s][a])

    def policy(self) -> list[str]:
        return [self.best(s) for s in range(N_STATES)]

    def save(self, path: str) -> None:
        with open(path, "w") as f:
            json.dump({"actions": ACTIONS, "bucket_cm": BUCKET_CM, "q": self.q}, f, indent=1)

    @classmethod
    def load(cls, path: str) -> "QTable":
        with open(path) as f:
            return cls(json.load(f)["q"])


def run_episode(world: WallWorld, table: QTable, explore: float, rng: random.Random, learn=True):
    s, total, done, what = world.reset(), 0.0, False, ""
    while not done:
        a = table.choose(s, explore, rng)
        s2, r, done, what = world.step(a)
        if learn:
            table.learn(s, a, r, s2, done)
        s, total = s2, total + r
    return total, what, world.cm


def train(episodes=2000, rewards: Rewards | None = None, seed=1, table: QTable | None = None, blocks=20):
    """Learn by trying. Returns the Q-table and a history: one row per block of episodes."""
    rng = random.Random(seed)
    world = WallWorld(rewards, random.Random(seed + 1))
    table = table or QTable()
    history, block = [], {"reward": 0.0, "crashes": 0, "stops": [], "n": 0}
    size = max(1, episodes // blocks)
    for ep in range(episodes):
        explore = max(0.05, 1.0 - ep / (episodes * 0.7))          # explore a lot at first, then less
        total, what, cm = run_episode(world, table, explore, rng)
        block["reward"] += total
        block["n"] += 1
        if what == "CRASH":
            block["crashes"] += 1
        elif what.startswith("stopped"):
            block["stops"].append(cm)
        if block["n"] == size or ep == episodes - 1:
            history.append({
                "episode": ep + 1,
                "avg_reward": round(block["reward"] / block["n"], 1),
                "crash_rate": round(block["crashes"] / block["n"], 3),
                "avg_stop_cm": round(sum(block["stops"]) / len(block["stops"]), 1) if block["stops"] else None,
            })
            block = {"reward": 0.0, "crashes": 0, "stops": [], "n": 0}
    return table, history


def exam(table: QTable, rewards: Rewards | None = None, tries=200, seed=99):
    """Test the learned table with no exploring and no learning."""
    rng = random.Random(seed)
    world = WallWorld(rewards, random.Random(seed + 1))
    crashes, stops, timeouts = 0, [], 0
    for _ in range(tries):
        _total, what, cm = run_episode(world, table, 0.0, rng, learn=False)
        if what == "CRASH":
            crashes += 1
        elif what.startswith("stopped"):
            stops.append(cm)
        else:
            timeouts += 1
    return {"tries": tries, "crash_rate": crashes / tries, "timeout_rate": timeouts / tries,
            "avg_stop_cm": round(sum(stops) / len(stops), 1) if stops else None}


def rewards_from(d: dict) -> Rewards:
    base = asdict(Rewards())
    base.update({k: float(v) for k, v in d.items() if k in base})
    return Rewards(**base)
