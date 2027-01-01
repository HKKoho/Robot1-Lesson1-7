"""
The robot's AI eye for lessons 6 and 7: camera + your Teachable Machine model.

    eye = AIEye()
    sign, confidence = eye.see()      # e.g. ("forward", 0.93)

The model files come from Teachable Machine (see lessons/06_teach_the_machine):
    models/gestures/model_unquant.tflite
    models/gestures/labels.txt

With --sim (or no camera), you type the sign instead, so you can test on a laptop.
This reuses the same camera and model code as rai1j/inputs/gesture.py.
"""

import os
import random
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, REPO)

MODEL = os.path.join(REPO, "models", "gestures", "model_unquant.tflite")
LABELS = os.path.join(REPO, "models", "gestures", "labels.txt")
SIM = os.environ.get("ROBOTLAB_SIM") == "1" or "--sim" in sys.argv


class AIEye:
    def __init__(self, model=MODEL, labels=LABELS):
        self.sim = SIM
        if self.sim:
            print("  [sim] No camera: type a sign (for example forward, stop, left), or quit.")
            return
        from rai1j.inputs.gesture import _load_interpreter, load_labels
        import numpy as np

        for path in (model, labels):
            if not os.path.isfile(path):
                raise SystemExit(f"Model file missing: {path}\nTrain and export it first (lesson 6).")
        self.np = np
        self.labels = load_labels(labels)
        self.interp = _load_interpreter(model)
        self.inp = self.interp.get_input_details()[0]
        self.out = self.interp.get_output_details()[0]
        try:                                   # the Raspberry Pi camera
            from picamera2 import Picamera2
            self.cam = Picamera2()
            self.cam.configure(self.cam.create_preview_configuration(main={"size": (320, 240), "format": "RGB888"}))
            self.cam.start()
            self.kind = "picamera"
        except ImportError:                    # a laptop webcam (lesson 13), needs: pip install opencv-python
            try:
                import cv2
            except ImportError:
                raise SystemExit("No camera library. On a Pi: sudo apt install python3-picamera2. "
                                 "On a laptop: pip install opencv-python. Or run with --sim.")
            self.cv2 = cv2
            self.cam = cv2.VideoCapture(0)
            if not self.cam.isOpened():
                raise SystemExit("Could not open the webcam. Or run with --sim to type signs.")
            self.kind = "webcam"

    def see(self):
        """Return (sign, confidence). confidence is 0.0 to 1.0."""
        if self.sim:
            text = input("  sign> ").strip().lower()
            return ("quit", 1.0) if text in ("", "quit", "q") else (text, 0.95)
        from rai1j.inputs.gesture import _prepare
        np = self.np
        if self.kind == "picamera":
            frame = self.cam.capture_array()[..., :3][..., ::-1]   # stored B, G, R
        else:
            ok, bgr = self.cam.read()
            if not ok:
                return "nothing", 0.0
            frame = bgr[..., ::-1]                                # OpenCV gives B, G, R
        self.last_frame = frame    # lets the Live Robot view show what the AI just saw
        h, w = int(self.inp["shape"][1]), int(self.inp["shape"][2])
        self.interp.set_tensor(self.inp["index"], _prepare(frame, h, w, self.inp, np))
        self.interp.invoke()
        scores = self.interp.get_tensor(self.out["index"])[0].astype(np.float32)
        if self.out["dtype"] != np.float32:
            scale, zero = self.out["quantization"]
            scores = (scores - zero) * scale
        i = int(np.argmax(scores))
        return (self.labels[i] if i < len(self.labels) else str(i)), float(scores[i])

    def look_at(self, real_sign, new_person=False):
        """One test look at a sign you are holding up. Returns (sign, confidence) like see().

        In simulation there is no camera and no model, so it makes up an answer: often
        right for people in the training photos, less often for new people. Those odds
        are invented to show the idea. Only your own model's score means anything."""
        if not self.sim:
            for _ in range(2):              # skip frames from before the hand was ready
                self.see()
            return self.see()
        if random.random() < (0.65 if new_person else 0.95):
            return real_sign, round(random.uniform(0.7 if new_person else 0.79, 0.99), 2)
        mix_up = {"left": "right", "right": "left"}.get(real_sign, "nothing")
        return mix_up, round(random.uniform(0.5, 0.95), 2)

    def close(self):
        if self.sim:
            return
        if self.kind == "picamera":
            self.cam.stop()
        else:
            self.cam.release()
