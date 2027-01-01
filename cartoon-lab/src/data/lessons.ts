export type Lang = 'en' | 'zh';
export type PortId = 'A' | 'B' | 'C' | 'D';
export type ViewId = 'journey' | 'lessons' | 'voice' | 'hardware' | 'audit';
export type LessonStep = 'story' | 'predict' | 'code' | 'reflect';

export interface BiText {
  en: string;
  zh: string;
}

export interface PortSpec {
  port: PortId;
  part: BiText;
  role: BiText;
  color: string;
  kind: 'motor' | 'distance' | 'force' | 'colour';
}

export interface PredictOption {
  id: string;
  label: BiText;
  correct: boolean;
  feedback: BiText;
}

export interface LessonData {
  id: number;
  slug: string;
  filenameGuided: string;
  filenameFull: string;
  title: BiText;
  subtitle: BiText;
  duration: BiText;
  accent: string;
  accentSoft: string;
  bigIdea: BiText;
  aiThread: BiText;
  senseThinkAct: {
    sense: boolean;
    think: boolean;
    act: boolean;
  };
  storyPanels: {
    speaker: 'botto';
    mood: 'happy' | 'thinking' | 'excited' | 'teaching';
    line: BiText;
  }[];
  buildSteps: BiText[];
  ports: PortSpec[];
  predictQuestion: BiText;
  predictHint: BiText;
  predictOptions: PredictOption[];
  challenge: BiText;
  discussions: BiText[];
  guidedCode: string;
  fullCode: string;
  cliCommand: string;
}

