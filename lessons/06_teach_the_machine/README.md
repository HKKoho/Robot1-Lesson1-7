# Lesson 6 · Teach the machine

**Big idea:** an AI is trained with examples, not programmed with rules. Data becomes a model.

## 1. Train (on a laptop, 20 minutes)

1. Open **https://teachablemachine.withgoogle.com** → *Get started* → *Image Project* → *Standard image model*.
2. Make one class per sign. Use these exact names, so lesson 7 and the Junior robot understand them:
   `forward`, `stop`, `left`, `right`, `nothing`
   (`nothing` = empty background and people walking past. Without it the model must always pick a sign.)
3. Record **100+ pictures per class**, in the room where the robot will drive, with **different people, hands and distances**.
4. Click **Train model**. Test it in the preview.

## 2. Export (the teacher does this)

*Export Model* → *TensorFlow Lite* → *Floating point* → *Download my model*. Unzip and copy two files to the Pi:

```
models/gestures/model_unquant.tflite
models/gestures/labels.txt
```

## 3. Test it on the robot (no motors yet)

```
robotlab lesson 6
```

Watch the confidence bar. Then try to fool your model: another person's hand, dim light, far away.

## Talk about it

- Which sign was easiest to confuse? Why?
- If the model was trained only on one student's hand, is it fair to everyone?
- Is it better to add more examples or to write more code?

Privacy: Teachable Machine trains in your browser. On the Pi, camera frames are checked in memory and never saved.
