"""
Gesture commands, with a model students train in Google Teachable Machine.

Train it (teachablemachine.withgoogle.com → Image Project → Standard):
  1. Make one class per gesture, named like the keys of GESTURE_COMMANDS in
     config.py: stop, forward, back, left, right, and a "nothing" class
     (empty background, people walking past). "nothing" matters: without it
     the model must always pick a gesture.
  2. Record 100+ pictures per class, in the room where the robot will be,
     with different people, hands and distances.
  3. Export → TensorFlow Lite → Floating point → download. Unzip
     model_unquant.tflite and labels.txt into models/gestures/.

A gesture can't carry a number, so each gesture means one fixed command
(e.g. left = "turn left 45"). Use your voice for "forward 30".

Setup on the Pi:
  sudo apt install python3-picamera2     (Raspberry Pi camera on the CSI port)
  pip3 install ai-edge-litert numpy       (or: tflite-runtime)

Privacy: frames are classified in memory and thrown away. None are saved.
"""

import time
from typing import List, Optional

from .commands import ClassifierListener, CommandGate


def load_labels(path: str) -> List[str]:
    """Teachable Machine writes lines like "0 stop"."""
    labels = []
    with open(path) as f:
        for line in f:
            parts = line.strip().split(maxsplit=1)
            if parts:
                labels.append((parts[1] if len(parts) == 2 and parts[0].isdigit() else parts[0]).lower())
    return labels


def _load_interpreter(model_path: str):
    try:
        from ai_edge_litert.interpreter import Interpreter
    except ImportError:
        from tflite_runtime.interpreter import Interpreter
    interp = Interpreter(model_path=model_path)
    interp.allocate_tensors()
    return interp


class GestureListener(ClassifierListener):
    source = "gesture"

    def __init__(self, inbox, model_path: str, labels_path: str, commands: dict,
                 gate: Optional[CommandGate] = None, fps: float = 5, say=print):
        # a move needs 5 frames in a row at 85%; STOP needs one at 60%
        super().__init__(inbox, commands, gate or CommandGate(), say)
        self.model_path, self.labels_path, self.fps = model_path, labels_path, fps

    @staticmethod
    def preflight(model_path: str, labels_path: str) -> None:
        import os
        for p in (model_path, labels_path):
            if not os.path.isfile(p):
                raise SystemExit(f"Gesture model file not found: {p}. See rai1j/inputs/gesture.py for setup.")
        try:
            import numpy  # noqa: F401
            from picamera2 import Picamera2  # noqa: F401
        except ImportError as e:
            raise SystemExit(f"Gestures need numpy and picamera2 (sudo apt install python3-picamera2): {e}")
        try:
            _load_interpreter(model_path)
        except ImportError as e:
            raise SystemExit(f"Gestures need a TFLite runtime: pip3 install ai-edge-litert ({e})")

    # ---------------------------------------------------- the camera loop
    def listen(self) -> None:
        import numpy as np
        from picamera2 import Picamera2

        labels = load_labels(self.labels_path)
        interp = _load_interpreter(self.model_path)
        inp, out = interp.get_input_details()[0], interp.get_output_details()[0]
        h, w = int(inp["shape"][1]), int(inp["shape"][2])

        cam = Picamera2()
        cam.configure(cam.create_preview_configuration(main={"size": (320, 240), "format": "RGB888"}))
        cam.start()
        try:
            while not self._halt.is_set():
                t0 = time.monotonic()
                frame = cam.capture_array()[..., :3][..., ::-1]   # picamera2 "RGB888" is stored B, G, R
                x = _prepare(frame, h, w, inp, np)
                interp.set_tensor(inp["index"], x)
                interp.invoke()
                scores = interp.get_tensor(out["index"])[0].astype(np.float32)
                if out["dtype"] != np.float32:                   # a quantized model
                    scale, zero = out["quantization"]
                    scores = (scores - zero) * scale
                i = int(np.argmax(scores))
                self.on_guess(labels[i] if i < len(labels) else str(i), float(scores[i]))
                time.sleep(max(0.0, 1 / self.fps - (time.monotonic() - t0)))
        finally:
            cam.stop()


def _prepare(frame, h, w, inp, np):
    """Centre-crop to a square and resize, like Teachable Machine does when it trains."""
    fh, fw = frame.shape[:2]
    side = min(fh, fw)
    top, left = (fh - side) // 2, (fw - side) // 2
    square = frame[top:top + side, left:left + side]
    rows = (np.arange(h) * side / h).astype(int)
    cols = (np.arange(w) * side / w).astype(int)
    img = square[rows][:, cols]
    if inp["dtype"] == np.float32:
        img = img.astype(np.float32) / 127.5 - 1.0               # Teachable Machine's scaling
    else:
        img = img.astype(inp["dtype"])
    return img[np.newaxis, ...]