export const LESSONS: LessonData[] = [
  {
    id: 1,
    slug: '01_what_is_a_robot',
    filenameGuided: 'guided_fan.py',
    filenameFull: 'fan.py',
    title: {
      en: 'What is a robot?',
      zh: '甚麼是機械人？',
    },
    subtitle: {
      en: 'The Spinning Fan',
      zh: '轉動的風扇',
    },
    duration: {
      en: '10 min',
      zh: '10 分鐘',
    },
    accent: '#0284C7',
    accentSoft: '#E0F2FE',
    bigIdea: {
      en: 'A robot SENSES, THINKS, and ACTS. Today the fan only acts!',
      zh: '機械人會「感知、思考、行動」。今天的風扇只會行動！',
    },
    aiThread: {
      en: 'Spot the AI: Which machines around your home can actually learn?',
      zh: 'AI 線索：生活中有哪些機器會「學習」？',
    },
    senseThinkAct: {
      sense: false,
      think: false,
      act: true,
    },
    storyPanels: [
      {
        speaker: 'botto',
        mood: 'happy',
        line: {
          en: 'Hi! I am Botto. Let us snap one LEGO motor into Port A and attach a propeller beam.',
          zh: '你好！我是波圖。把一個 LEGO 摩打插進接口 A，再裝上螺旋槳橫樑。',
        },
      },
      {
        speaker: 'botto',
        mood: 'thinking',
        line: {
          en: 'If a fan spins fast when we tell it to, is it really a robot? Let us test it and decide!',
          zh: '如果我們叫風扇轉它就轉，它算不算機械人？一起來試試看！',
        },
      },
    ],
    buildSteps: [
      {
        en: 'Press the Build HAT firmly onto the Raspberry Pi GPIO pins.',
        zh: '把 Build HAT 穩固地插上 Raspberry Pi 的 GPIO 針腳。',
      },
      {
        en: 'Plug the 8V / 9V barrel power cable into the Build HAT (red LEDs light up).',
        zh: '把 8V / 9V 電源線插進 Build HAT（紅燈會亮起）。',
      },
      {
        en: 'Snap one LEGO motor into Port A until it clicks, and add a beam or propeller.',
        zh: '把一個 LEGO 摩打插進接口 A 直到聽到「卡」一聲，並裝上螺旋槳或橫樑。',
      },
    ],
    ports: [
      {
        port: 'A',
        part: { en: 'LEGO Motor + Fan Beam', zh: 'LEGO 摩打 + 扇葉橫樑' },
        role: { en: 'Spins the propeller (Act)', zh: '轉動螺旋槳（行動）' },
        color: '#0284C7',
        kind: 'motor',
      },
    ],
    predictQuestion: {
      en: 'Before you press Run: What happens when SPEED is a negative number like -50?',
      zh: '執行之前先預測：當 SPEED 是負數（例如 -50）時，會發生甚麼？',
    },
    predictHint: {
      en: 'Think about the direction of the motor shaft.',
      zh: '想一想摩打轉軸的方向。',
    },
    predictOptions: [
      {
        id: 'stop',
        label: { en: 'It stops completely and sleeps', zh: '它會完全停下來' },
        correct: false,
        feedback: {
          en: 'Not quite! SPEED = 0 stops it. A minus sign means something else!',
          zh: '不是喔！SPEED = 0 才會停。負號代表另一個方向！',
        },
      },
      {
        id: 'reverse',
        label: { en: 'It spins backwards (reverse) at speed 50', zh: '它會以速度 50 反方向倒轉' },
        correct: true,
        feedback: {
          en: 'Spot on! The minus sign flips the spin direction, and 50 sets how fast it turns.',
          zh: '答對了！負號會令轉動方向相反，數字 50 決定有多快。',
        },
      },
      {
        id: 'slower',
        label: { en: 'It spins slower than speed 20', zh: '它會比速度 20 更慢' },
        correct: false,
        feedback: {
          en: 'Close guess, but the minus sign changes direction, not slowness.',
          zh: '猜得很接近，不過負號改變的是方向，不是速度喔。',
        },
      },
    ],
    challenge: {
      en: 'Try SPEED = 20, then 50, then 100, then -50. Compare how the wind feels and check if it is a robot yet.',
      zh: '試試把 SPEED 改成 20、50、100、-50。比較一下速度分別，想想它算不算機械人。',
    },
    discussions: [
      { en: 'Is a spinning fan a robot? Why or why not?', zh: '轉動的風扇算不算機械人？為甚麼？' },
      { en: 'What would the fan need to SENSE so it could turn on by itself?', zh: '風扇需要「感知」甚麼，才可以變成真正的機械人？' },
      { en: 'Name one machine in your house that can learn from examples.', zh: '說出一件你家裏會從例子學習的機器。' },
    ],
    guidedCode: `"""Lesson 1 · Guided version (Grade 5)
Change the numbers marked ✏️, then run:  robotlab lesson 1 --guided
PREDICT first: what will happen? Then run it and check.
改 ✏️ 的數字，然後執行。先預測會發生甚麼，再執行看看。"""

from buildhat import Motor

fan = Motor("A")

SPEED = 0        # ✏️ try 20, then 50, then 100. What about -50?
SECONDS = 3      # ✏️ how long should the fan spin?

if SPEED == 0:
    print("The fan will not move: change SPEED first!")

fan.run_for_seconds(SECONDS, speed=SPEED)
print("Done!")`,
    fullCode: `"""Lesson 1 · What is a robot?  —  A spinning fan
Build: one motor on port A with a LEGO propeller or beam on it.
Run:   robotlab lesson 1          (or: robotlab lesson 1 --sim)
Big idea: a robot SENSES, THINKS and ACTS. Today it only acts."""

from buildhat import Motor

fan = Motor("A")

print("Slow...")
fan.run_for_seconds(2, speed=20)

print("Medium...")
fan.run_for_seconds(2, speed=50)

print("Fast!")
fan.run_for_seconds(2, speed=100)

print("Other way!")
fan.run_for_seconds(2, speed=-50)

print("Done. Is this a robot yet?")`,
    cliCommand: 'robotlab lesson 1',
  },
  {
    id: 2,
    slug: '02_hello_python',
    filenameGuided: 'guided_motor_basics.py',
    filenameFull: 'motor_basics.py',
    title: {
      en: 'Hello, Python',
      zh: '你好，Python',
    },
    subtitle: {
      en: 'Speed & Degrees',
      zh: '速度與角度',
    },
    duration: {
      en: '12 min',
      zh: '12 分鐘',
    },
    accent: '#7C3AED',
    accentSoft: '#EDE9FE',
    bigIdea: {
      en: 'A computer follows commands EXACTLY, in order, using numbers.',
      zh: '電腦會準確地、按次序執行每一個指令和數字。',
    },
    aiThread: {
      en: 'When code breaks, an AI helper can explain the error — what part still needs YOU?',
      zh: '程式出錯時，AI 助手可以解釋錯誤訊息——甚麼仍然要靠你自己？',
    },
    senseThinkAct: {
      sense: false,
      think: false,
      act: true,
    },
    storyPanels: [
      {
        speaker: 'botto',
        mood: 'teaching',
        line: {
          en: 'Swap the fan blades for a straight LEGO pointer beam so we can read angles like a clock!',
          zh: '把扇葉換成一條直的 LEGO 指針橫樑，這樣我們就能像看時鐘一樣讀角度！',
        },
      },
      {
        speaker: 'botto',
        mood: 'excited',
        line: {
          en: '360 degrees is one full circle. Can you steer the pointer to 12, 3, 6, and 9 o’clock?',
          zh: '360 度是一個完整的圈。你能控制指針依次指向 12 點、3 點、6 點和 9 點嗎？',
        },
      },
    ],
    buildSteps: [
      {
        en: 'Keep the motor plugged into Port A.',
        zh: '保持摩打插在接口 A。',
      },
      {
        en: 'Attach a single beam pointer pointing straight UP (12 o’clock = 0°).',
        zh: '裝上一條橫樑作為指針，垂直向上指着 12 點鐘方向（0°）。',
      },
    ],
    ports: [
      {
        port: 'A',
        part: { en: 'LEGO Motor + Pointer Beam', zh: 'LEGO 摩打 + 指針橫樑' },
        role: { en: 'Turns exact degrees', zh: '精準轉動指定角度' },
        color: '#7C3AED',
        kind: 'motor',
      },
    ],
    predictQuestion: {
      en: 'The pointer starts at 12 o’clock. It turns +360°, then -180°. Where will it stop?',
      zh: '指針從 12 點出發，先轉 +360°，再轉 -180°。它會停在哪裏？',
    },
    predictHint: {
      en: 'One full circle brings you back to 12. Half a circle goes to the opposite side!',
      zh: '轉一個圈會回到 12 點。退回半個圈會指向對面！',
    },
    predictOptions: [
      {
        id: '12',
        label: { en: '12 o’clock (0°)', zh: '12 點（0°）' },
        correct: false,
        feedback: {
          en: 'After +360° it is at 12 o’clock, then -180° moves it halfway back!',
          zh: '轉 +360° 後回到 12 點，但之後還要再退回 -180° 喔！',
        },
      },
      {
        id: '6',
        label: { en: '6 o’clock (180°)', zh: '6 點（180°）' },
        correct: true,
        feedback: {
          en: 'Nice math! 360 - 180 = 180°, which points straight down at 6 o’clock!',
          zh: '算得真準！360 - 180 = 180°，指針正正指向 6 點鐘！',
        },
      },
      {
        id: '3',
        label: { en: '3 o’clock (90°)', zh: '3 點（90°）' },
        correct: false,
        feedback: {
          en: '90° is a quarter turn (3 o’clock). 180° is a half turn!',
          zh: '90° 是四分之一圈（3 點），180° 才是半個圈喔！',
        },
      },
    ],
    challenge: {
      en: 'Make the pointer visit 12 o’clock, 3 o’clock (+90°), 6 o’clock (+90°), and 9 o’clock (+90°) in order.',
      zh: '挑戰：調校角度和速度，令指針依次指向 12 點、3 點、6 點、9 點。',
    },
    discussions: [
      { en: '360 degrees is one full circle. What is -180 degrees?', zh: '360 度是一個圈，-180 度是甚麼？' },
      { en: 'Does speed 10 vs speed 40 change the final position?', zh: '速度 10 和速度 40，最後停下的位置一樣嗎？' },
      { en: 'When an AI explains a Python error, what still requires your brain?', zh: '當 AI 解釋了程式錯誤後，甚麼仍然需要靠你自己判斷？' },
    ],
    guidedCode: `"""Lesson 2 · Guided version (Grade 5)
Fill in the ✏️ numbers. PREDICT where the pointer will end up before you run it.
填 ✏️ 的數字。執行前先預測指針會停在哪裏。"""

from buildhat import Motor

motor = Motor("A")

FIRST_TURN = 360     # ✏️ degrees: 360 is one full turn
SECOND_TURN = 0      # ✏️ try -180. What does the minus sign do?
SPEED = 40           # ✏️ 1 is very slow, 100 is fastest

motor.run_for_degrees(FIRST_TURN, speed=SPEED)
motor.run_for_degrees(SECOND_TURN, speed=SPEED)
print("Total degrees turned:", motor.get_position())
print("Was your prediction right?")`,
    fullCode: `"""Lesson 2 · Hello, Python  —  Speed and degrees
Build: one motor on port A with a pointer (a beam) on it, so you can see the angle.
Big idea: a computer follows commands EXACTLY, in order, with numbers."""

from buildhat import Motor

motor = Motor("A")

print("One full turn: 360 degrees")
motor.run_for_degrees(360, speed=40)

print("Half a turn back: -180 degrees")
motor.run_for_degrees(-180, speed=40)

print("A quarter turn, very slowly")
motor.run_for_degrees(90, speed=10)

print("The motor has turned", motor.get_position(), "degrees in total")`,
    cliCommand: 'robotlab lesson 2',
  },
  {
    id: 3,
    slug: '03_driving_base',
    filenameGuided: 'guided_square.py',
    filenameFull: 'square.py',
    title: {
      en: 'Driving base',
      zh: '行車底盤',
    },
    subtitle: {
      en: 'Drive a Perfect Square',
      zh: '行一個完美正方形',
    },
    duration: {
      en: '15 min',
      zh: '15 分鐘',
    },
    accent: '#D97706',
    accentSoft: '#FEF3C7',
    bigIdea: {
      en: 'A LOOP repeats steps. A square is simply "drive, turn" four times!',
      zh: '「迴圈」會重複步驟。正方形就是「前進、轉彎」重複四次！',
    },
    aiThread: {
      en: 'Rules: A robot only does what it is told. If it parks in the wrong spot, whose fault is it?',
      zh: 'AI 線索：機械人只會做你叫它做的事。它停錯位置，是誰的錯？',
    },
    senseThinkAct: {
      sense: false,
      think: false,
      act: true,
    },
    storyPanels: [
      {
        speaker: 'botto',
        mood: 'excited',
        line: {
          en: 'Time to roll! Plug the LEFT wheel into Port A and the RIGHT wheel into Port B.',
          zh: '準備出發！左輪摩打插接口 A，右輪摩打插接口 B。',
        },
      },
      {
        speaker: 'botto',
        mood: 'teaching',
        line: {
          en: 'Sneaky trick: the two motors face opposite ways! So the left wheel turns NEGATIVE to drive forward.',
          zh: '小秘訣：兩個摩打面對相反方向，所以左輪要「倒轉（負數）」，車子才會向前走！',
        },
      },
    ],
    buildSteps: [
      {
        en: 'Build a two-wheel LEGO driving base with a caster wheel.',
        zh: '砌好兩輪行車底盤和後方的支撐小輪。',
      },
      {
        en: 'Plug the LEFT wheel motor into Port A.',
        zh: '把左輪摩打插進接口 A。',
      },
      {
        en: 'Plug the RIGHT wheel motor into Port B.',
        zh: '把右輪摩打插進接口 B。',
      },
    ],
    ports: [
      {
        port: 'A',
        part: { en: 'Left Wheel Motor', zh: '左輪摩打' },
        role: { en: 'Runs negative to go forward', zh: '負數前進（方向相反）' },
        color: '#D97706',
        kind: 'motor',
      },
      {
        port: 'B',
        part: { en: 'Right Wheel Motor', zh: '右輪摩打' },
        role: { en: 'Runs positive to go forward', zh: '正數前進' },
        color: '#0284C7',
        kind: 'motor',
      },
    ],
    predictQuestion: {
      en: 'In guided_square.py, SIDES starts at 1. What must you change it to so the car returns to start?',
      zh: '在初級版程式裏，SIDES 一開始是 1。要改成幾多，車子才會行完一個正方形回到起點？',
    },
    predictHint: {
      en: 'Count the corners of a square!',
      zh: '數一數正方形有幾條邊和幾個角！',
    },
    predictOptions: [
      {
        id: '2',
        label: { en: 'SIDES = 2', zh: 'SIDES = 2' },
        correct: false,
        feedback: {
          en: '2 sides only makes an L-shape halfway around!',
          zh: '2 條邊只會走出一個「L」形喔！',
        },
      },
      {
        id: '4',
        label: { en: 'SIDES = 4 (with 90° turns)', zh: 'SIDES = 4（配合 90° 轉彎）' },
        correct: true,
        feedback: {
          en: 'Yes! 4 sides × 90° turns = 360° back to the starting flag!',
          zh: '完全正確！4 條邊 × 90° 轉彎 = 360°，剛剛好回到出發點！',
        },
      },
      {
        id: '8',
        label: { en: 'SIDES = 8', zh: 'SIDES = 8' },
        correct: false,
        feedback: {
          en: '8 sides would drive around the square TWICE!',
          zh: '8 條邊會繞正方形走兩圈喔！',
        },
      },
    ],
    challenge: {
      en: 'Set SIDES = 4 and tune TURN_DEGREES until the robot parks RIGHT ON the starting flag (try around 200).',
      zh: '挑戰：把 SIDES 改成 4，調校 TURN_DEGREES 直到車子準確停回起點旗仔！',
    },
    discussions: [
      { en: 'Why does left.run_for_degrees(-degrees) use a minus sign while right uses positive?', zh: '為甚麼左輪前進用負數，右輪前進用正數？' },
      { en: 'What happens if TURN_DEGREES is too small (e.g. 140) or too big (e.g. 260)?', zh: '如果 TURN_DEGREES 太小（如 140）或太大（如 260）會怎樣？' },
      { en: 'If the car misses the parking spot, is that the robot’s fault or the programmer’s?', zh: '機械人停錯位置，是機械人的錯還是程式員的錯？' },
    ],
    guidedCode: `"""Lesson 3 · Guided version (Grade 5)
The car drives ONE side of the square. Fill in ✏️ to make it drive all four.
車子只行正方形的一條邊。填 ✏️ 令它行完四條邊。"""

from buildhat import Motor

left = Motor("A")
right = Motor("B")

SIDES = 1             # ✏️ how many sides does a square have?
DRIVE_DEGREES = 720   # ✏️ longer sides = bigger number
TURN_DEGREES = 200    # ✏️ adjust until each turn is 90°

for side in range(SIDES):
    print("Side", side + 1)
    left.run_for_degrees(-DRIVE_DEGREES, 40, blocking=False)   # forward
    right.run_for_degrees(DRIVE_DEGREES, 40)
    left.run_for_degrees(-TURN_DEGREES, 40, blocking=False)    # turn right
    right.run_for_degrees(-TURN_DEGREES, 40)

print("Done!")`,
    fullCode: `"""Lesson 3 · Driving base  —  Drive a square
Big idea: a LOOP repeats steps. A square is "drive, turn" four times."""

from buildhat import Motor

left = Motor("A")
right = Motor("B")

DRIVE_DEGREES = 720   # how far each side is (wheel degrees)
TURN_DEGREES = 200    # wheel degrees for a 90° turn
SPEED = 40

def drive_forward(degrees):
    left.run_for_degrees(-degrees, SPEED, blocking=False)
    right.run_for_degrees(degrees, SPEED)

def turn_right(degrees):
    left.run_for_degrees(-degrees, SPEED, blocking=False)
    right.run_for_degrees(-degrees, SPEED)

for side in range(4):
    print("Side", side + 1)
    drive_forward(DRIVE_DEGREES)
    turn_right(TURN_DEGREES)

print("Square done. Did you park where you started?")`,
    cliCommand: 'robotlab lesson 3',
  },
  {
    id: 4,
    slug: '04_robot_eyes',
    filenameGuided: 'guided_stop_at_wall.py',
    filenameFull: 'stop_at_wall.py',
    title: {
      en: 'Robot eyes',
      zh: '機械人的眼睛',
    },
    subtitle: {
      en: 'Stop Before the Wall',
      zh: '撞牆前停下來',
    },
    duration: {
      en: '15 min',
      zh: '15 分鐘',
    },
    accent: '#059669',
    accentSoft: '#D1FAE5',
    bigIdea: {
      en: 'Now it is a TRUE robot! SENSE (read distance) → THINK (too close?) → ACT (stop!).',
      zh: '現在它是真正的機械人了！感知（量度距離）→ 思考（太近嗎？）→ 行動（停車！）。',
    },
    aiThread: {
      en: 'Safety backup: Why do real robots pair a distance sensor with a bump force sensor?',
      zh: '安全後備：為甚麼真實機械人會同時用距離感應器和力量感應器？',
    },
    senseThinkAct: {
      sense: true,
      think: true,
      act: true,
    },
    storyPanels: [
      {
        speaker: 'botto',
        mood: 'excited',
        line: {
          en: 'Woohoo! Today we add my EYES (Distance Sensor on Port C) and a BUMPER (Force Sensor on Port D)!',
          zh: '耶！今天加上我的眼睛（接口 C 距離感應器）和後備保險槓（接口 D 力量感應器）！',
        },
      },
      {
        speaker: 'botto',
        mood: 'thinking',
        line: {
          en: 'Sometimes ultrasonic eyes return -1 ("I see nothing!"). The Force Sensor saves me if I touch the wall!',
          zh: '有時候距離感應器會回傳 -1（睇漏眼！）。力量感應器真正碰到牆時會即時救我一命！',
        },
      },
    ],
    buildSteps: [
      {
        en: 'Keep your Lesson 3 wheels on Port A (left) and Port B (right).',
        zh: '保留第 3 課的左右輪（接口 A、B）。',
      },
      {
        en: 'Plug the Distance Sensor into Port C facing straight forward.',
        zh: '把距離感應器插進接口 C，向前方對準牆壁。',
      },
      {
        en: 'Plug the Force Sensor into Port D on the front bumper as a safety backup.',
        zh: '把力量感應器插進接口 D，裝在車頭作為後備。',
      },
    ],
    ports: [
      {
        port: 'A',
        part: { en: 'Left Wheel Motor', zh: '左輪摩打' },
        role: { en: 'Drive forward', zh: '驅動前進' },
        color: '#D97706',
        kind: 'motor',
      },
      {
        port: 'B',
        part: { en: 'Right Wheel Motor', zh: '右輪摩打' },
        role: { en: 'Drive forward', zh: '驅動前進' },
        color: '#0284C7',
        kind: 'motor',
      },
      {
        port: 'C',
        part: { en: 'Distance Sensor', zh: '距離感應器' },
        role: { en: 'Measures wall (mm)', zh: '量度距離（毫米）' },
        color: '#059669',
        kind: 'distance',
      },
      {
        port: 'D',
        part: { en: 'Force Sensor', zh: '力量感應器' },
        role: { en: 'Bump safety backup', zh: '碰撞安全後備' },
        color: '#DC2626',
        kind: 'force',
      },
    ],
    predictQuestion: {
      en: 'Why does the code check `0 < d < STOP_MM` instead of just `d < STOP_MM`?',
      zh: '為甚麼程式要寫 `0 < d < STOP_MM`，而不只寫 `d < STOP_MM`？',
    },
    predictHint: {
      en: 'Remember what the sensor returns when it sees nothing at all!',
      zh: '想一想感應器「甚麼都看不到」時會回傳甚麼數字！',
    },
    predictOptions: [
      {
        id: 'neg1',
        label: { en: 'Because "sees nothing" returns -1, which is less than STOP_MM!', zh: '因為「看不到」會回傳 -1，而 -1 比 STOP_MM 小！' },
        correct: true,
        feedback: {
          en: 'Brilliant! Without `0 < d`, a reading of -1 would fool the robot into stopping instantly!',
          zh: '太聰明了！如果沒有 `0 < d`，感應器回傳 -1 時會令機械人誤以為撞牆而馬上停下！',
        },
      },
      {
        id: 'speed',
        label: { en: 'To make the motors drive twice as fast', zh: '為了讓摩打轉得快兩倍' },
        correct: false,
        feedback: {
          en: 'Not speed! It protects against the special -1 "nothing seen" reading.',
          zh: '不是速度喔！這是為了避免把 -1（看不到）當成牆太近。',
        },
      },
      {
        id: 'battery',
        label: { en: 'To save battery power on the Build HAT', zh: '為了幫 Build HAT 省電' },
        correct: false,
        feedback: {
          en: 'Good thought, but the real reason is filtering out -1 when the sensor sees nothing.',
          zh: '不錯的想法，不過真正原因是過濾掉感應器回傳的 -1。',
        },
      },
    ],
    challenge: {
      en: 'Lower STOP_MM from 300 to 150 or 80. Then toggle "Sensor Misses Wall (-1)" to watch Port D save the robot!',
      zh: '挑戰：把 STOP_MM 從 300 調低到 150 或 80。再開啟「距離感應器睇漏眼 (-1)」，看看力量感應器怎樣救車！',
    },
    discussions: [
      { en: 'Why does a faster robot need a bigger STOP_MM?', zh: '車開得越快，STOP_MM 為甚麼要越大？' },
      { en: 'What does -1 mean when returned by the distance sensor?', zh: '感應器回傳 -1 是甚麼意思？為甚麼要檢查 `0 < d`？' },
      { en: 'Where do real cars or elevators use a backup safety sensor?', zh: '現實中的汽車或電梯在哪裏會用到雙重後備感應器？' },
    ],
    guidedCode: `"""Lesson 4 · Guided version (Grade 5)
The robot must stop before the wall. Fill in ✏️ and PREDICT where it will stop.
機械人要在撞牆前停下。填 ✏️，並預測它會停在哪裏。"""

from buildhat import DistanceSensor, ForceSensor, Motor

left = Motor("A")
right = Motor("B")
eye = DistanceSensor("C")
bump = ForceSensor("D")   # backup: triggers only on real contact

STOP_MM = 300     # ✏️ 300 mm = 30 cm. Try 200, then 100.
SPEED = 30        # ✏️ faster robots need a bigger STOP_MM. Why?

left.start(-SPEED)
right.start(SPEED)

while True:
    d = eye.get_distance()
    if 0 < d < STOP_MM:              # THINK: is the wall too close?
        left.stop()                  # ACT
        right.stop()
        print("Stopped", d, "mm from the wall")
        break
    if bump.is_pressed():            # THINK: did we touch it anyway?
        left.stop()
        right.stop()
        print("Bump backup caught it!")
        break`,
    fullCode: `"""Lesson 4 · Robot eyes  —  Stop before you hit the wall
Big idea: SENSE → THINK → ACT.
Why two sensors? Distance can return -1 ("sees nothing"). Force only presses on contact."""

from buildhat import DistanceSensor, ForceSensor, Motor

left = Motor("A")
right = Motor("B")
eye = DistanceSensor("C")
bump = ForceSensor("D")

STOP_MM = 150     # stop when the wall is closer than 15 cm
SPEED = 40

left.start(-SPEED)      # wheels face opposite ways
right.start(SPEED)

while True:
    d = eye.get_distance()
    if 0 < d < STOP_MM:
        left.stop()
        right.stop()
        print("Wall at", d, "mm. Stopped!")
        break
    if bump.is_pressed():
        left.stop()
        right.stop()
        print("Bump sensor caught it -- the distance sensor missed this one!")
        break`,
    cliCommand: 'robotlab lesson 4',
  },
  {
    id: 5,
    slug: '05_seeing_colour',
    filenameGuided: 'guided_colour_trainer.py',
    filenameFull: 'colour_trainer.py',
    title: {
      en: 'Seeing colour',
      zh: '看見顏色',
    },
    subtitle: {
      en: 'Your First AI Classifier!',
      zh: '你的第一個 AI 分類器！',
    },
    duration: {
      en: '15 min',
      zh: '15 分鐘',
    },
    accent: '#DC2626',
    accentSoft: '#FEE2E2',
    bigIdea: {
      en: 'We don’t write rules like "R > 150". We show EXAMPLES and pick the closest match (Nearest Neighbour)!',
      zh: '我們不寫「R > 150」這種死規則，而是給機械人看「例子」，找最接近的顏色（最近鄰）！',
    },
    aiThread: {
      en: 'Machine Learning: Your robot just learned from data! Better examples = smarter guesses.',
      zh: '機器學習：你的機械人剛從數據中學會認顏色！例子越多越準確。',
    },
    senseThinkAct: {
      sense: true,
      think: true,
      act: true,
    },
    storyPanels: [
      {
        speaker: 'botto',
        mood: 'excited',
        line: {
          en: 'Big milestone! Plug the Colour Sensor into Port D facing down at a LEGO brick.',
          zh: '大里程碑！把顏色感應器插進接口 D，向下對着 LEGO 積木。',
        },
      },
      {
        speaker: 'botto',
        mood: 'teaching',
        line: {
          en: 'Teach me examples first! Then drop any mystery brick and watch me measure RGB distance with math.dist().',
          zh: '先教我看例子！然後放任何神秘積木，看我怎樣用距離公式猜出它是甚麼顏色！',
        },
      },
    ],
    buildSteps: [
      {
        en: 'Plug the LEGO Colour Sensor into Port D.',
        zh: '把 LEGO 顏色感應器插進接口 D。',
      },
      {
        en: 'Mount it pointing downward about 1–2 cm above your bricks.',
        zh: '把它向下固定在距離積木約 1–2 厘米的位置。',
      },
      {
        en: 'Gather Red, Green, Blue, and Yellow bricks for training!',
        zh: '準備好紅、綠、藍、黃四種顏色的積木來訓練 AI！',
      },
    ],
    ports: [
      {
        port: 'D',
        part: { en: 'Colour Sensor', zh: '顏色感應器' },
        role: { en: 'Reads (R, G, B) numbers', zh: '讀取 (R, G, B) 數值' },
        color: '#DC2626',
        kind: 'colour',
      },
    ],
    predictQuestion: {
      en: 'If the lights in the room suddenly get dim, what happens to the robot’s colour guesses?',
      zh: '如果課室的燈光突然變暗，機械人猜顏色會有甚麼變化？',
    },
    predictHint: {
      en: 'Dim light makes every RGB number smaller (darker)!',
      zh: '燈光變暗會令所有 RGB 數值都變小（變深色）！',
    },
    predictOptions: [
      {
        id: 'same',
        label: { en: 'Nothing changes — colours always look the same', zh: '完全沒分別，顏色永遠一樣' },
        correct: false,
        feedback: {
          en: 'Actually, darker light shifts all the RGB readings lower, which can confuse the distance match!',
          zh: '其實燈光變暗會令 RGB 讀數整體下降，很容易令距離計算搞錯喔！',
        },
      },
      {
        id: 'confused',
        label: { en: 'RGB numbers shift darker, so distance gets bigger and guesses can miss!', zh: 'RGB 讀數變暗，距離變大，可能會猜錯！' },
        correct: true,
        feedback: {
          en: 'You think like an AI engineer! Training data must match real-world lighting.',
          zh: '你已經像個 AI 工程師了！訓練數據的燈光最好與實際使用時一樣。',
        },
      },
      {
        id: 'faster',
        label: { en: 'The sensor learns twice as fast', zh: '感應器會學得快兩倍' },
        correct: false,
        feedback: {
          en: 'Darker light adds noise rather than speed — try the Dim Lighting toggle in Step 3!',
          zh: '變暗不會學得更快，反而會干擾判斷——去第 3 步按「調暗燈光」試試吧！',
        },
      },
    ],
    challenge: {
      en: 'Train all 4 colours, then flip on "Dim Lighting" and test a mystery brick. Watch the distance number grow!',
      zh: '挑戰：先訓練四種顏色，再開啟「調暗燈光」測試神秘積木，看看距離誤差怎樣變大！',
    },
    discussions: [
      { en: 'What happens if you only give 1 example per colour?', zh: '如果每種顏色只給一個例子，會怎樣？' },
      { en: 'Why did dim lighting change the RGB distance?', zh: '燈光暗了，結果會改變嗎？為甚麼？' },
      { en: 'How is "nearest neighbour" different from writing fixed if/else rules?', zh: '「最近鄰」和寫死 `if R > 150` 規則有甚麼不同？' },
    ],
    guidedCode: `"""Lesson 5 · Guided version (Grade 5)
Teach the robot TWO colours first. Then add more in ✏️ and see if it still works.
先教機械人兩種顏色，再在 ✏️ 加更多，看看它是否仍然認得。"""

import math
from buildhat import ColorSensor

eye = ColorSensor("D")

COLOURS = ["red", "blue"]      # ✏️ add "green" and "yellow" when it works
examples = []

for colour in COLOURS:
    input(f"Show me a {colour} brick and press Enter ")
    examples.append((colour, eye.get_color_rgb()[:3]))

while True:
    if input("Press Enter to guess, or type q to stop ") == "q":
        break
    seen = eye.get_color_rgb()[:3]
    colour, _rgb = min(examples, key=lambda ex: math.dist(seen, ex[1]))
    print("I think it is", colour)`,
    fullCode: `"""Lesson 5 · Seeing colour  —  Train the robot to know colours (your first AI!)
Big idea: shown EXAMPLES, it guesses the colour whose examples are closest ("nearest neighbour")."""

import math
from buildhat import ColorSensor

eye = ColorSensor("D")
COLOURS = ["red", "green", "blue", "yellow"]
EXAMPLES_PER_COLOUR = 3

examples = []
for colour in COLOURS:
    for n in range(EXAMPLES_PER_COLOUR):
        input(f"Put a {colour.upper()} brick under sensor ({n + 1}/{EXAMPLES_PER_COLOUR}) ")
        rgb = eye.get_color_rgb()[:3]
        examples.append({"colour": colour, "rgb": rgb})
        print("   saw", rgb)

def guess(rgb, examples):
    best = min(examples, key=lambda ex: math.dist(rgb, ex["rgb"]))
    return best["colour"], round(math.dist(rgb, ex["rgb"]))

for _ in range(4):
    rgb = eye.get_color_rgb()[:3]
    colour, how_far = guess(rgb, examples)
    print(f"   I think it is {colour.upper()} (difference {how_far}, smaller = surer)")`,
    cliCommand: 'robotlab lesson 5',
  },
  {
    id: 6,
    slug: '06_teach_the_machine',
    filenameGuided: 'check_model.py',
    filenameFull: 'check_model.py',
    title: {
      en: 'Teach the machine',
      zh: '教導機器',
    },
    subtitle: {
      en: 'Train an AI With Your Own Hand Signs',
      zh: '用你自己的手勢訓練 AI',
    },
    duration: {
      en: '20 min',
      zh: '20 分鐘',
    },
    accent: '#9333EA',
    accentSoft: '#F3E8FF',
    bigIdea: {
      en: 'An AI is TRAINED with examples, not programmed with rules. Today: no motors, just watch the AI guess.',
      zh: 'AI 是用例子「訓練」出來的，不是寫死規則。今天不駁摩打，只看 AI 怎樣猜。',
    },
    aiThread: {
      en: 'Fairness: if the model only ever saw ONE student’s hand, is it fair to everyone else in class?',
      zh: '公平性：如果模型只看過一位同學的手，對班上其他人公平嗎？',
    },
    senseThinkAct: {
      sense: true,
      think: true,
      act: false,
    },
    storyPanels: [
      {
        speaker: 'botto',
        mood: 'excited',
        line: {
          en: 'No LEGO today! We train my new camera eye on https://teachablemachine.withgoogle.com with YOUR hand signs.',
          zh: '今天不用 LEGO！我們在 https://teachablemachine.withgoogle.com 用你的手勢，訓練我的新攝影機眼睛。',
        },
      },
      {
        speaker: 'botto',
        mood: 'teaching',
        line: {
          en: 'Five classes: forward, stop, left, right, and nothing (empty background!). Without "nothing" I must always pick a sign, even when you are just walking past.',
          zh: '五個分類：forward、stop、left、right，還有 nothing（空背景）！沒有 nothing，就算你只是路過，我都一定要亂猜一個手勢。',
        },
      },
      {
        speaker: 'botto',
        mood: 'thinking',
        line: {
          en: 'After training, export it as a TensorFlow Lite file and I will show you a confidence bar, not a certainty — try to fool me!',
          zh: '訓練完畢後，匯出做 TensorFlow Lite 檔案，我會顯示信心百分比，不是肯定答案——試試騙倒我吧！',
        },
      },
    ],
    buildSteps: [
      {
        en: 'On a laptop: open Teachable Machine → Image Project → Standard image model.',
        zh: '在電腦上：打開 Teachable Machine → Image Project → Standard image model。',
      },
      {
        en: 'Make 5 classes named exactly forward, stop, left, right, nothing — record 100+ photos each.',
        zh: '建立 5 個分類，名稱必須是 forward、stop、left、right、nothing——每個拍 100 張以上。',
      },
      {
        en: 'Click Train, then Export → TensorFlow Lite → Floating point, and copy the .tflite + labels.txt to the Pi.',
        zh: '按 Train 訓練，再 Export → TensorFlow Lite → Floating point，把 .tflite 和 labels.txt 複製到 Pi。',
      },
    ],
    ports: [],
    predictQuestion: {
      en: 'Why does the class list include "nothing" as well as the four hand signs?',
      zh: '為甚麼分類列表除了四個手勢，還要加一個「nothing」？',
    },
    predictHint: {
      en: 'Think about what the camera sees between signs — an empty room, or someone just walking by.',
      zh: '想一想在做手勢之間，鏡頭看到甚麼——空蕩蕩的房間，或者有人路過。',
    },
    predictOptions: [
      {
        id: 'forced',
        label: { en: 'Without it, the AI would be FORCED to pick a real sign for an empty room', zh: '沒有它，AI 看到空房間也一定要亂猜一個真實手勢' },
        correct: true,
        feedback: {
          en: 'Exactly! A classifier always outputs its BEST guess among its trained classes — "nothing" gives it a safe, honest answer for "none of the above."',
          zh: '答對了！分類器永遠要在已訓練的分類中選一個「最似」的答案——「nothing」就是給它一個誠實的「以上皆非」選項。',
        },
      },
      {
        id: 'speed',
        label: { en: 'It makes the camera take photos faster', zh: '它可以令鏡頭拍照速度變快' },
        correct: false,
        feedback: {
          en: 'Not speed — it is about giving the AI a true answer for "I see no hand sign at all."',
          zh: '不是速度——而是讓 AI 有一個「我看不到任何手勢」的誠實答案。',
        },
      },
      {
        id: 'battery',
        label: { en: 'It saves battery power on the Raspberry Pi', zh: '它可以幫 Raspberry Pi 省電' },
        correct: false,
        feedback: {
          en: 'Good guess, but the real reason is giving the model a class for "empty background," not power saving.',
          zh: '估得不錯，不過真正原因是給模型一個「空背景」的分類，不是省電。',
        },
      },
    ],
    challenge: {
      en: 'Show each sign, then try to fool the model: someone else’s hand, dim light, standing far away. Which sign gets confused most?',
      zh: '挑戰：逐一做出每個手勢，再試試騙倒模型：用別人的手、調暗燈光、站遠一點。哪個手勢最容易被搞亂？',
    },
    discussions: [
      { en: 'Which sign was easiest to confuse, and why?', zh: '哪個手勢最容易被認錯？為甚麼？' },
      { en: 'If the model only ever saw one student’s hand, is it fair to everyone else?', zh: '如果模型只看過一位同學的手，對其他人公平嗎？' },
      { en: 'Is it better to add more training examples, or to write more code? Why?', zh: '加更多訓練例子比較好，還是寫更多程式比較好？為甚麼？' },
    ],
    guidedCode: `"""Lesson 6 · Guided version (Grade 5)
Show two signs first: forward and stop. PREDICT the confidence before you run it.
先試兩個手勢：forward 和 stop。執行前先預測信心百分比。"""

from aieye import AIEye

eye = AIEye()
SIGNS_TO_TRY = ["forward", "stop"]   # ✏️ add "left" and "right" once these work

print("Show me a sign. Ctrl+C to finish.")
while True:
    sign, confidence = eye.see()
    if sign == "quit":
        break
    print(sign, f"{confidence:.0%} sure")`,
    fullCode: `"""Lesson 6 · Teach the machine  —  Test YOUR model before it drives anything
Run:  robotlab lesson 6          (camera on the Pi)
      robotlab lesson 6 --sim    (type signs instead)
Experiments: someone else's hand? dim lights? standing far away?
Write down what fooled your model -- better examples fix it, not more code."""

from aieye import AIEye
import time

eye = AIEye()
print("Show your hand signs to the camera. Ctrl+C to finish.\\n")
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
    eye.close()`,
    cliCommand: 'robotlab lesson 6',
  },
  {
    id: 7,
    slug: '07_ai_driver',
    filenameGuided: 'guided_hand_sign_driver.py',
    filenameFull: 'hand_sign_driver.py',
    title: {
      en: 'AI driver',
      zh: 'AI 司機',
    },
    subtitle: {
      en: 'The Car Obeys Your Hand Signs',
      zh: '車子聽從你的手勢',
    },
    duration: {
      en: '20 min',
      zh: '20 分鐘',
    },
    accent: '#0891B2',
    accentSoft: '#CFFAFE',
    bigIdea: {
      en: 'AI inside a robot: the AI only NAMES what it sees. YOUR CODE decides what to do, and only when it is sure enough.',
      zh: '機械人裏的 AI：AI 只會「講出」它看到甚麼，真正決定要不要行動的，是你的程式碼——而且只在它夠肯定時才行動。',
    },
    aiThread: {
      en: 'The leash: "stop" always works, even at low confidence. Why give stop a special exception?',
      zh: '安全繩：即使信心很低，「stop」永遠有效。為甚麼要給 stop 一個特別待遇？',
    },
    senseThinkAct: {
      sense: true,
      think: true,
      act: true,
    },
    storyPanels: [
      {
        speaker: 'botto',
        mood: 'excited',
        line: {
          en: 'Same car as lesson 3 (left = Port A, right = Port B), but now my camera eye drives it instead of your code numbers!',
          zh: '和第 3 課同一部車（左輪接口 A，右輪接口 B），不過這次由我的攝影機眼睛駕駛，不再是你打的數字！',
        },
      },
      {
        speaker: 'botto',
        mood: 'teaching',
        line: {
          en: 'SURE_ENOUGH = 0.80 means: only act when I am at least 80% sure. Below that, I do nothing — except "stop", which always works.',
          zh: 'SURE_ENOUGH = 0.80 即是：我至少有 80% 把握才會行動。不夠的話就甚麼都不做——除了「stop」，它永遠有效。',
        },
      },
    ],
    buildSteps: [
      {
        en: 'Reuse the lesson 3 driving base: left wheel on Port A, right wheel on Port B.',
        zh: '重用第 3 課的行車底盤：左輪摩打接口 A，右輪摩打接口 B。',
      },
      {
        en: 'Mount the Pi camera facing you, the driver, not the floor.',
        zh: '把 Pi 攝影機對準你（司機），不要對着地面。',
      },
      {
        en: 'Copy your lesson 6 model files into models/gestures/ before running.',
        zh: '執行前，把第 6 課的模型檔案複製到 models/gestures/。',
      },
    ],
    ports: [
      {
        port: 'A',
        part: { en: 'Left Wheel Motor', zh: '左輪摩打' },
        role: { en: 'Obeys the AI eye', zh: '聽從 AI 眼睛指揮' },
        color: '#0891B2',
        kind: 'motor',
      },
      {
        port: 'B',
        part: { en: 'Right Wheel Motor', zh: '右輪摩打' },
        role: { en: 'Obeys the AI eye', zh: '聽從 AI 眼睛指揮' },
        color: '#D97706',
        kind: 'motor',
      },
    ],
    predictQuestion: {
      en: 'The camera sees "left" but only 55% sure, while SURE_ENOUGH = 0.80. What does the car do?',
      zh: '攝影機看到「left」，但只有 55% 把握，而 SURE_ENOUGH = 0.80。車子會怎樣？',
    },
    predictHint: {
      en: 'Compare 55% to the SURE_ENOUGH line — and remember "stop" is the only sign with no minimum.',
      zh: '比較一下 55% 和 SURE_ENOUGH 的界線——記住只有「stop」沒有最低要求。',
    },
    predictOptions: [
      {
        id: 'ignore',
        label: { en: 'Nothing changes — 55% is below 80%, so the guess is ignored', zh: '甚麼都不變——55% 低過 80%，這個猜測會被忽略' },
        correct: true,
        feedback: {
          en: 'Right! Below SURE_ENOUGH the code simply does not act on it — the car keeps doing whatever it was already doing.',
          zh: '答對了！信心低過 SURE_ENOUGH，程式就不會行動——車子會繼續做原本正在做的事。',
        },
      },
      {
        id: 'turnsLeft',
        label: { en: 'It turns left anyway, just a bit slower', zh: '它還是會轉左，只是慢一點' },
        correct: false,
        feedback: {
          en: 'Not quite — the code checks `confidence >= SURE_ENOUGH` before acting at all. It is all-or-nothing, not a speed dial.',
          zh: '不對——程式會先檢查 `confidence >= SURE_ENOUGH` 才決定行不行動，這是「要不要做」，不是「做多快」。',
        },
      },
      {
        id: 'stops',
        label: { en: 'It stops immediately, since it is unsure', zh: '它會立即停下來，因為不肯定' },
        correct: false,
        feedback: {
          en: 'Close thinking, but only "stop" itself is special-cased to always work. An unsure "left" is simply skipped, not converted to a stop.',
          zh: '想法接近，但只有「stop」本身有特別待遇，永遠有效。不肯定的「left」只會被跳過，不會自動變成停車。',
        },
      },
    ],
    challenge: {
      en: 'Drag SURE_ENOUGH down to 0.30 and up to 0.99. At which setting does the car start reacting to noise? At which does it almost never move?',
      zh: '挑戰：把 SURE_ENOUGH 拉低到 0.30，再拉高到 0.99。幾多時車子開始對雜訊有反應？幾多時它幾乎完全不動？',
    },
    discussions: [
      { en: 'Why does "stop" get to skip the SURE_ENOUGH check when every other sign does not?', zh: '為甚麼「stop」可以跳過 SURE_ENOUGH 檢查，其他手勢不可以？' },
      { en: 'The AI only ever NAMES a sign and a confidence. What is the one thing only your code decides?', zh: 'AI 只會講出手勢名稱和信心百分比，甚麼才是只有你的程式碼能決定的事？' },
      { en: 'Where else might "suggest, don’t decide" matter — self-driving cars? Medical AI?', zh: '「AI 建議，人/程式決定」這個原則，在甚麼地方同樣重要？自動駕駛？醫療 AI？' },
    ],
    guidedCode: `"""Lesson 7 · Guided version (Grade 5)
The car knows "forward" and "stop". Fill in ✏️ to teach it "left" and "right" too.
車子認得 "forward" 和 "stop"。填 ✏️ 教它 "left" 和 "right"。"""

from buildhat import Motor
from aieye import AIEye

left = Motor("A")
right = Motor("B")
eye = AIEye()
SURE_ENOUGH = 0.80   # ✏️ try 0.30, then 0.99. What happens?

try:
    while True:
        sign, confidence = eye.see()
        if sign == "quit":
            break
        if sign == "stop":                # stopping is always allowed, even when unsure
            left.stop()
            right.stop()
        elif confidence < SURE_ENOUGH:
            continue                      # not sure: do nothing
        elif sign == "forward":
            left.start(-30)
            right.start(30)
        # ✏️ add:  elif sign == "left":   both motors start(30)
        # ✏️ add:  elif sign == "right":  both motors start(-30)
        else:
            left.stop()
            right.stop()
finally:
    left.stop()
    right.stop()
    eye.close()`,
    fullCode: `"""Lesson 7 · AI driver  —  The car obeys your hand signs
Big idea: AI inside a robot.
  The AI only NAMES what it sees ("stop", 94% sure).
  YOUR CODE decides what to do about it, and only when the AI is sure enough."""

from buildhat import Motor
from aieye import AIEye

left = Motor("A")
right = Motor("B")
eye = AIEye()

SURE_ENOUGH = 0.80      # only act when the AI is at least 80% sure
SPEED = 30

def act(sign):
    if sign == "forward":
        left.start(-SPEED)
        right.start(SPEED)
    elif sign == "left":
        left.start(SPEED)
        right.start(SPEED)
    elif sign == "right":
        left.start(-SPEED)
        right.start(-SPEED)
    else:                     # "stop", "nothing", or anything we don't know
        left.stop()
        right.stop()

print("Show a sign: forward, left, right, stop.  Ctrl+C to quit.")
last = None
try:
    while True:
        sign, confidence = eye.see()
        if sign == "quit":
            break
        if sign == "stop":                  # stopping is always allowed, even when unsure
            act("stop")
            last = "stop"
        elif confidence >= SURE_ENOUGH and sign != last:
            print(f"  {sign} ({confidence:.0%} sure)")
            act(sign)
            last = sign                     # remember only signs we ACTED on, not unsure guesses
finally:
    act("stop")
    eye.close()
    print("Motors stopped.")`,
    cliCommand: 'robotlab lesson 7',
  },
];

