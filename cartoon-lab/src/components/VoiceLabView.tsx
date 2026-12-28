import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Square,
  Download,
  Wifi,
  Send,
  Smartphone,
  BatteryCharging,
  AlertTriangle,
} from 'lucide-react';
import { Lang } from '../data/lessons';
import { BottoMascot } from './Mascot';
import {
  ParsedVoiceCommand,
  SpeechLang,
  SpeechRecognitionLike,
  defaultSpeechLang,
  generateVoiceRobotPython,
  getSpeechRecognitionCtor,
  isTTSSupported,
  parseVoiceCommand,
  speakText,
  stopSpeaking,
  unlockTTS,
} from '../utils/speech';

interface VoiceLabViewProps {
  lang: Lang;
}

interface LogEntry {
  id: number;
  spoken: string;
  reply: string;
  pythonLine: string;
  portLabel: string;
  sentStatus?: string;
}

const QUICK_PHRASES: { label: { en: string; zh: string }; say: { en: string; zh: string } }[] = [
  { label: { en: 'Fan slow', zh: '慢啲轉' }, say: { en: 'fan slow', zh: '慢啲轉風扇' } },
  { label: { en: 'Fan fast', zh: '快啲轉' }, say: { en: 'spin fast', zh: '快啲轉風扇' } },
  { label: { en: 'Reverse', zh: '風扇倒轉' }, say: { en: 'fan reverse', zh: '風扇倒轉' } },
  { label: { en: 'Turn 90°', zh: '轉 90 度' }, say: { en: 'turn 90 degrees', zh: '轉九十度' } },
  { label: { en: 'Drive forward', zh: '向前行' }, say: { en: 'drive forward', zh: '向前行' } },
  { label: { en: 'Turn right', zh: '轉右' }, say: { en: 'turn right', zh: '轉右' } },
  { label: { en: 'Drive square', zh: '行正方形' }, say: { en: 'drive square', zh: '行正方形' } },
  { label: { en: 'Check distance', zh: '睇距離' }, say: { en: 'check distance', zh: '睇距離' } },
  { label: { en: 'Check colour', zh: '睇顏色' }, say: { en: 'check colour', zh: '睇顏色' } },
];

