# Firmware, driver, AI code — the three layers, made visible

A finished consumer robot — even a genuinely impressive one, like Hugging Face/Pollen Robotics' **Microduck** ($399, open-source *software*, closed hardware, no official ROS 2 support) — collapses three very different layers into one sealed app-button-press. A student taps a button, the duck does something, and nothing in between is visible: not the firmware running on its motors, not the driver translating that firmware's signals into something a program can call, not the AI code deciding what to ask for in the first place.

This project's own body of work — across `robot-ai-one-junior`, `NvidiaCarRace`, `PiCarSwarm`, and this repo — exists partly *because* those seams had to be made visible by hand: a closed motor controller's protocol reverse-engineered byte by byte, a driver written from scratch against it, a simulator built to share that driver's exact interface. That work is now a teaching asset in its own right. This doc names the three layers plainly and points at one concrete, real example of each.

## 1. Firmware — code on the metal itself

Firmware is whatever runs directly on a motor, sensor, or motor-controller chip — usually invisible, usually unmodifiable, and the layer every other layer ultimately has to negotiate with.

**The concrete example:** the WHEELTEC C30D motor controller board (`NvidiaCarRace`). Its firmware is closed — nobody involved in this project has ever read its source. What *is* known, and fully documented, is its **protocol**: the exact 11-byte command frame (`0x7B 0x00 0x00 VxH VxL VyH VyL VzH VzL BCC 0x7D`, big-endian, XOR checksum) and the 24-byte reply it sends back at 20Hz — worked out by capturing real traffic and comparing it against the vendor's own manual, byte by byte. That's firmware made legible **without ever seeing its code** — the realistic version of "understanding firmware" for almost anyone who isn't the chip's own manufacturer, and arguably a more honest lesson than reading an SoC's source ever would be.

## 2. Driver — the layer that speaks that protocol

A driver is software on the "brain" computer (a Pi, a Jetson) that knows a piece of hardware's protocol and exposes a plain, stable API on top of it — `read_distance()`, `drive(role)` — so nothing above it ever needs to know a single byte of what's actually on the wire.

**The concrete example:** `rai1j/driver.py` (`robot-ai-one-junior`) has three classes with the *exact same shape* — `SimDriver`, `BuildHatDriver`, and `C30DDriver` — one fake, two real, all interchangeable from the code above them. `C30DDriver` is the one written directly against the reverse-engineered protocol above: it builds that 11-byte frame, computes the checksum, and parses the 24-byte reply, and nothing outside this one file needs to know any of that. The real lesson is in `SimDriver` sitting right next to it: swap `BuildHatDriver()` for `SimDriver()` and every line of code above it — lesson scripts, the `rai1j` orchestrator, all of it — runs completely unchanged. That swap is "driver as an abstraction boundary" made into something a student can actually point at and try, rather than a term to memorize.

## 3. AI code — decisions, built on a driver it never bypasses

AI code sits on top of a driver's clean API and is never allowed to touch firmware directly — it only ever gets to ask the driver layer to do something, through the same plain calls any other code would use.

Three examples, same shape, three different scales:
- **Lesson 7** (this repo, `lessons/07_ai_driver/`): a Google Teachable Machine hand-sign classifier. The AI only ever *names* what it sees ("stop," 94% sure) — the student's own code decides whether that's confident enough to call `Motor.stop()`.
- **`rai1j`'s validator/safety split** (`robot-ai-one-junior`): `validate()` (`rai1j/validator.py`) checks an AI-generated plan against what's actually allowed before anything runs; `SafetyLayer` (`rai1j/safety.py`) re-checks real sensor readings immediately before each move. The AI proposes; neither of these two checks is AI — they're plain code, and the AI's suggestion has no path around them.
- **PiCarSwarm's team coordinator** (`PiCarSwarm/coordinator/coordinator.py`, with an LLM-backed strategy pick optionally bridged in via `PiCarSwarm/orchestration/openclaw_tool.py`): the same shape again, just at team scale — a coordinator (even one an LLM is advising) only ever *suggests* a strategy to a car; each car's own local, instant safety check is what actually decides whether to move.

## Why this is worth saying explicitly

None of these three layers is hard on its own. What's actually rare — and what a sealed product structurally cannot offer, no matter how open its *software* is — is being able to stand in one place and see all three at once: the real bytes on a wire, the driver file that encodes them, and the AI code one layer above that never gets to skip past that driver to touch the hardware itself. That full stack, visible end to end, is the thing worth pointing a student at directly.