export const UI = {
  nav: {
    journey: { en: 'Journey', zh: '學習地圖' },
    lessons: { en: 'Lessons', zh: '課堂' },
    voice: { en: 'Voice', zh: '語音控制' },
    hardware: { en: 'Hardware', zh: '硬件設定' },
    audit: { en: 'UX Audit', zh: 'UX 改善建議' },
  },
  steps: {
    story: { en: '1. Story & Build', zh: '1. 故事與組裝' },
    predict: { en: '2. Predict', zh: '2. 先預測' },
    code: { en: '3. Code & Watch', zh: '3. 程式與模擬' },
    reflect: { en: '4. Reflect', zh: '4. 討論與完成' },
  },
  common: {
    run: { en: 'Run Simulation', zh: '執行模擬' },
    running: { en: 'Running…', zh: '執行中…' },
    reset: { en: 'Reset', zh: '重設' },
    savePy: { en: 'Save .py', zh: '下載 .py' },
    next: { en: 'Next', zh: '下一步' },
    prev: { en: 'Back', zh: '上一步' },
    complete: { en: 'Mark Complete', zh: '標記完成' },
    completed: { en: 'Completed', zh: '已完成' },
    guided: { en: 'Guided (Grade 5)', zh: '初級版（小五）' },
    full: { en: 'Full (Grades 6–7)', zh: '完整版（小六至中一）' },
    sense: { en: 'Sense', zh: '感知' },
    think: { en: 'Think', zh: '思考' },
    act: { en: 'Act', zh: '行動' },
    console: { en: 'Pretend Robot Log', zh: '模擬機械人紀錄' },
    showRawCode: { en: 'Show Python Code', zh: '查看 Python 程式' },
    hideRawCode: { en: 'Hide Python Code', zh: '隱藏 Python 程式' },
  },
};