export const VoiceLabView: React.FC<VoiceLabViewProps> = ({ lang }) => {
  const [speechLang, setSpeechLang] = useState<SpeechLang>(defaultSpeechLang(lang));
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [continuousMode, setContinuousMode] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [manualText, setManualText] = useState('');
  const [micError, setMicError] = useState<string | null>(null);

  // Live robot visual state
  const [motorA, setMotorA] = useState(0);
  const [motorB, setMotorB] = useState(0);
  const [fanAngle, setFanAngle] = useState(0);
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [sensorReadout, setSensorReadout] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // Real Raspberry Pi bridge state
  const [robotHost, setRobotHost] = useState<string>(() => {
    try {
      return localStorage.getItem('robotHost') || '';
    } catch {
      return '';
    }
  });
  const [classCode, setClassCode] = useState('');
  const [liveBridge, setLiveBridge] = useState(false);
  const [bridgeMsg, setBridgeMsg] = useState<string | null>(null);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const rafRef = useRef<number | null>(null);
  const actionTimerRef = useRef<number | null>(null);
  const continuousRef = useRef(continuousMode);
  const logIdRef = useRef(1);

  const sttSupported = Boolean(getSpeechRecognitionCtor());
  const ttsSupported = isTTSSupported();

  useEffect(() => {
    continuousRef.current = continuousMode;
  }, [continuousMode]);

  useEffect(() => {
    setSpeechLang(defaultSpeechLang(lang));
  }, [lang]);

  // Animate spinning fan / wheels smoothly
  useEffect(() => {
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (motorA !== 0) {
        setFanAngle((a) => (a + motorA * 6.5 * dt) % 360);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (actionTimerRef.current) window.clearTimeout(actionTimerRef.current);
      recRef.current?.abort();
      stopSpeaking();
    };
  }, [motorA]);

  const sendToRealPi = useCallback(
    async (cmd: ParsedVoiceCommand): Promise<string | undefined> => {
      if (!liveBridge || !robotHost.trim()) return undefined;
      const base = robotHost.trim().replace(/^https?:\/\//, '').replace(/:\d+$/, '');
      try {
        const res = await fetch(
          `http://${base}:8090/cmd?cmd=${encodeURIComponent(cmd.type)}`,
          { method: 'GET' }
        );
        if (!res.ok) return `HTTP ${res.status}`;
        const j = await res.json();
        return j?.message ? `Pi: ${j.message}` : 'Pi: OK';
      } catch {
        return lang === 'zh' ? '未能連接 Pi:8090' : 'Cannot reach Pi:8090';
      }
    },
    [liveBridge, robotHost, lang]
  );

  const executeTranscript = useCallback(
    async (text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      const parsed = parseVoiceCommand(cleaned);
      if (!parsed) {
        const unknownMsg =
          speechLang === 'en-US'
            ? `I heard "${cleaned}", try saying fan fast, drive forward, or stop.`
            : `我聽到「${cleaned}」，試下講：開風扇、快啲、向前行、或者停車！`;
        if (ttsEnabled) {
          speakText(unknownMsg, speechLang, {
            onStart: () => setSpeaking(true),
            onEnd: () => setSpeaking(false),
          });
        }
        setActiveAction(unknownMsg);
        return;
      }

      if (actionTimerRef.current) window.clearTimeout(actionTimerRef.current);
      setMotorA(parsed.motorA);
      setMotorB(parsed.motorB);
      setActiveAction(parsed.title[lang]);

      if (parsed.type === 'CHECK_DISTANCE') {
        const fakeMm = 140 + Math.floor(Math.random() * 320);
        setSensorReadout(`Port C: ${fakeMm} mm`);
      } else if (parsed.type === 'CHECK_COLOUR') {
        const samples = ['RED (182, 32, 30)', 'GREEN (34, 165, 52)', 'BLUE (32, 54, 174)', 'YELLOW (204, 184, 42)'];
        setSensorReadout(`Port D: ${samples[Math.floor(Math.random() * samples.length)]}`);
      } else {
        setSensorReadout(null);
      }

      const replyText = speechLang === 'en-US' ? parsed.reply.en : parsed.reply.zh;
      if (ttsEnabled) {
        speakText(replyText, speechLang, {
          onStart: () => setSpeaking(true),
          onEnd: () => setSpeaking(false),
        });
      }

      if (parsed.durationSec > 0) {
        actionTimerRef.current = window.setTimeout(() => {
          setMotorA(0);
          setMotorB(0);
        }, parsed.durationSec * 1000);
      }

      const sentStatus = await sendToRealPi(parsed);
      setLogs((prev) => [
        {
          id: logIdRef.current++,
          spoken: cleaned,
          reply: replyText,
          pythonLine: parsed.pythonLine,
          portLabel: parsed.portLabel,
          sentStatus,
        },
        ...prev.slice(0, 7),
      ]);
    },
    [lang, speechLang, ttsEnabled, sendToRealPi]
  );

  const stopListening = useCallback(() => {
    setListening(false);
    setInterimText('');
    try {
      recRef.current?.stop();
    } catch {
      // Safe no-op
    }
  }, []);

  const startListening = useCallback(() => {
    unlockTTS(); // Critical for iPhone / iPad Safari audio output
    setMicError(null);
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicError(
        lang === 'zh'
          ? '此瀏覽器不支援語音辨識。請在 iPhone 使用 Safari 或 Android 使用 Chrome，或先使用下方快捷指令按鈕！'
          : 'Speech recognition is unavailable in this browser. Use Safari on iPhone or Chrome on Android — or tap any quick voice command below.'
      );
      return;
    }

    try {
      recRef.current?.abort();
    } catch {
      // Ignore
    }

    const rec = new Ctor();
    rec.lang = speechLang;
    rec.continuous = continuousRef.current;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      setListening(true);
      setInterimText('');
    };

    rec.onresult = (ev) => {
      let interim = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const chunk = ev.results[i][0]?.transcript || '';
        if (ev.results[i].isFinal) {
          setInterimText('');
          void executeTranscript(chunk);
        } else {
          interim += chunk;
        }
      }
      if (interim) setInterimText(interim);
    };

    rec.onerror = (ev) => {
      if (ev.error === 'no-speech') return;
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        setMicError(
          lang === 'zh'
            ? '請允許咪高峰權限（iPhone 設定 → Safari → 咪高峰，或 Android 瀏覽器網址列鎖頭圖示）。'
            : 'Microphone permission was blocked. Allow mic access in Safari (iPhone) or Chrome (Android) settings.'
        );
      } else {
        setMicError(`${lang === 'zh' ? '語音錯誤' : 'Mic error'}: ${ev.error}`);
      }
      setListening(false);
    };

    rec.onend = () => {
      setListening(false);
      setInterimText('');
    };

    recRef.current = rec;
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }, [lang, speechLang, executeTranscript]);

  const toggleMic = () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleTestVoice = () => {
    unlockTTS();
    const sample =
      speechLang === 'en-US'
        ? 'Hi! I am Botto. Ready to control your 9 volt LEGO robot with your voice!'
        : '你好！我係波圖。準備好用語音控制你部九伏特 LEGO 機械人未？';
    speakText(sample, speechLang, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  const downloadVoiceScript = () => {
    const code = generateVoiceRobotPython();
    const blob = new Blob([code], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'voice_robot.py';
    a.click();
    URL.revokeObjectURL(url);
    setBridgeMsg(
      lang === 'zh'
        ? '已下載 voice_robot.py！放入 SD 卡 bootfs/my_programs 後執行 robotlab run voice_robot。'
        : 'Downloaded voice_robot.py! Copy to bootfs/my_programs on the Pi SD card and run: robotlab run voice_robot'
    );
  };

  const uploadToPi = async () => {
    const host = robotHost.trim();
    if (!host) {
      setBridgeMsg(
        lang === 'zh' ? '請先輸入機械人名稱（例如 robot-04.local）' : 'Enter your robot host first (e.g. robot-04.local).'
      );
      return;
    }
    try {
      localStorage.setItem('robotHost', host);
    } catch {
      // Ignore
    }
    const url =
      (host.includes('://') ? host : `http://${host}${/:\d+$/.test(host) ? '' : ':8080'}`) +
      '/api/upload';
    setBridgeMsg(lang === 'zh' ? '傳送 voice_robot.py 中…' : 'Uploading voice_robot.py…');
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Class-Code': classCode,
        },
        body: JSON.stringify({
          filename: 'voice_robot.py',
          code: generateVoiceRobotPython(),
        }),
      });
      const j = await res.json();
      setBridgeMsg(res.ok ? `✓ ${j.message}` : `✗ ${j.error}`);
    } catch {
      setBridgeMsg(
        lang === 'zh'
          ? `連接不到 ${host}。請確認手機與 Raspberry Pi 在同一個 Wi-Fi。`
          : `Could not reach ${host}. Make sure your phone/tablet and Raspberry Pi are on the same Wi-Fi.`
      );
    }
  };

  const powerLoadPct = Math.min(100, Math.round((Math.abs(motorA) + Math.abs(motorB)) / 2));
  const estVoltage = (9.0 - powerLoadPct * 0.008).toFixed(2);
  const mood = listening ? 'thinking' : speaking ? 'excited' : motorA !== 0 || motorB !== 0 ? 'happy' : 'teaching';

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-sky-700">
            {lang === 'zh'
              ? 'iPhone / Android / 平板雙手組裝模式 · STT + TTS'
              : 'iPhone / Android / Tablet Hands-Free Mode · STT + TTS'}
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            {lang === 'zh' ? '用語音控制你的 9V LEGO 機械人' : 'Control Your 9V LEGO Robot by Voice'}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {lang === 'zh'
              ? '一邊雙手砌 LEGO，一邊直接對住手機或平板講指令。支援英文、廣東話及國語語音辨識（STT）與即時語音回覆（TTS）。'
              : 'Keep both hands on your LEGO bricks while speaking straight into your phone or tablet. Built with English, Cantonese, and Mandarin STT + TTS readback.'}
          </p>
        </div>

        {/* Speech Language Selector */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 self-start">
          {(
            [
              { code: 'en-US', label: 'EN' },
              { code: 'zh-HK', label: '粵語' },
              { code: 'zh-TW', label: '中文' },
            ] as { code: SpeechLang; label: string }[]
          ).map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setSpeechLang(item.code)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                speechLang === item.code
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Giant Mic & Controls + Live 9V LEGO Machine Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Giant Touch-Friendly Voice Controller */}
        <div className="lg:col-span-5 comic-card rounded-3xl p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-600">
              {sttSupported
                ? lang === 'zh'
                  ? '● 瀏覽器支援語音辨識'
                  : '● Voice mic ready'
                : lang === 'zh'
                ? '○ 請改用 Safari / Chrome 或下方按鈕'
                : '○ Use Safari/Chrome or tap buttons'}
            </span>
            <button
              type="button"
              onClick={() => {
                unlockTTS();
                setTtsEnabled((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            >
              {ttsEnabled ? <Volume2 className="w-4 h-4 text-sky-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              {ttsEnabled ? 'TTS ON' : 'TTS OFF'}
            </button>
          </div>

          {/* Giant Hands-Free Mic Trigger */}
          <div className="flex flex-col items-center justify-center py-4 gap-4">
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? 'Stop listening' : 'Start voice command'}
              className={`relative w-32 h-32 rounded-full border-4 border-slate-900 flex flex-col items-center justify-center gap-1.5 font-display font-bold text-sm transition-transform active:scale-95 cursor-pointer ${
                listening
                  ? 'bg-rose-500 text-white shadow-[0_6px_0_#1e293b] animate-pulse'
                  : 'bg-sky-600 hover:bg-sky-700 text-white shadow-[0_6px_0_#1e293b]'
              }`}
            >
              {listening ? <MicOff className="w-9 h-9" /> : <Mic className="w-9 h-9" />}
              <span>
                {listening
                  ? lang === 'zh'
                    ? '聆聽中…'
                    : 'Listening…'
                  : lang === 'zh'
                  ? '按此說話'
                  : 'Tap to Speak'}
              </span>
            </button>

            <div className="text-center min-h-[40px]">
              {interimText ? (
                <p className="text-sm font-semibold text-sky-700">“{interimText}”</p>
              ) : (
                <p className="text-xs text-slate-500 max-w-xs">
                  {lang === 'zh'
                    ? '試講：「快啲轉」、「風扇倒轉」、「向前行」、「行正方形」、「睇距離」或「停車」'
                    : 'Try saying: “fan fast”, “reverse”, “drive forward”, “drive square”, “check distance”, or “stop”'}
                </p>
              )}
            </div>

            {micError && (
              <div className="w-full bg-amber-50 border border-amber-400 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>{micError}</span>
              </div>
            )}
          </div>

          {/* Emergency Stop + Controls */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => void executeTranscript('stop')}
              className="comic-btn w-full inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm py-3 rounded-xl"
            >
              <Square className="w-4 h-4 fill-current" />
              {lang === 'zh' ? '緊急停車 (Stop)' : 'Emergency Stop'}
            </button>

            <div className="flex items-center justify-between gap-2 text-xs">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={continuousMode}
                  onChange={(e) => setContinuousMode(e.target.checked)}
                  className="accent-sky-600 w-4 h-4"
                />
                {lang === 'zh' ? '免提連續聆聽' : 'Continuous hands-free'}
              </label>

              {ttsSupported && (
                <button
                  type="button"
                  onClick={handleTestVoice}
                  className="font-semibold text-sky-700 hover:text-sky-900 underline"
                >
                  {lang === 'zh' ? '測試語音 (TTS)' : 'Test Voice'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Live 9V-Powered LEGO Machine Visualizer + Botto Reply */}
        <div className="lg:col-span-7 stage-grid comic-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              <BatteryCharging className="w-4 h-4 text-emerald-600" />
              {lang === 'zh' ? '9V 電池供電 Build HAT 狀態' : '9V Battery Build HAT Stage'}
            </span>
            <span className="font-mono tabular-nums font-semibold text-slate-700">
              {estVoltage}V · A={motorA} · B={motorB}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center py-2">
            <div className="sm:col-span-5 flex flex-col items-center">
              <BottoMascot mood={mood} size={136} />
              <div className="mt-2 bg-white border-2 border-slate-800 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 text-center max-w-[200px]">
                {activeAction || (lang === 'zh' ? '波圖準備好聽指令！' : 'Botto is listening!')}
              </div>
            </div>

            <div className="sm:col-span-7 flex flex-col items-center gap-3">
              <svg viewBox="0 0 300 180" className="w-full max-w-[300px] h-auto" aria-label="9V battery powered LEGO motor visualizer">
                {/* 9V Battery */}
                <rect x="14" y="54" width="54" height="74" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
                <rect x="26" y="44" width="12" height="10" rx="2" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
                <rect x="44" y="44" width="12" height="10" rx="2" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
                <text x="41" y="96" textAnchor="middle" fill="#FDE047" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">9V</text>

                {/* Power Wire to Build HAT */}
                <path d="M68 92 H112" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" strokeDasharray={powerLoadPct > 0 ? '8 6' : undefined} className={powerLoadPct > 0 ? 'animate-dash-flow' : ''} />

                {/* Build HAT + Spinning Fan (Port A) */}
                <rect x="112" y="46" width="90" height="88" rx="12" fill="#10B981" stroke="#1E293B" strokeWidth="3.5" />
                <text x="157" y="122" textAnchor="middle" fill="#ECFDF5" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Build HAT</text>
                <g transform={`translate(157, 82) rotate(${fanAngle})`}>
                  {[0, 120, 240].map((deg) => (
                    <rect key={deg} x="-5" y="-26" width="10" height="22" rx="5" fill={motorA < 0 ? '#F59E0B' : '#FFFFFF'} stroke="#1E293B" strokeWidth="2" transform={`rotate(${deg})`} />
                  ))}
                  <circle cx="0" cy="0" r="6" fill="#EAB308" stroke="#1E293B" strokeWidth="2" />
                </g>

                {/* Port A & B wheel readout badges */}
                <rect x="218" y="46" width="68" height="38" rx="8" fill={motorA !== 0 ? '#E0F2FE' : '#F1F5F9'} stroke="#1E293B" strokeWidth="2.5" />
                <text x="252" y="63" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A" fontFamily="IBM Plex Mono, monospace">PORT A</text>
                <text x="252" y="77" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0284C7" fontFamily="IBM Plex Mono, monospace">{motorA}</text>

                <rect x="218" y="96" width="68" height="38" rx="8" fill={motorB !== 0 ? '#FEF3C7' : '#F1F5F9'} stroke="#1E293B" strokeWidth="2.5" />
                <text x="252" y="113" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A" fontFamily="IBM Plex Mono, monospace">PORT B</text>
                <text x="252" y="127" textAnchor="middle" fontSize="11" fontWeight="700" fill="#D97706" fontFamily="IBM Plex Mono, monospace">{motorB}</text>

                {/* Power bar */}
                <rect x="112" y="150" width="174" height="10" rx="5" fill="#E2E8F0" stroke="#1E293B" strokeWidth="1.5" />
                <rect x="112" y="150" width={Math.round((powerLoadPct / 100) * 174)} height="10" rx="5" fill="#0284C7" />
              </svg>

              {sensorReadout && (
                <div className="font-mono text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg px-3 py-1.5">
                  {sensorReadout}
                </div>
              )}
            </div>
          </div>

          {/* Type fallback + Quick Voice Phrases */}
          <div className="space-y-3 border-t border-slate-200 pt-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                unlockTTS();
                void executeTranscript(manualText);
                setManualText('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder={lang === 'zh' ? '或直接輸入指令，例如：向前行、快啲轉…' : 'Or type a command: fan fast, drive square…'}
                className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="submit"
                className="comic-btn inline-flex items-center gap-1.5 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-xl whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                {lang === 'zh' ? '執行' : 'Run'}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_PHRASES.map((p) => (
                <button
                  key={p.label.en}
                  type="button"
                  onClick={() => {
                    unlockTTS();
                    void executeTranscript(lang === 'zh' ? p.say.zh : p.say.en);
                  }}
                  className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:border-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  {p.label[lang]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live History Log */}
      {logs.length > 0 && (
        <div className="comic-card-soft rounded-2xl p-5 space-y-2.5">
          <h2 className="font-display font-semibold text-base text-slate-900">
            {lang === 'zh' ? '最近語音指令紀錄' : 'Recent Voice Commands'}
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            {logs.map((entry) => (
              <div key={entry.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="font-semibold text-slate-900">
                    “{entry.spoken}” → <span className="text-sky-700">{entry.reply}</span>
                  </div>
                  <div className="font-mono text-slate-500">{entry.pythonLine}</div>
                </div>
                <div className="flex items-center gap-2 text-slate-500 shrink-0 font-mono">
                  <span>{entry.portLabel}</span>
                  {entry.sentStatus && <span className="text-emerald-700 font-semibold">{entry.sentStatus}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Connect Real 9V-Powered Raspberry Pi over Wi-Fi */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 comic-card-soft rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-semibold text-lg text-slate-900 inline-flex items-center gap-2">
              <Wifi className="w-4 h-4 text-sky-600" />
              {lang === 'zh' ? '連接真實 9V LEGO 機械人（Wi-Fi）' : 'Connect Real 9V LEGO Robot (Wi-Fi)'}
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={liveBridge}
                onChange={(e) => setLiveBridge(e.target.checked)}
                className="accent-emerald-600 w-4 h-4"
              />
              {lang === 'zh' ? '即時傳送指令' : 'Live Send'}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="v-host">
                {lang === 'zh' ? '機械人網址 / IP' : 'Robot hostname or IP'}
              </label>
              <input
                id="v-host"
                type="text"
                value={robotHost}
                onChange={(e) => setRobotHost(e.target.value)}
                placeholder="robot-04.local"
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="v-code">
                {lang === 'zh' ? '課堂密碼（可選）' : 'Class code (optional)'}
              </label>
              <input
                id="v-code"
                type="text"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value)}
                placeholder="X-Class-Code"
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={downloadVoiceScript}
              className="comic-btn inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
            >
              <Download className="w-4 h-4" />
              {lang === 'zh' ? '下載 voice_robot.py (SD 卡)' : 'Download voice_robot.py'}
            </button>
            <button
              type="button"
              onClick={() => void uploadToPi()}
              className="comic-btn inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-900 text-xs font-semibold px-4 py-2.5 rounded-xl"
            >
              <Wifi className="w-4 h-4" />
              {lang === 'zh' ? '傳送到 Pi (/api/upload)' : 'Upload to Pi (/api/upload)'}
            </button>
          </div>

          {bridgeMsg && (
            <p className="text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3">
              {bridgeMsg}
            </p>
          )}
        </div>

        {/* iPhone / Android Hands-On Guide */}
        <div className="lg:col-span-5 comic-card-soft rounded-2xl p-5 space-y-3">
          <h2 className="font-display font-semibold text-lg text-slate-900 inline-flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-slate-700" />
            {lang === 'zh' ? 'iPhone / Android 使用貼士' : 'iPhone & Android Setup'}
          </h2>
          <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc list-inside">
            <li>
              <strong className="text-slate-800">iPhone / iPad:</strong>{' '}
              {lang === 'zh'
                ? '使用 Safari 開啟本頁。首次按「按此說話」或「測試語音」會解鎖喇叭與咪高峰權限。'
                : 'Open in Safari. The first tap on “Tap to Speak” or “Test Voice” unlocks both mic and speaker audio.'}
            </li>
            <li>
              <strong className="text-slate-800">Android:</strong>{' '}
              {lang === 'zh'
                ? '使用 Chrome 開啟本頁，允許咪高峰權限即可辨識英文、廣東話及國語。'
                : 'Open in Chrome and allow microphone access for English, Cantonese, or Mandarin.'}
            </li>
            <li>
              <strong className="text-slate-800">9V Battery:</strong>{' '}
              {lang === 'zh'
                ? '真實機械人必須插緊 9V 電池圓頭插頭到 Build HAT（紅燈亮起），並先在 Pi 執行 robotlab run voice_robot。'
                : 'Make sure the 9V battery barrel plug powers the Build HAT (red LEDs on), and run `robotlab run voice_robot` on the Pi.'}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
