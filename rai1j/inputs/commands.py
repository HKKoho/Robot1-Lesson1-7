"""
Commands from the camera and the microphone.

A recogniser (a Teachable Machine model, a speech recogniser) is an AI too,
so the same rule applies: what it outputs is only TEXT, and that text goes
through robot.instruct() (agents → validator → safety) like typed text.

The one exception is STOP. Stopping must never wait for planning, so STOP
goes straight to the safety layer's emergency stop.

Stopping is easy, moving is hard:
  STOP     acted on after ONE recognition, at a low confidence threshold
  a move   needs the SAME label several times in a row at a high confidence,
           and is ignored while the robot is busy with another plan
"""

import queue
import threading
import time
from typing import Optional

STOP_WORDS = {"stop", "halt", "freeze"}

_SMALL = {w: n for n, w in enumerate(
    "zero one two three four five six seven eight nine ten eleven twelve thirteen "
    "fourteen fifteen sixteen seventeen eighteen nineteen".split())}
_TENS = {w: 10 * n for n, w in enumerate("twenty thirty forty fifty sixty seventy eighty ninety".split(), start=2)}


def words_to_digits(text: str) -> str:
    """'turn left ninety degrees' -> 'turn left 90 degrees'. Speech recognisers write
    numbers as words; the planner's rules read digits."""
    out, num = [], None
    for w in text.lower().split():
        if w in _SMALL or w in _TENS:
            num = (num or 0) + _SMALL.get(w, 0) + _TENS.get(w, 0)
        elif w == "hundred" and num is not None:
            num *= 100
        else:
            if num is not None:
                out.append(str(num))
                num = None
            out.append(w)
    if num is not None:
        out.append(str(num))
    return " ".join(out)


def is_stop(text: Optional[str]) -> bool:
    return bool(text) and bool(set(text.lower().split()) & STOP_WORDS)


class CommandGate:
    """Decides when a stream of (label, confidence) guesses becomes a command."""

    def __init__(self, stop_threshold: float = 0.6, move_threshold: float = 0.85,
                 move_repeats: int = 5, cooldown_s: float = 2.0, clock=time.monotonic):
        self.stop_threshold, self.move_threshold = stop_threshold, move_threshold
        self.move_repeats, self.cooldown_s, self.clock = move_repeats, cooldown_s, clock
        self._last, self._streak, self._fired_at = None, 0, float("-inf")

    def feed(self, label: Optional[str], confidence: float, stop: bool = False) -> Optional[str]:
        """Returns "STOP", "MOVE" (the label has been confirmed) or None."""
        if label is None:                       # "nothing" / background
            self._last, self._streak = None, 0
            return None
        if stop:
            if confidence >= self.stop_threshold:
                self._last, self._streak = None, 0
                return "STOP"
            return None
        if confidence < self.move_threshold:
            self._last, self._streak = None, 0
            return None
        self._streak = self._streak + 1 if label == self._last else 1
        self._last = label
        if self._streak >= self.move_repeats and self.clock() - self._fired_at >= self.cooldown_s:
            self._streak, self._fired_at = 0, self.clock()
            return "MOVE"
        return None


class CommandInbox:
    """Where the listeners deliver commands. Safe to use from any thread."""

    def __init__(self, safety, audit, say=print):
        self.safety, self.audit, self.say = safety, audit, say
        self.busy = threading.Event()           # set by the main loop while a plan runs
        self._queue: queue.Queue = queue.Queue(maxsize=1)

    def stop(self, source: str) -> None:
        self.safety.trigger_estop(f"{source} said STOP")
        self.audit.write("ESTOP", "STOP", source)
        self.say(f"\n  [{source}] STOP")

    def submit(self, text: str, source: str) -> bool:
        if self.busy.is_set():
            self.audit.write("IGNORED", f"{text} (robot busy)", source)
            self.say(f"\n  [{source}] heard \"{text}\" but the robot is busy: ignored")
            return False
        try:
            self._queue.put_nowait((source, text))
        except queue.Full:
            self.audit.write("IGNORED", f"{text} (another command is waiting)", source)
            return False
        return True

    def get(self, timeout: float = 0.2):
        try:
            return self._queue.get(timeout=timeout)
        except queue.Empty:
            return None


class Listener(threading.Thread):
    """Base for the voice and gesture listeners. If a listener crashes, the
    robot stops: a broken microphone or camera means the STOP command is gone."""
    source = "listener"

    def __init__(self, inbox: CommandInbox, say=print):
        super().__init__(daemon=True, name=self.source)
        self.inbox, self.say = inbox, say
        self._halt = threading.Event()

    def halt(self) -> None:
        self._halt.set()

    def run(self) -> None:
        try:
            self.listen()
        except Exception as e:
            self.inbox.safety.trigger_estop(f"{self.source} listener failed: {e}")
            self.inbox.audit.write("LISTENER_FAILED", str(e), self.source)
            self.say(f"\n  {self.source} listener stopped ({e}). Robot stopped for safety.")

    def listen(self) -> None:
        raise NotImplementedError


class ClassifierListener(Listener):
    """Base for listeners that run a Teachable Machine model: each guess is a
    class name and a confidence, and `commands` says what each class means.
    Classes not in `commands` (like "nothing" or "Background Noise") do nothing."""

    def __init__(self, inbox: CommandInbox, commands: dict, gate: CommandGate, say=print):
        super().__init__(inbox, say)
        self.commands = {k.lower(): v for k, v in commands.items()}
        self.gate = gate

    def on_guess(self, label: str, confidence: float) -> None:
        command = self.commands.get(label.lower())
        decision = self.gate.feed(label.lower() if command else None, confidence, stop=is_stop(command))
        if decision == "STOP":
            self.inbox.stop(self.source)
        elif decision == "MOVE":
            self.say(f"\n  [{self.source}] {label} ({confidence:.0%}) → {command}")
            self.inbox.submit(command, self.source)
