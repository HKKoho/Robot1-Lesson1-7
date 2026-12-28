import { Lang } from '../data/lessons';

export type SpeechLang = 'en-US' | 'zh-HK' | 'zh-TW';

export type RobotCommandType =
  | 'FAN_SLOW'
  | 'FAN_MEDIUM'
  | 'FAN_FAST'
  | 'FAN_REVERSE'
  | 'DRIVE_FORWARD'
  | 'DRIVE_BACK'
  | 'TURN_LEFT'
  | 'TURN_RIGHT'
  | 'DRIVE_SQUARE'
  | 'POINTER_90'
  | 'POINTER_180'
  | 'POINTER_360'
  | 'CHECK_DISTANCE'
  | 'CHECK_COLOUR'
  | 'STOP';

export interface ParsedVoiceCommand {
  type: RobotCommandType;
  rawText: string;
  title: { en: string; zh: string };
  reply: { en: string; zh: string };
  pythonLine: string;
  motorA: number;
  motorB: number;
  durationSec: number;
  portLabel: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onresult: ((ev: {
    resultIndex: number;
    results: ArrayLike<{
      isFinal: boolean;
      0: { transcript: string; confidence?: number };
    }>;
  }) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechCtor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionCtor(): SpeechCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isTTSSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Picks the best matching native iOS/Android voice for English, Cantonese (zh-HK), or Mandarin (zh-TW).
 */
function pickVoice(lang: SpeechLang): SpeechSynthesisVoice | null {
  if (!isTTSSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
  if (exact) return exact;
  const prefix = lang.split('-')[0].toLowerCase();
  const zhFallback =
    lang === 'zh-HK'
      ? voices.find((v) => /hk|yue|cantonese/i.test(`${v.lang} ${v.name}`))
      : null;
  return (
    zhFallback ||
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
    voices[0]
  );
}

/**
 * iOS Safari requires speechSynthesis to be triggered inside a direct user tap first.
 * Calling unlockTTS() on the first button tap wakes up the audio engine reliably.
 */
export function unlockTTS(): void {
  if (!isTTSSupported()) return;
  try {
    const u = new SpeechSynthesisUtterance('');
    u.volume = 0;
    window.speechSynthesis.speak(u);
  } catch {
    // Safe no-op on restricted webviews
  }
}

export function stopSpeaking(): void {
  if (!isTTSSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Safe no-op
  }
}

export function speakText(
  text: string,
  lang: SpeechLang,
  options?: { rate?: number; pitch?: number; onStart?: () => void; onEnd?: () => void }
): boolean {
  if (!isTTSSupported()) {
    options?.onEnd?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    const voice = pickVoice(lang);
    if (voice) utter.voice = voice;
    utter.rate = options?.rate ?? 0.98;
    utter.pitch = options?.pitch ?? 1.05;
    utter.onstart = () => options?.onStart?.();
    utter.onend = () => options?.onEnd?.();
    utter.onerror = () => options?.onEnd?.();
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    options?.onEnd?.();
    return false;
  }
}

export function defaultSpeechLang(appLang: Lang): SpeechLang {
  return appLang === 'zh' ? 'zh-HK' : 'en-US';
}

/**
 * Parses natural spoken English, Cantonese, or Traditional Chinese commands
 * into real Build HAT motor/sensor actions matching RoboticLego/Robot1-Lesson1-7.
 */
export function parseVoiceCommand(transcript: string): ParsedVoiceCommand | null {
  const t = transcript.trim().toLowerCase();
  if (!t) return null;

  const make = (
    type: RobotCommandType,
    titleEn: string,
    titleZh: string,
    replyEn: string,
    replyZh: string,
    pythonLine: string,
    motorA: number,
    motorB: number,
    durationSec: number,
    portLabel: string
  ): ParsedVoiceCommand => ({
    type,
    rawText: transcript.trim(),
    title: { en: titleEn, zh: titleZh },
    reply: { en: replyEn, zh: replyZh },
    pythonLine,
    motorA,
    motorB,
    durationSec,
    portLabel,
  });

  // Always check STOP first for safety!
  if (/(stop|halt|brake|freeze|emergency|停|煞車|唔好郁|停止|別動)/.test(t)) {
    return make(
      'STOP',
      'Emergency Stop',
      '緊急停車',
      'Stopping all motors right now!',
      '收到！全部摩打立即停低！',
      'left.stop(); right.stop()',
      0,
      0,
      0,
      'Ports A & B'
    );
  }

  // Lesson 1: Fan speeds & reverse
  if (/(reverse|backward|backwards|other way|counter|倒轉|反轉|逆時針|向後轉)/.test(t) && /(fan|spin|風扇|轉)/.test(t)) {
    return make(
      'FAN_REVERSE',
      'Fan Reverse (-50)',
      '風扇倒轉 (-50)',
      'Spinning the fan backwards at speed minus fifty.',
      '風扇以負五十速度倒轉！',
      'fan.run_for_seconds(3, speed=-50)',
      -50,
      0,
      3,
      'Port A'
    );
  }

  if (/(fast|turbo|max|100|full speed|好快|快啲|全速|最高速|高速)/.test(t)) {
    return make(
      'FAN_FAST',
      'Spin Fast (100)',
      '全速轉動 (100)',
      'Hold on! Spinning Port A at full speed one hundred!',
      '抓穩呀！接口 A 全速一百轉動！',
      'fan.run_for_seconds(3, speed=100)',
      100,
      0,
      3,
      'Port A'
    );
  }

  if (/(slow|gentle|20|慢啲|慢速|慢慢|輕輕)/.test(t)) {
    return make(
      'FAN_SLOW',
      'Spin Slow (20)',
      '慢速轉動 (20)',
      'Spinning gently at speed twenty.',
      '慢慢以速度二十轉動。',
      'fan.run_for_seconds(3, speed=20)',
      20,
      0,
      3,
      'Port A'
    );
  }

  if (/(medium|fan|spin|on|start|開風扇|風扇|轉動|開始轉)/.test(t) && !/(square|forward|drive|正方形|向前|行)/.test(t)) {
    return make(
      'FAN_MEDIUM',
      'Spin Fan (50)',
      '轉動風扇 (50)',
      'Fan spinning at medium speed fifty.',
      '風扇以中速五十轉動！',
      'fan.run_for_seconds(3, speed=50)',
      50,
      0,
      3,
      'Port A'
    );
  }

  // Lesson 2: Pointer degrees
  if (/(360|full turn|circle|一圈|一個圈|三百六十)/.test(t)) {
    return make(
      'POINTER_360',
      'Turn 360°',
      '轉動 360° 一圈',
      'Turning one full circle, three hundred sixty degrees!',
      '轉一個完整圈，三百六十度！',
      'motor.run_for_degrees(360, speed=40)',
      40,
      0,
      1.6,
      'Port A'
    );
  }

  if (/(180|half turn|半圈|半個圈|一百八十)/.test(t)) {
    return make(
      'POINTER_180',
      'Turn -180°',
      '倒轉 -180° 半圈',
      'Turning half a circle back, minus one hundred eighty degrees.',
      '向後退半個圈，負一百八十度。',
      'motor.run_for_degrees(-180, speed=40)',
      -40,
      0,
      1.1,
      'Port A'
    );
  }

  if (/(90|quarter|九十|四分之一)/.test(t)) {
    return make(
      'POINTER_90',
      'Turn 90°',
      '轉動 90°',
      'Turning a quarter circle, ninety degrees.',
      '轉動四分之一圈，九十度！',
      'motor.run_for_degrees(90, speed=40)',
      40,
      0,
      0.8,
      'Port A'
    );
  }

  // Lesson 3: Driving base
  if (/(square|正方形|四方形)/.test(t)) {
    return make(
      'DRIVE_SQUARE',
      'Drive a Square',
      '行一個正方形',
      'Driving a four-sided square! Forward and turn, four times.',
      '開始行正方形！前進加轉彎重複四次！',
      'for side in range(4): drive_forward(720); turn_right(200)',
      -40,
      40,
      4,
      'Ports A & B'
    );
  }

  if (/(forward|go ahead|drive|move|向前|前行|前進|出發|行前)/.test(t)) {
    return make(
      'DRIVE_FORWARD',
      'Drive Forward',
      '向前行駛',
      'Driving forward. Left wheel minus forty, right wheel plus forty.',
      '向前行！左輪負四十，右輪正四十。',
      'left.run_for_degrees(-720, 40, blocking=False); right.run_for_degrees(720, 40)',
      -40,
      40,
      2,
      'Ports A & B'
    );
  }

  if (/(back|backward|reverse|倒車|向後|退後|後退)/.test(t)) {
    return make(
      'DRIVE_BACK',
      'Drive Backward',
      '向後倒車',
      'Reversing carefully!',
      '小心呀，向後倒車！',
      'left.run_for_degrees(360, 40, blocking=False); right.run_for_degrees(-360, 40)',
      40,
      -40,
      1.8,
      'Ports A & B'
    );
  }

  if (/(left|左轉|轉左|向左)/.test(t)) {
    return make(
      'TURN_LEFT',
      'Turn Left',
      '向左轉彎',
      'Turning left on the spot!',
      '原地向左轉！',
      'left.run_for_degrees(200, 40, blocking=False); right.run_for_degrees(200, 40)',
      40,
      40,
      1.1,
      'Ports A & B'
    );
  }

  if (/(right|右轉|轉右|向右)/.test(t)) {
    return make(
      'TURN_RIGHT',
      'Turn Right',
      '向右轉彎',
      'Turning right on the spot!',
      '原地向右轉！',
      'left.run_for_degrees(-200, 40, blocking=False); right.run_for_degrees(-200, 40)',
      -40,
      -40,
      1.1,
      'Ports A & B'
    );
  }

  // Lesson 4: Distance sensor
  if (/(distance|wall|eye|see|how far|距離|牆|睇距離|有冇牆|多遠)/.test(t)) {
    return make(
      'CHECK_DISTANCE',
      'Check Distance (Port C)',
      '讀取距離感應器',
      'Checking ultrasonic eyes on Port C for any walls ahead.',
      '正在讀取接口 C 距離感應器數值！',
      'd = eye.get_distance(); print("Wall:", d, "mm")',
      0,
      0,
      0.6,
      'Port C'
    );
  }

  // Lesson 5: Colour sensor
  if (/(colour|color|brick|scan|顏色|睇顏色|積木|乜色)/.test(t)) {
    return make(
      'CHECK_COLOUR',
      'Check Colour (Port D)',
      '讀取顏色感應器',
      'Scanning the LEGO brick under Port D colour sensor.',
      '正在用接口 D 顏色感應器掃描積木！',
      'rgb = color_eye.get_color_rgb()[:3]',
      0,
      0,
      0.6,
      'Port D'
    );
  }

  return null;
}

/**
 * Generates a real, self-contained Python HTTP listener for the 9V-powered
 * Raspberry Pi + Build HAT so a student's phone/tablet can control the LEGO
 * robot directly over classroom Wi-Fi!
 */
export function generateVoiceRobotPython(): string {
  return `"""voice_robot.py — Hands-free Voice Control for 9V-Powered LEGO + Build HAT
Drop into bootfs/my_programs on your Pi SD card, then run:
    robotlab run voice_robot

Listens on port 8090 for commands sent from your phone/tablet browser!
Ports match RoboticLego/Robot1-Lesson1-7:
  A = fan motor / left wheel motor
  B = right wheel motor
  C = distance sensor (optional)
  D = force or colour sensor (optional)
"""

from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs
from buildhat import Motor, DistanceSensor, ColorSensor

left = Motor("A")
try:
    right = Motor("B")
except Exception:
    right = None

try:
    eye = DistanceSensor("C")
except Exception:
    eye = None

try:
    colour_eye = ColorSensor("D")
except Exception:
    colour_eye = None

def stop_all():
    left.stop()
    if right:
        right.stop()

def run_action(cmd):
    if cmd == "STOP":
        stop_all()
        return "Stopped all motors"
    if cmd == "FAN_SLOW":
        left.run_for_seconds(3, speed=20)
        return "Port A speed 20"
    if cmd == "FAN_MEDIUM":
        left.run_for_seconds(3, speed=50)
        return "Port A speed 50"
    if cmd == "FAN_FAST":
        left.run_for_seconds(3, speed=100)
        return "Port A speed 100"
    if cmd == "FAN_REVERSE":
        left.run_for_seconds(3, speed=-50)
        return "Port A reverse -50"
    if cmd == "POINTER_90":
        left.run_for_degrees(90, speed=40)
        return "Turned 90 deg"
    if cmd == "POINTER_180":
        left.run_for_degrees(-180, speed=40)
        return "Turned -180 deg"
    if cmd == "POINTER_360":
        left.run_for_degrees(360, speed=40)
        return "Turned 360 deg"
    if right and cmd == "DRIVE_FORWARD":
        left.run_for_degrees(-720, 40, blocking=False)
        right.run_for_degrees(720, 40)
        return "Drove forward"
    if right and cmd == "DRIVE_BACK":
        left.run_for_degrees(360, 40, blocking=False)
        right.run_for_degrees(-360, 40)
        return "Drove backward"
    if right and cmd == "TURN_LEFT":
        left.run_for_degrees(200, 40, blocking=False)
        right.run_for_degrees(200, 40)
        return "Turned left"
    if right and cmd == "TURN_RIGHT":
        left.run_for_degrees(-200, 40, blocking=False)
        right.run_for_degrees(-200, 40)
        return "Turned right"
    if right and cmd == "DRIVE_SQUARE":
        for _ in range(4):
            left.run_for_degrees(-720, 40, blocking=False)
            right.run_for_degrees(720, 40)
            left.run_for_degrees(-200, 40, blocking=False)
            right.run_for_degrees(-200, 40)
        return "Square complete"
    if eye and cmd == "CHECK_DISTANCE":
        return f"Distance: {eye.get_distance()} mm"
    if colour_eye and cmd == "CHECK_COLOUR":
        return f"RGB: {colour_eye.get_color_rgb()[:3]}"
    return f"Ignored: {cmd}"

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        q = parse_qs(urlparse(self.path).query)
        cmd = (q.get("cmd") or [""])[0].upper()
        msg = run_action(cmd)
        print("Voice cmd:", cmd, "->", msg)
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(('{"ok":true,"message":"' + msg + '"}').encode())

if __name__ == "__main__":
    print("Voice Robot listening on http://0.0.0.0:8090/cmd?cmd=FAN_FAST")
    HTTPServer(("0.0.0.0", 8090), Handler).serve_forever()
`;
}
