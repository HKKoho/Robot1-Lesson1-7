import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw, Download, Code2, EyeOff, Sun, Moon, CheckCircle2, AlertTriangle } from 'lucide-react';
import { BiText, Lang, LessonData, UI } from '../data/lessons';

interface SimulatorProps {
  lesson: LessonData;
  lang: Lang;
  mode: 'guided' | 'full';
  onModeChange: (m: 'guided' | 'full') => void;
  onRunComplete?: () => void;
}

function downloadPython(filename: string, code: string) {
  const blob = new Blob([code], { type: 'text/x-python' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const Shell: React.FC<{
  lang: Lang;
  mode: 'guided' | 'full';
  onModeChange: (m: 'guided' | 'full') => void;
  stage: React.ReactNode;
  controls: React.ReactNode;
  logs: string[];
  code: string;
  downloadName: string;
  running: boolean;
  onRun: () => void;
  onReset: () => void;
  runLabel?: string;
}> = ({
  lang,
  mode,
  onModeChange,
  stage,
  controls,
  logs,
  code,
  downloadName,
  running,
  onRun,
  onReset,
  runLabel,
}) => {
  const [showCode, setShowCode] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left/Top Interactive Visual Stage (60% -> 7/12 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="stage-grid comic-card rounded-2xl p-4 sm:p-5 flex-1 min-h-[320px] flex flex-col justify-between overflow-hidden">
            {stage}
          </div>

          {/* Compact Console Log mirroring sim/buildhat/__init__.py */}
          <div className="bg-slate-900 text-slate-100 rounded-xl border-2 border-slate-800 p-3.5">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-xs font-medium text-slate-400">
                {UI.common.console[lang]}
              </span>
              <span className="text-xs font-mono text-sky-300">
                sim/buildhat
              </span>
            </div>
            <div className="font-mono text-xs leading-relaxed max-h-28 overflow-y-auto space-y-0.5 tabular-nums">
              {logs.length === 0 ? (
                <p className="text-slate-500">
                  {lang === 'zh' ? '按「執行模擬」看看機械人會做甚麼…' : 'Press Run Simulation to watch the pretend robot…'}
                </p>
              ) : (
                logs.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith('  [sim]')
                        ? 'text-sky-300'
                        : line.includes('Bump') || line.includes('will not move') || line.includes('後備')
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }
                  >
                    {line}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right/Bottom Control Deck (40% -> 5/12 cols) */}
        <div className="lg:col-span-5 comic-card-soft rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Mode Segmented Toggle */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => onModeChange('guided')}
                className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'guided'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {UI.common.guided[lang]}
              </button>
              <button
                type="button"
                onClick={() => onModeChange('full')}
                className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'full'
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {UI.common.full[lang]}
              </button>
            </div>

            {controls}
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-200">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onRun}
                disabled={running}
                className="comic-btn flex-1 inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                {running ? UI.common.running[lang] : runLabel || UI.common.run[lang]}
              </button>
              <button
                type="button"
                onClick={onReset}
                className="comic-btn inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm px-3.5 py-2.5 rounded-xl whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                {UI.common.reset[lang]}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowCode((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 py-1.5 whitespace-nowrap"
              >
                <Code2 className="w-3.5 h-3.5" />
                {showCode ? UI.common.hideRawCode[lang] : UI.common.showRawCode[lang]}
              </button>
              <button
                type="button"
                onClick={() => downloadPython(downloadName, code)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 py-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                {UI.common.savePy[lang]} ({downloadName})
              </button>
            </div>
          </div>
        </div>
      </div>

      {showCode && (
        <div className="bg-slate-900 text-slate-100 rounded-2xl border-2 border-slate-800 p-4 overflow-x-auto">
          <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-700">
            <span className="font-mono text-xs text-amber-300">{downloadName}</span>
            <span className="text-xs text-slate-400">
              {lang === 'zh' ? '與上方的滑桿即時同步' : 'Synced live with your sliders above'}
            </span>
          </div>
          <pre className="font-mono text-xs leading-relaxed text-slate-100 whitespace-pre">{code}</pre>
        </div>
      )}
    </div>
  );
};

/* ---------------- LESSON 1: SPINNING FAN ---------------- */
const FanSim: React.FC<SimulatorProps> = ({ lesson, lang, mode, onModeChange, onRunComplete }) => {
  const [speed, setSpeed] = useState(50);
  const [seconds, setSeconds] = useState(3);
  const [angle, setAngle] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number[]>([]);

  const cleanup = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    timerRef.current.forEach((t) => window.clearTimeout(t));
    timerRef.current = [];
  };

  useEffect(() => cleanup, []);

  useEffect(() => {
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (currentSpeed !== 0) {
        setAngle((a) => (a + currentSpeed * 7.2 * dt) % 360);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [currentSpeed]);

  const run = () => {
    cleanup();
    setRunning(true);
    const out: string[] = ['  [sim] Motor plugged into port A'];
    setLogs([...out]);

    if (mode === 'guided') {
      if (speed === 0) {
        out.push('The fan will not move: change SPEED first!');
        out.push(`  [sim] Motor A: run_for_seconds(${seconds}, speed=0)`);
        out.push('Done!');
        setCurrentSpeed(0);
        setLogs([...out]);
        setRunning(false);
        onRunComplete?.();
        return;
      }
      out.push(`  [sim] Motor A: run_for_seconds(${seconds}, speed=${speed})`);
      setCurrentSpeed(speed);
      setLogs([...out]);
      const t = window.setTimeout(() => {
        setCurrentSpeed(0);
        setLogs((l) => [...l, 'Done!']);
        setRunning(false);
        onRunComplete?.();
      }, Math.max(900, seconds * 550));
      timerRef.current.push(t);
    } else {
      const stages = [
        { label: 'Slow...', s: 20 },
        { label: 'Medium...', s: 50 },
        { label: 'Fast!', s: 100 },
        { label: 'Other way!', s: -50 },
      ];
      stages.forEach((st, idx) => {
        const t = window.setTimeout(() => {
          setCurrentSpeed(st.s);
          setLogs((l) => [...l, st.label, `  [sim] Motor A: run_for_seconds(2, speed=${st.s})`]);
        }, idx * 1050);
        timerRef.current.push(t);
      });
      const endT = window.setTimeout(() => {
        setCurrentSpeed(0);
        setLogs((l) => [...l, 'Done. Is this a robot yet?']);
        setRunning(false);
        onRunComplete?.();
      }, stages.length * 1050 + 200);
      timerRef.current.push(endT);
    }
  };

  const reset = () => {
    cleanup();
    setCurrentSpeed(0);
    setRunning(false);
    setAngle(0);
    setLogs([]);
  };

  const code =
    mode === 'guided'
      ? `from buildhat import Motor\n\nfan = Motor("A")\n\nSPEED = ${speed}        # ✏️ try 20, 50, 100, or -50\nSECONDS = ${seconds}      # ✏️ how long should the fan spin?\n\nif SPEED == 0:\n    print("The fan will not move: change SPEED first!")\n\nfan.run_for_seconds(SECONDS, speed=SPEED)\nprint("Done!")`
      : lesson.fullCode;

  const dirText =
    currentSpeed === 0
      ? lang === 'zh'
        ? '停止'
        : 'Stopped'
      : currentSpeed > 0
      ? lang === 'zh'
        ? '順時針轉動'
        : 'Clockwise'
      : lang === 'zh'
      ? '逆時針倒轉'
      : 'Reverse (CCW)';

  return (
    <Shell
      lang={lang}
      mode={mode}
      onModeChange={onModeChange}
      running={running}
      onRun={run}
      onReset={reset}
      logs={logs}
      code={code}
      downloadName={`lesson01_${mode === 'guided' ? 'fan.py' : 'fan_full.py'}`}
      stage={
        <>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              {lang === 'zh' ? '接口 A · 樂高風扇' : 'Port A · LEGO Fan'}
            </span>
            <span className="font-mono tabular-nums">
              {currentSpeed} / 100 · {dirText}
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center py-2">
            <svg viewBox="0 0 340 230" className="w-full max-w-[340px] h-auto" aria-label="Animated spinning LEGO fan">
              {/* Wind streaks when moving */}
              {currentSpeed !== 0 && (
                <g opacity={Math.min(1, Math.abs(currentSpeed) / 70)}>
                  <path
                    d={currentSpeed > 0 ? 'M250 70 Q285 95 260 125' : 'M90 70 Q55 95 80 125'}
                    stroke="#0284C7"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray="10 8"
                    fill="none"
                    className="animate-dash-flow"
                  />
                  <path
                    d={currentSpeed > 0 ? 'M270 115 Q300 140 275 168' : 'M70 115 Q40 140 65 168'}
                    stroke="#38BDF8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="8 8"
                    fill="none"
                    className="animate-dash-flow"
                  />
                </g>
              )}

              {/* Stand */}
              <rect x="115" y="192" width="110" height="18" rx="6" fill="#E2E8F0" stroke="#1E293B" strokeWidth="3.5" />
              <rect x="156" y="128" width="28" height="66" rx="5" fill="#CBD5E1" stroke="#1E293B" strokeWidth="3.5" />

              {/* Motor body */}
              <circle cx="170" cy="110" r="30" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
              <circle cx="170" cy="110" r="22" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />

              {/* Spinning Propeller Blades */}
              <g transform={`translate(170, 110) rotate(${angle})`}>
                {[0, 120, 240].map((deg) => (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <rect x="-11" y="-84" width="22" height="72" rx="11" fill={currentSpeed < 0 ? '#F59E0B' : '#0284C7'} stroke="#1E293B" strokeWidth="3.5" />
                    <circle cx="0" cy="-68" r="3.5" fill="#FFFFFF" />
                    <circle cx="0" cy="-48" r="3.5" fill="#FFFFFF" />
                  </g>
                ))}
                <circle cx="0" cy="0" r="14" fill="#EAB308" stroke="#1E293B" strokeWidth="3.5" />
                <circle cx="0" cy="0" r="4" fill="#1E293B" />
              </g>
            </svg>
          </div>

          <div className="flex items-center justify-center gap-6 text-xs font-semibold border-t border-slate-200 pt-2.5">
            <span className="text-slate-400">○ {UI.common.sense[lang]}</span>
            <span className="text-slate-400">○ {UI.common.think[lang]}</span>
            <span className={currentSpeed !== 0 ? 'text-emerald-700' : 'text-slate-600'}>
              {currentSpeed !== 0 ? '●' : '○'} {UI.common.act[lang]}
            </span>
          </div>
        </>
      }
      controls={
        mode === 'guided' ? (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm font-semibold mb-1.5">
                <label htmlFor="fan-speed">SPEED</label>
                <span className="font-mono tabular-nums text-sky-700">{speed}</span>
              </div>
              <input
                id="fan-speed"
                type="range"
                min={-100}
                max={100}
                step={10}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono">
                <span>-100</span>
                <span>0</span>
                <span>+100</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {[0, 20, 50, 100, -50].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSpeed(v)}
                    className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-lg border transition-colors ${
                      speed === v
                        ? 'bg-sky-600 text-white border-sky-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm font-semibold mb-1.5">
                <label htmlFor="fan-sec">SECONDS</label>
                <span className="font-mono tabular-nums text-sky-700">{seconds}s</span>
              </div>
              <input
                id="fan-sec"
                type="range"
                min={1}
                max={5}
                step={1}
                value={seconds}
                onChange={(e) => setSeconds(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {lang === 'zh'
                ? '試試先設成 0，再按 20、50、100 和 -50，比較風扇轉動方向。'
                : 'Try setting 0 first, then click 20, 50, 100, and -50 to compare speed and direction.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">
              {lang === 'zh' ? '完整版會自動執行四段速度：' : 'Full mode runs all four speed stages:'}
            </p>
            <ul className="space-y-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl p-3">
              <li>1. Slow... speed = 20</li>
              <li>2. Medium... speed = 50</li>
              <li>3. Fast! speed = 100</li>
              <li>4. Other way! speed = -50</li>
            </ul>
          </div>
        )
      }
    />
  );
};

/* ---------------- LESSON 2: CLOCK POINTER ---------------- */
const PointerSim: React.FC<SimulatorProps> = ({ lesson, lang, mode, onModeChange, onRunComplete }) => {
  const [firstTurn, setFirstTurn] = useState(360);
  const [secondTurn, setSecondTurn] = useState(-180);
  const [speed, setSpeed] = useState(40);
  const [angle, setAngle] = useState(0);
  const [totalDeg, setTotalDeg] = useState(0);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const runSequence = (steps: { deg: number; spd: number; label?: string }[]) => {
    clearTimers();
    setRunning(true);
    let currentPos = 0;
    setAngle(0);
    setTotalDeg(0);
    const baseLogs = ['  [sim] Motor plugged into port A'];
    setLogs(baseLogs);

    let elapsed = 200;
    steps.forEach((st) => {
      const dur = Math.max(550, (Math.abs(st.deg) / Math.max(15, st.spd * 7.2)) * 1000);
      const t = window.setTimeout(() => {
        currentPos += st.deg;
        setAngle(currentPos);
        setTotalDeg(currentPos);
        setLogs((l) => [
          ...l,
          ...(st.label ? [st.label] : []),
          `  [sim] Motor A: run_for_degrees(${st.deg}, speed=${st.spd})`,
        ]);
      }, elapsed);
      timers.current.push(t);
      elapsed += dur + 250;
    });

    const endT = window.setTimeout(() => {
      setLogs((l) => [...l, `Total degrees turned: ${currentPos}`]);
      setRunning(false);
      onRunComplete?.();
    }, elapsed);
    timers.current.push(endT);
  };

  const run = () => {
    if (mode === 'guided') {
      runSequence([
        { deg: firstTurn, spd: speed },
        { deg: secondTurn, spd: speed },
      ]);
    } else {
      runSequence([
        { deg: 360, spd: 40, label: 'One full turn: 360 degrees' },
        { deg: -180, spd: 40, label: 'Half a turn back: -180 degrees' },
        { deg: 90, spd: 10, label: 'A quarter turn, very slowly' },
      ]);
    }
  };

  const reset = () => {
    clearTimers();
    setRunning(false);
    setAngle(0);
    setTotalDeg(0);
    setLogs([]);
  };

  const normalized = ((totalDeg % 360) + 360) % 360;
  const clockLabel =
    normalized === 0
      ? '12'
      : normalized === 90
      ? '3'
      : normalized === 180
      ? '6'
      : normalized === 270
      ? '9'
      : `${normalized}°`;

  const code =
    mode === 'guided'
      ? `from buildhat import Motor\n\nmotor = Motor("A")\n\nFIRST_TURN = ${firstTurn}     # ✏️ 360 is one full turn\nSECOND_TURN = ${secondTurn}   # ✏️ try -180\nSPEED = ${speed}           # ✏️ 1 is slow, 100 is fastest\n\nmotor.run_for_degrees(FIRST_TURN, speed=SPEED)\nmotor.run_for_degrees(SECOND_TURN, speed=SPEED)\nprint("Total degrees turned:", motor.get_position())`
      : lesson.fullCode;

  return (
    <Shell
      lang={lang}
      mode={mode}
      onModeChange={onModeChange}
      running={running}
      onRun={run}
      onReset={reset}
      logs={logs}
      code={code}
      downloadName={`lesson02_${mode === 'guided' ? 'motor_basics.py' : 'motor_basics_full.py'}`}
      stage={
        <>
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              {lang === 'zh' ? '接口 A · 時鐘角度指針' : 'Port A · Clock Pointer'}
            </span>
            <span className="font-mono tabular-nums">
              {totalDeg}° ({lang === 'zh' ? '指向' : 'pointing at'} {clockLabel})
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center py-2">
            <svg viewBox="0 0 260 230" className="w-full max-w-[260px] h-auto" aria-label="Clock protractor pointer simulator">
              <circle cx="130" cy="115" r="90" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
              <circle cx="130" cy="115" r="76" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 4" />
              {/* Clock labels */}
              <text x="130" y="42" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B" fontFamily="Fredoka, sans-serif">12</text>
              <text x="206" y="120" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B" fontFamily="Fredoka, sans-serif">3</text>
              <text x="130" y="198" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B" fontFamily="Fredoka, sans-serif">6</text>
              <text x="54" y="120" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B" fontFamily="Fredoka, sans-serif">9</text>

              {/* Rotating LEGO Beam Pointer */}
              <g
                style={{
                  transform: `translate(130px, 115px) rotate(${angle}deg)`,
                  transition: running ? `transform ${Math.max(450, 900 - speed * 5)}ms cubic-bezier(0.22, 1, 0.36, 1)` : 'transform 250ms ease',
                }}
              >
                <rect x="-10" y="-76" width="20" height="84" rx="10" fill="#7C3AED" stroke="#1E293B" strokeWidth="3.5" />
                <circle cx="0" cy="-60" r="3.5" fill="#FFFFFF" />
                <circle cx="0" cy="-42" r="3.5" fill="#FFFFFF" />
                <circle cx="0" cy="-24" r="3.5" fill="#FFFFFF" />
                <polygon points="0,-86 -9,-70 9,-70" fill="#EAB308" stroke="#1E293B" strokeWidth="2.5" />
              </g>
              <circle cx="130" cy="115" r="12" fill="#EAB308" stroke="#1E293B" strokeWidth="3.5" />
            </svg>
          </div>

          <div className="text-center text-xs text-slate-600 border-t border-slate-200 pt-2">
            {lang === 'zh'
              ? '挑戰：設定 FIRST_TURN = 90、SECOND_TURN = 90，看看指針停在幾點！'
              : 'Challenge: Try FIRST_TURN = 90, SECOND_TURN = 90 to land straight on 6 o’clock!'}
          </div>
        </>
      }
      controls={
        mode === 'guided' ? (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm font-semibold mb-1">
                <label htmlFor="p-first">FIRST_TURN (°)</label>
                <span className="font-mono tabular-nums text-violet-700">{firstTurn}°</span>
              </div>
              <input id="p-first" type="range" min={-360} max={360} step={45} value={firstTurn} onChange={(e) => setFirstTurn(Number(e.target.value))} className="w-full accent-violet-600" />
            </div>
            <div>
              <div className="flex justify-between text-sm font-semibold mb-1">
                <label htmlFor="p-second">SECOND_TURN (°)</label>
                <span className="font-mono tabular-nums text-violet-700">{secondTurn}°</span>
              </div>
              <input id="p-second" type="range" min={-360} max={360} step={45} value={secondTurn} onChange={(e) => setSecondTurn(Number(e.target.value))} className="w-full accent-violet-600" />
            </div>
            <div>
              <div className="flex justify-between text-sm font-semibold mb-1">
                <label htmlFor="p-spd">SPEED</label>
                <span className="font-mono tabular-nums text-violet-700">{speed}</span>
              </div>
              <input id="p-spd" type="range" min={10} max={100} step={10} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-violet-600" />
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-700">
            <div>1. run_for_degrees(360, speed=40)</div>
            <div>2. run_for_degrees(-180, speed=40)</div>
            <div>3. run_for_degrees(90, speed=10)</div>
          </div>
        )
      }
    />
  );
};

/* ---------------- LESSON 3: SQUARE DRIVING BASE ---------------- */
const SquareSim: React.FC<SimulatorProps> = ({ lesson, lang, mode, onModeChange, onRunComplete }) => {
  const [sides, setSides] = useState(1);
  const [driveDeg, setDriveDeg] = useState(720);
  const [turnDeg, setTurnDeg] = useState(200);
  const [pos, setPos] = useState({ x: 95, y: 175, heading: -90 });
  const [path, setPath] = useState<string>('M 95 175');
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const run = () => {
    clearTimers();
    setRunning(true);
    const activeSides = mode === 'guided' ? sides : 4;
    let x = 95;
    let y = 175;
    let heading = -90; // facing UP
    let d = `M ${x} ${y}`;
    setPos({ x, y, heading });
    setPath(d);
    setLogs(['  [sim] Motor plugged into port A', '  [sim] Motor plugged into port B']);

    const pxLen = Math.min(130, Math.max(40, (driveDeg / 720) * 110));
    const turnAngle = (turnDeg / 200) * 90;

    let elapsed = 200;
    for (let i = 0; i < activeSides; i++) {
      const sideIdx = i + 1;
      const moveT = window.setTimeout(() => {
        const rad = (heading * Math.PI) / 180;
        x = x + Math.cos(rad) * pxLen;
        y = y + Math.sin(rad) * pxLen;
        d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
        setPos({ x, y, heading });
        setPath(d);
        setLogs((l) => [
          ...l,
          `Side ${sideIdx}`,
          `  [sim] Motor A: run_for_degrees(${-driveDeg}, speed=40)`,
          `  [sim] Motor B: run_for_degrees(${driveDeg}, speed=40)`,
        ]);
      }, elapsed);
      timers.current.push(moveT);
      elapsed += 560;

      const turnT = window.setTimeout(() => {
        heading = heading + turnAngle;
        setPos({ x, y, heading });
        setLogs((l) => [
          ...l,
          `  [sim] Motor A: run_for_degrees(${-turnDeg}, speed=40)`,
          `  [sim] Motor B: run_for_degrees(${-turnDeg}, speed=40)`,
        ]);
      }, elapsed);
      timers.current.push(turnT);
      elapsed += 420;
    }

    const endT = window.setTimeout(() => {
      const distFromStart = Math.round(Math.hypot(x - 95, y - 175));
      setLogs((l) => [
        ...l,
        distFromStart < 12
          ? 'Square done! Parked right on the starting flag!'
          : `Done! Stopped ${distFromStart} px from the starting flag.`,
      ]);
      setRunning(false);
      onRunComplete?.();
    }, elapsed);
    timers.current.push(endT);
  };

  const reset = () => {
    clearTimers();
    setRunning(false);
    setPos({ x: 95, y: 175, heading: -90 });
    setPath('M 95 175');
    setLogs([]);
  };

  const parkedHome = !running && logs.length > 0 && Math.hypot(pos.x - 95, pos.y - 175) < 12;
  const code =
    mode === 'guided'
      ? `from buildhat import Motor\n\nleft = Motor("A")\nright = Motor("B")\n\nSIDES = ${sides}             # ✏️ how many sides does a square have?\nDRIVE_DEGREES = ${driveDeg}   # ✏️ longer sides = bigger number\nTURN_DEGREES = ${turnDeg}    # ✏️ adjust until 90°\n\nfor side in range(SIDES):\n    print("Side", side + 1)\n    left.run_for_degrees(-DRIVE_DEGREES, 40, blocking=False)\n    right.run_for_degrees(DRIVE_DEGREES, 40)\n    left.run_for_degrees(-TURN_DEGREES, 40, blocking=False)\n    right.run_for_degrees(-TURN_DEGREES, 40)`
      : lesson.fullCode;

  return (
    <Shell
      lang={lang}
      mode={mode}
      onModeChange={onModeChange}
      running={running}
      onRun={run}
      onReset={reset}
      logs={logs}
      code={code}
      downloadName={`lesson03_${mode === 'guided' ? 'square.py' : 'square_full.py'}`}
      stage={
        <>
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              {lang === 'zh' ? '接口 A (左) + 接口 B (右) · 駕駛場地' : 'Port A (Left) + B (Right) · Driving Mat'}
            </span>
            <span className={`font-semibold ${parkedHome ? 'text-emerald-700' : 'text-slate-600'}`}>
              {parkedHome
                ? lang === 'zh'
                  ? '● 回到起點！'
                  : '● Parked at start!'
                : `TURN ≈ ${Math.round((turnDeg / 200) * 90)}°`}
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center py-2">
            <svg viewBox="0 0 320 230" className="w-full max-w-[340px] h-auto" aria-label="Top-down square driving robot simulator">
              {/* Starting flag */}
              <circle cx="95" cy="175" r="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" strokeDasharray="3 3" />
              <line x1="95" y1="175" x2="95" y2="152" stroke="#1E293B" strokeWidth="2.5" />
              <polygon points="95,152 113,158 95,164" fill="#DC2626" stroke="#1E293B" strokeWidth="1.5" />

              {/* Driven trail */}
              <path d={path} fill="none" stroke="#D97706" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />

              {/* Cartoon 2-wheel LEGO Robot */}
              <g
                style={{
                  transform: `translate(${pos.x}px, ${pos.y}px) rotate(${pos.heading + 90}deg)`,
                  transition: 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* Left wheel (Port A) */}
                <rect x="-22" y="-12" width="8" height="24" rx="3" fill="#D97706" stroke="#1E293B" strokeWidth="2" />
                {/* Right wheel (Port B) */}
                <rect x="14" y="-12" width="8" height="24" rx="3" fill="#0284C7" stroke="#1E293B" strokeWidth="2" />
                {/* Chassis */}
                <rect x="-15" y="-18" width="30" height="36" rx="7" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
                {/* Direction nose */}
                <polygon points="0,-24 -6,-13 6,-13" fill="#10B981" stroke="#1E293B" strokeWidth="2" />
                <circle cx="0" cy="4" r="4" fill="#1E293B" />
              </g>
            </svg>
          </div>

          <div className="text-center text-xs text-slate-600 border-t border-slate-200 pt-2">
            {lang === 'zh'
              ? '提示：把 SIDES 從 1 改成 4，再微調 TURN_DEGREES 到 200 即可完美泊車！'
              : 'Tip: Change SIDES from 1 to 4 and keep TURN_DEGREES at 200 to park on the flag!'}
          </div>
        </>
      }
      controls={
        mode === 'guided' ? (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm font-semibold mb-1">
                <label htmlFor="sq-sides">SIDES</label>
                <span className="font-mono tabular-nums text-amber-700">{sides}</span>
              </div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSides(s)}
                    className={`flex-1 py-1.5 text-sm font-mono font-bold rounded-lg border transition-colors ${
                      sides === s
                        ? 'bg-amber-500 text-white border-amber-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm font-semibold mb-1">
                <label htmlFor="sq-drive">DRIVE_DEGREES</label>
                <span className="font-mono tabular-nums text-amber-700">{driveDeg}</span>
              </div>
              <input id="sq-drive" type="range" min={360} max={900} step={60} value={driveDeg} onChange={(e) => setDriveDeg(Number(e.target.value))} className="w-full accent-amber-500" />
            </div>
            <div>
              <div className="flex justify-between text-sm font-semibold mb-1">
                <label htmlFor="sq-turn">TURN_DEGREES</label>
                <span className="font-mono tabular-nums text-amber-700">{turnDeg}</span>
              </div>
              <input id="sq-turn" type="range" min={100} max={300} step={10} value={turnDeg} onChange={(e) => setTurnDeg(Number(e.target.value))} className="w-full accent-amber-500" />
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-xs text-slate-700">
            <p className="font-semibold text-slate-900">
              {lang === 'zh' ? '使用 def 函式與 for 迴圈：' : 'Uses functions and a 4-side loop:'}
            </p>
            <div className="font-mono bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
              <div>for side in range(4):</div>
              <div className="pl-3">drive_forward({driveDeg})</div>
              <div className="pl-3">turn_right({turnDeg})</div>
            </div>
          </div>
        )
      }
    />
  );
};

/* ---------------- LESSON 4: STOP AT WALL + BUMP BACKUP ---------------- */
const WallSim: React.FC<SimulatorProps> = ({ lesson, lang, mode, onModeChange, onRunComplete }) => {
  const [stopMm, setStopMm] = useState(200);
  const [speed, setSpeed] = useState(35);
  const [blindEye, setBlindEye] = useState(false);
  const [distMm, setDistMm] = useState(500);
  const [status, setStatus] = useState<'idle' | 'driving' | 'stopped' | 'bumped'>('idle');
  const [logs, setLogs] = useState<string[]>([]);
  const rafRef = useRef<number | null>(null);

  const stopLoop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  };
  useEffect(() => stopLoop, []);

  const run = () => {
    stopLoop();
    let d = 500;
    setDistMm(500);
    setStatus('driving');
    setLogs([
      '  [sim] Motor plugged into port A',
      '  [sim] Motor plugged into port B',
      '  [sim] Distance sensor plugged into port C',
      '  [sim] Force sensor plugged into port D',
      `  [sim] Motor A: start(-${speed})`,
      `  [sim] Motor B: start(${speed})`,
    ]);

    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      d = Math.max(0, d - speed * 5.2 * dt);
      setDistMm(Math.round(d));

      if (!blindEye && d > 0 && d < stopMm) {
        setStatus('stopped');
        setLogs((l) => [
          ...l,
          '  [sim] Motor A: stop()',
          '  [sim] Motor B: stop()',
          `Wall at ${Math.round(d)} mm. Stopped!`,
        ]);
        onRunComplete?.();
        return;
      }

      if (d <= 5) {
        setStatus('bumped');
        setDistMm(5);
        setLogs((l) => [
          ...l,
          '  [sim] DistanceSensor returned -1 (missed!)',
          '  [sim] ForceSensor(D) is_pressed() == True',
          '  [sim] Motor A: stop()',
          '  [sim] Motor B: stop()',
          'Bump sensor caught it -- the distance sensor missed this one!',
        ]);
        onRunComplete?.();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const reset = () => {
    stopLoop();
    setDistMm(500);
    setStatus('idle');
    setLogs([]);
  };

  // Map distMm (0..500) to SVG X coordinate (wall at x=300, car front nose hits wall at dist=0)
  const carFrontX = 300 - (distMm / 500) * 235;
  const stopLineX = 300 - (stopMm / 500) * 235;
  const code =
    mode === 'guided'
      ? `from buildhat import DistanceSensor, ForceSensor, Motor\n\nleft, right = Motor("A"), Motor("B")\neye = DistanceSensor("C")\nbump = ForceSensor("D")   # backup safety net\n\nSTOP_MM = ${stopMm}     # ✏️ how close dare you go?\nSPEED = ${speed}\n\nleft.start(-SPEED)\nright.start(SPEED)\nwhile True:\n    d = eye.get_distance()   # ${blindEye ? '-1 (sensor missed wall!)' : 'mm to wall'}\n    if 0 < d < STOP_MM:\n        left.stop(); right.stop()\n        print("Stopped", d, "mm from the wall")\n        break\n    if bump.is_pressed():\n        left.stop(); right.stop()\n        print("Bump backup caught it!")\n        break`
      : lesson.fullCode;

  return (
    <Shell
      lang={lang}
      mode={mode}
      onModeChange={onModeChange}
      running={status === 'driving'}
      onRun={run}
      onReset={reset}
      logs={logs}
      code={code}
      downloadName={`lesson04_${mode === 'guided' ? 'stop_at_wall.py' : 'stop_at_wall_full.py'}`}
      stage={
        <>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              {lang === 'zh' ? '接口 C (距離) + 接口 D (力量後備)' : 'Port C (Distance) + D (Force Backup)'}
            </span>
            <span className="font-mono tabular-nums font-semibold">
              d = {blindEye ? '-1' : `${distMm} mm`}
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center py-4">
            <svg viewBox="0 0 360 170" className="w-full h-auto" aria-label="Robot stopping before a brick wall simulator">
              {/* Floor */}
              <line x1="16" y1="138" x2="340" y2="138" stroke="#1E293B" strokeWidth="3.5" />

              {/* STOP_MM dashed marker */}
              <line x1={stopLineX} y1="45" x2={stopLineX} y2="138" stroke="#059669" strokeWidth="2.5" strokeDasharray="6 5" />
              <text x={stopLineX} y="38" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669" fontFamily="IBM Plex Mono, monospace">
                STOP {stopMm}mm
              </text>

              {/* Brick Wall */}
              <rect x="300" y="34" width="32" height="104" rx="4" fill="#FCA5A5" stroke="#1E293B" strokeWidth="3.5" />
              <line x1="300" y1="60" x2="332" y2="60" stroke="#1E293B" strokeWidth="2" />
              <line x1="300" y1="86" x2="332" y2="86" stroke="#1E293B" strokeWidth="2" />
              <line x1="300" y1="112" x2="332" y2="112" stroke="#1E293B" strokeWidth="2" />

              {/* Ultrasonic Eye Beams (when NOT blind) */}
              {!blindEye && (
                <path
                  d={`M ${carFrontX - 4} 95 L 296 78 L 296 112 Z`}
                  fill="#059669"
                  opacity={status === 'stopped' ? 0.3 : 0.16}
                />
              )}

              {/* Side-view cartoon robot */}
              <g transform={`translate(${Math.max(12, carFrontX - 66)}, 70)`}>
                {/* Body */}
                <rect x="0" y="10" width="54" height="44" rx="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
                {/* Eyes (Port C) */}
                <rect x="38" y="18" width="18" height="16" rx="5" fill={blindEye ? '#94A3B8' : '#059669'} stroke="#1E293B" strokeWidth="2.5" />
                {blindEye ? (
                  <text x="47" y="30" textAnchor="middle" fontSize="10" fill="#FFFFFF" fontWeight="700">?</text>
                ) : (
                  <circle cx="48" cy="26" r="3" fill="#DCFCE7" />
                )}
                {/* Force Bumper (Port D) */}
                <rect
                  x={status === 'bumped' ? 54 : 58}
                  y="36"
                  width="8"
                  height="16"
                  rx="3"
                  fill={status === 'bumped' ? '#DC2626' : '#FCA5A5'}
                  stroke="#1E293B"
                  strokeWidth="2.5"
                />
                {/* Wheels */}
                <circle cx="15" cy="56" r="11" fill="#334155" stroke="#1E293B" strokeWidth="3" />
                <circle cx="41" cy="56" r="11" fill="#334155" stroke="#1E293B" strokeWidth="3" />
                <circle cx="15" cy="56" r="3.5" fill="#EAB308" />
                <circle cx="41" cy="56" r="3.5" fill="#EAB308" />
              </g>

              {/* Status label */}
              {status === 'stopped' && (
                <text x="175" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#059669" fontFamily="Fredoka, sans-serif">
                  {lang === 'zh' ? '✓ 成功在撞牆前停下！' : '✓ Safe stop before wall!'}
                </text>
              )}
              {status === 'bumped' && (
                <text x="175" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#DC2626" fontFamily="Fredoka, sans-serif">
                  {lang === 'zh' ? '▲ 力量感應器救了一命！' : '▲ Force sensor backup saved it!'}
                </text>
              )}
            </svg>
          </div>

          <div className="flex items-center justify-center gap-6 text-xs font-semibold border-t border-slate-200 pt-2.5">
            <span className="text-emerald-700">● {UI.common.sense[lang]}</span>
            <span className="text-emerald-700">● {UI.common.think[lang]}</span>
            <span className="text-emerald-700">● {UI.common.act[lang]}</span>
          </div>
        </>
      }
      controls={
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm font-semibold mb-1">
              <label htmlFor="w-stop">STOP_MM</label>
              <span className="font-mono tabular-nums text-emerald-700">{stopMm} mm</span>
            </div>
            <input id="w-stop" type="range" min={50} max={350} step={25} value={stopMm} onChange={(e) => setStopMm(Number(e.target.value))} className="w-full accent-emerald-600" />
          </div>
          <div>
            <div className="flex justify-between text-sm font-semibold mb-1">
              <label htmlFor="w-spd">SPEED</label>
              <span className="font-mono tabular-nums text-emerald-700">{speed}</span>
            </div>
            <input id="w-spd" type="range" min={15} max={75} step={5} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-emerald-600" />
          </div>

          <button
            type="button"
            onClick={() => setBlindEye((b) => !b)}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border-2 text-xs font-semibold transition-colors ${
              blindEye
                ? 'bg-rose-50 border-rose-500 text-rose-800'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <EyeOff className="w-4 h-4" />
              {lang === 'zh' ? '模擬距離感應器睇漏眼 (-1)' : 'Simulate missed wall (-1)'}
            </span>
            <span className="font-mono">{blindEye ? 'ON' : 'OFF'}</span>
          </button>

          <p className="text-xs text-slate-600 leading-relaxed">
            {lang === 'zh'
              ? '開啟開關再按執行：距離感應器失效時，接口 D 的力量感應器會自動接手煞車！'
              : 'Flip this on and press Run: when the distance eyes miss, Port D catches the wall!'}
          </p>
        </div>
      }
    />
  );
};

/* ---------------- LESSON 5: SEEING COLOUR (NEAREST NEIGHBOUR AI) ---------------- */
type BrickColor = 'red' | 'green' | 'blue' | 'yellow';

interface TrainingPoint {
  color: BrickColor;
  rgb: [number, number, number];
}

const BRICK_BASE: Record<BrickColor, { hex: string; rgb: [number, number, number]; zh: string }> = {
  red: { hex: '#EF4444', rgb: [185, 35, 35], zh: '紅' },
  green: { hex: '#22C55E', rgb: [35, 165, 55], zh: '綠' },
  blue: { hex: '#3B82F6', rgb: [35, 55, 180], zh: '藍' },
  yellow: { hex: '#EAB308', rgb: [205, 185, 45], zh: '黃' },
};

const ColourSim: React.FC<SimulatorProps> = ({ lesson, lang, mode, onModeChange, onRunComplete }) => {
  const [examples, setExamples] = useState<TrainingPoint[]>([
    { color: 'red', rgb: [180, 30, 30] },
    { color: 'blue', rgb: [30, 50, 170] },
  ]);
  const [dimLight, setDimLight] = useState(false);
  const [mystery, setMystery] = useState<{ trueColor: BrickColor; rgb: [number, number, number]; guess: BrickColor; dist: number } | null>(null);
  const [logs, setLogs] = useState<string[]>(['  [sim] Color sensor plugged into port D']);

  const addExample = (c: BrickColor) => {
    const jitter = () => Math.round((Math.random() - 0.5) * 18);
    const scale = dimLight ? 0.58 : 1;
    const base = BRICK_BASE[c].rgb;
    const rgb: [number, number, number] = [
      Math.max(5, Math.min(255, Math.round((base[0] + jitter()) * scale))),
      Math.max(5, Math.min(255, Math.round((base[1] + jitter()) * scale))),
      Math.max(5, Math.min(255, Math.round((base[2] + jitter()) * scale))),
    ];
    setExamples((prev) => [...prev.slice(-11), { color: c, rgb }]);
    setLogs((l) => [...l, `Trained ${c.toUpperCase()} brick → saw (${rgb.join(', ')})`]);
  };

  const testBrick = (target?: BrickColor) => {
    const pool: BrickColor[] = ['red', 'green', 'blue', 'yellow'];
    const c = target || pool[Math.floor(Math.random() * pool.length)];
    const scale = dimLight ? 0.52 : 1;
    const base = BRICK_BASE[c].rgb;
    const jitter = () => Math.round((Math.random() - 0.5) * 20);
    const rgb: [number, number, number] = [
      Math.max(5, Math.min(255, Math.round((base[0] + jitter()) * scale))),
      Math.max(5, Math.min(255, Math.round((base[1] + jitter()) * scale))),
      Math.max(5, Math.min(255, Math.round((base[2] + jitter()) * scale))),
    ];

    let best = examples[0];
    let bestDist = Infinity;
    for (const ex of examples) {
      const d = Math.hypot(rgb[0] - ex.rgb[0], rgb[1] - ex.rgb[1], rgb[2] - ex.rgb[2]);
      if (d < bestDist) {
        bestDist = d;
        best = ex;
      }
    }
    const rounded = Math.round(bestDist);
    setMystery({ trueColor: c, rgb, guess: best.color, dist: rounded });
    setLogs((l) => [
      ...l,
      `Guessing brick (saw ${rgb.join(', ')})...`,
      `   I think it is ${best.color.toUpperCase()} (difference ${rounded})`,
    ]);
    onRunComplete?.();
  };

  const reset = () => {
    setExamples([
      { color: 'red', rgb: [180, 30, 30] },
      { color: 'blue', rgb: [30, 50, 170] },
    ]);
    setMystery(null);
    setDimLight(false);
    setLogs(['  [sim] Color sensor plugged into port D']);
  };

  const trainedSet = useMemo(() => new Set(examples.map((e) => e.color)), [examples]);
  const code =
    mode === 'guided'
      ? `import math\nfrom buildhat import ColorSensor\n\neye = ColorSensor("D")\nCOLOURS = ${JSON.stringify(Array.from(trainedSet))}\n# ${examples.length} training examples saved\n\nseen = eye.get_color_rgb()[:3]\ncolour, _rgb = min(examples, key=lambda ex: math.dist(seen, ex[1]))\nprint("I think it is", colour)`
      : lesson.fullCode;

  // Map R (0..220) to X (40..300), B (0..220) to Y (180..25) for intuitive 2D colour scatter plot
  const toX = (r: number) => 38 + Math.min(220, r) * 1.2;
  const toY = (g: number) => 185 - Math.min(220, g) * 0.72;

  return (
    <Shell
      lang={lang}
      mode={mode}
      onModeChange={onModeChange}
      running={false}
      onRun={() => testBrick()}
      runLabel={lang === 'zh' ? '測試神秘積木' : 'Guess Mystery Brick'}
      onReset={reset}
      logs={logs}
      code={code}
      downloadName={`lesson05_${mode === 'guided' ? 'colour_trainer.py' : 'colour_trainer_full.py'}`}
      stage={
        <>
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              {lang === 'zh' ? '接口 D · 最近鄰 AI 地圖 (R vs G)' : 'Port D · Nearest Neighbour Map (R vs G)'}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold">
              {dimLight ? <Moon className="w-3.5 h-3.5 text-indigo-600" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
              {dimLight ? (lang === 'zh' ? '昏暗燈光' : 'Dim Light') : (lang === 'zh' ? '明亮燈光' : 'Bright Light')}
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center py-2">
            <svg viewBox="0 0 340 215" className="w-full h-auto" aria-label="RGB nearest neighbour scatter plot">
              {/* Axes */}
              <rect x="38" y="24" width="268" height="161" rx="8" fill={dimLight ? '#1E293B' : '#FFFFFF'} stroke="#1E293B" strokeWidth="2.5" />
              <text x="172" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569" fontFamily="IBM Plex Mono, monospace">
                Red (R) →
              </text>
              <text x="18" y="105" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569" fontFamily="IBM Plex Mono, monospace" transform="rotate(-90 18 105)">
                Green (G) →
              </text>

              {/* Lines from mystery brick to training examples */}
              {mystery &&
                examples.map((ex, i) => {
                  const isBest =
                    Math.round(
                      Math.hypot(
                        mystery.rgb[0] - ex.rgb[0],
                        mystery.rgb[1] - ex.rgb[1],
                        mystery.rgb[2] - ex.rgb[2]
                      )
                    ) === mystery.dist;
                  return (
                    <line
                      key={i}
                      x1={toX(mystery.rgb[0])}
                      y1={toY(mystery.rgb[1])}
                      x2={toX(ex.rgb[0])}
                      y2={toY(ex.rgb[1])}
                      stroke={isBest ? '#10B981' : '#94A3B8'}
                      strokeWidth={isBest ? 3 : 1}
                      strokeDasharray={isBest ? undefined : '3 3'}
                    />
                  );
                })}

              {/* Training Brick Dots */}
              {examples.map((ex, i) => (
                <g key={i}>
                  <circle
                    cx={toX(ex.rgb[0])}
                    cy={toY(ex.rgb[1])}
                    r="10"
                    fill={BRICK_BASE[ex.color].hex}
                    stroke={dimLight ? '#FFFFFF' : '#1E293B'}
                    strokeWidth="2.5"
                  />
                </g>
              ))}

              {/* Mystery Brick Star/Diamond */}
              {mystery && (
                <g transform={`translate(${toX(mystery.rgb[0])}, ${toY(mystery.rgb[1])})`}>
                  <rect
                    x="-10"
                    y="-10"
                    width="20"
                    height="20"
                    rx="4"
                    transform="rotate(45)"
                    fill={`rgb(${mystery.rgb.join(',')})`}
                    stroke="#EAB308"
                    strokeWidth="3.5"
                  />
                  <text y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">?</text>
                </g>
              )}
            </svg>
          </div>

          {mystery ? (
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                {mystery.guess === mystery.trueColor ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                )}
                {lang === 'zh'
                  ? `AI 猜：${BRICK_BASE[mystery.guess].zh}（真正：${BRICK_BASE[mystery.trueColor].zh}）`
                  : `AI guessed ${mystery.guess.toUpperCase()} (actual: ${mystery.trueColor.toUpperCase()})`}
              </span>
              <span className="font-mono tabular-nums text-slate-600">
                dist = {mystery.dist}
              </span>
            </div>
          ) : (
            <div className="text-center text-xs text-slate-600 border-t border-slate-200 pt-2">
              {lang === 'zh'
                ? '先在右邊加入積木例子，再按「測試神秘積木」！'
                : 'Add brick examples on the right, then click Guess Mystery Brick!'}
            </div>
          )}
        </>
      }
      controls={
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-slate-800 mb-2">
              {lang === 'zh' ? '1. 教機械人看積木（訓練例子）' : '1. Show bricks to train AI'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(['red', 'green', 'blue', 'yellow'] as BrickColor[]).map((c) => {
                const count = examples.filter((e) => e.color === c).length;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => addExample(c)}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border-2 border-slate-800 bg-white hover:bg-slate-50 text-xs font-semibold transition-transform active:translate-y-0.5"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-sm border border-slate-800" style={{ backgroundColor: BRICK_BASE[c].hex }} />
                      {lang === 'zh' ? BRICK_BASE[c].zh : c.charAt(0).toUpperCase() + c.slice(1)}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDimLight((d) => !d)}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border-2 text-xs font-semibold transition-colors ${
              dimLight
                ? 'bg-indigo-50 border-indigo-500 text-indigo-900'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {dimLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              {lang === 'zh' ? '調暗課室燈光' : 'Dim Classroom Lights'}
            </span>
            <span className="font-mono">{dimLight ? 'ON' : 'OFF'}</span>
          </button>

          <p className="text-xs text-slate-600 leading-relaxed">
            {lang === 'zh'
              ? '目前只有 2 種顏色！先試試加入綠色和黃色，再開關燈光看看 AI 誤差變化。'
              : 'It starts knowing only Red & Blue! Add Green and Yellow, then toggle Dim Lights.'}
          </p>
        </div>
      }
    />
  );
};

/* ---------------- LESSON 6: TEACH THE MACHINE (HAND SIGN CLASSIFIER) ---------------- */
type Sign = 'forward' | 'left' | 'right' | 'stop' | 'nothing';
const SIGNS: Sign[] = ['forward', 'left', 'right', 'stop', 'nothing'];
const SIGN_LABEL: Record<Sign, BiText> = {
  forward: { en: 'Forward', zh: '前進' },
  left: { en: 'Left', zh: '左轉' },
  right: { en: 'Right', zh: '右轉' },
  stop: { en: 'Stop', zh: '停止' },
  nothing: { en: 'Nothing (empty)', zh: 'Nothing（空背景）' },
};
const bar20 = (confidence: number) => '█'.repeat(Math.max(0, Math.min(20, Math.round(confidence * 20))));
const pct0 = (confidence: number) => `${Math.round(confidence * 100)}%`;

const GestureSim: React.FC<SimulatorProps> = ({ lesson, lang, mode, onModeChange, onRunComplete }) => {
  const [sign, setSign] = useState<Sign | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [strangerHand, setStrangerHand] = useState(false);
  const [dimLight, setDimLight] = useState(false);
  const [farAway, setFarAway] = useState(false);
  const [logs, setLogs] = useState<string[]>(['  [sim] No camera: type a sign (for example forward, stop, left), or quit.']);

  const allowedSigns = mode === 'guided' ? (['forward', 'stop'] as Sign[]) : SIGNS;

  const see = (s: Sign) => {
    const base = s === 'nothing' ? 0.9 : 0.95;
    const penalty = (strangerHand ? 0.18 : 0) + (dimLight ? 0.15 : 0) + (farAway ? 0.2 : 0);
    const jitter = (Math.random() - 0.5) * 0.06;
    const conf = Math.max(0.08, Math.min(0.99, base - penalty + jitter));
    setSign(s);
    setConfidence(conf);
    const line =
      mode === 'guided'
        ? `${s} ${pct0(conf)} sure`
        : `  ${s.padEnd(10)} ${pct0(conf).padStart(4)}  ${bar20(conf)}`;
    setLogs((l) => [...l.slice(-7), line]);
    onRunComplete?.();
  };

  const reset = () => {
    setSign(null);
    setConfidence(null);
    setStrangerHand(false);
    setDimLight(false);
    setFarAway(false);
    setLogs(['  [sim] No camera: type a sign (for example forward, stop, left), or quit.']);
  };

  const code =
    mode === 'guided'
      ? `from aieye import AIEye\n\neye = AIEye()\nSIGNS_TO_TRY = ["forward", "stop"]   # ✏️ add "left" and "right" once these work\n\nprint("Show me a sign. Ctrl+C to finish.")\nwhile True:\n    sign, confidence = eye.see()\n    if sign == "quit":\n        break\n    print(sign, f"{confidence:.0%} sure")`
      : lesson.fullCode;

  const confColor = confidence === null ? '#94A3B8' : confidence >= 0.8 ? '#059669' : confidence >= 0.5 ? '#D97706' : '#DC2626';

  return (
    <Shell
      lang={lang}
      mode={mode}
      onModeChange={onModeChange}
      running={false}
      onRun={() => see(sign ?? 'forward')}
      runLabel={lang === 'zh' ? '再做一次手勢' : 'Show Sign Again'}
      onReset={reset}
      logs={logs}
      code={code}
      downloadName={`lesson06_${mode === 'guided' ? 'check_model_guided.py' : 'check_model.py'}`}
      stage={
        <>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              {lang === 'zh' ? 'Pi 攝影機 · AI 手勢分類器' : 'Pi Camera · AI Hand-Sign Classifier'}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold">
              {(strangerHand || dimLight || farAway) ? <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
              {lang === 'zh' ? (strangerHand || dimLight || farAway ? '有干擾' : '正常環境') : (strangerHand || dimLight || farAway ? 'Conditions degraded' : 'Normal conditions')}
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center py-2">
            <svg viewBox="0 0 300 200" className="w-full max-w-[300px] h-auto" aria-label="Camera viewfinder showing the chosen hand sign">
              <rect x="14" y="14" width="272" height="172" rx="14" fill={dimLight ? '#1E293B' : '#F8FAFC'} stroke="#1E293B" strokeWidth="3.5" />
              {/* corner brackets like a camera viewfinder */}
              {[[24, 24, 1, 1], [276, 24, -1, 1], [24, 176, 1, -1], [276, 176, -1, -1]].map(([x, y, sx, sy], i) => (
                <path key={i} d={`M ${x} ${y + 16 * (sy as number)} L ${x} ${y} L ${x + 16 * (sx as number)} ${y}`} fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
              ))}
              <text x="150" y="44" textAnchor="middle" fontSize="12" fontWeight="700" fill={dimLight ? '#94A3B8' : '#475569'} fontFamily="IBM Plex Mono, monospace">
                {sign ? SIGN_LABEL[sign][lang] : lang === 'zh' ? '未選擇手勢' : 'No sign yet'}
              </text>

              <g transform="translate(150, 112)" opacity={farAway ? 0.45 : 1} style={{ transform: farAway ? 'translate(150px,112px) scale(0.72)' : 'translate(150px,112px) scale(1)' }}>
                {sign === 'nothing' || sign === null ? (
                  <circle cx="0" cy="0" r="3" fill="#475569" opacity="0.4" />
                ) : sign === 'stop' ? (
                  <g>
                    <rect x="-26" y="-46" width="52" height="64" rx="16" fill={strangerHand ? '#FBCFE8' : '#FDE68A'} stroke="#1E293B" strokeWidth="3" />
                    {[-18, -6, 6, 18].map((x) => (
                      <rect key={x} x={x - 4} y="-62" width="8" height="24" rx="4" fill={strangerHand ? '#FBCFE8' : '#FDE68A'} stroke="#1E293B" strokeWidth="2.5" />
                    ))}
                  </g>
                ) : sign === 'forward' ? (
                  <g>
                    <rect x="-10" y="-10" width="20" height="50" rx="8" fill={strangerHand ? '#FBCFE8' : '#FDE68A'} stroke="#1E293B" strokeWidth="3" />
                    <polygon points="0,-56 -20,-20 20,-20" fill="#10B981" stroke="#1E293B" strokeWidth="2.5" />
                  </g>
                ) : sign === 'left' ? (
                  <g>
                    <rect x="-50" y="-10" width="50" height="20" rx="8" fill={strangerHand ? '#FBCFE8' : '#FDE68A'} stroke="#1E293B" strokeWidth="3" />
                    <polygon points="-56,0 -20,-20 -20,20" fill="#10B981" stroke="#1E293B" strokeWidth="2.5" />
                  </g>
                ) : (
                  <g>
                    <rect x="0" y="-10" width="50" height="20" rx="8" fill={strangerHand ? '#FBCFE8' : '#FDE68A'} stroke="#1E293B" strokeWidth="3" />
                    <polygon points="56,0 20,-20 20,20" fill="#10B981" stroke="#1E293B" strokeWidth="2.5" />
                  </g>
                )}
              </g>
            </svg>
          </div>

          <div className="space-y-1.5 border-t border-slate-200 pt-2.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>{lang === 'zh' ? '信心' : 'Confidence'}</span>
              <span className="font-mono tabular-nums" style={{ color: confColor }}>
                {confidence === null ? '—' : pct0(confidence)}
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-300">
              <div className="h-full transition-all duration-300" style={{ width: `${confidence ? confidence * 100 : 0}%`, backgroundColor: confColor }} />
            </div>
          </div>
        </>
      }
      controls={
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-slate-800 mb-2">
              {lang === 'zh' ? '1. 做一個手勢' : '1. Show a sign'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SIGNS.map((s) => {
                const enabled = allowedSigns.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={!enabled}
                    onClick={() => see(s)}
                    title={enabled ? undefined : (lang === 'zh' ? '✏️ 初級版未加入此手勢' : '✏️ Not in SIGNS_TO_TRY yet')}
                    className={`px-3 py-2 rounded-xl border-2 text-xs font-semibold transition-transform ${
                      !enabled
                        ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                        : sign === s
                        ? 'bg-purple-600 text-white border-purple-800'
                        : 'bg-white text-slate-800 border-slate-800 hover:bg-slate-50 active:translate-y-0.5'
                    }`}
                  >
                    {SIGN_LABEL[s][lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">
              {lang === 'zh' ? '2. 試試騙倒 AI' : '2. Try to fool the AI'}
            </p>
            {[
              { v: strangerHand, set: setStrangerHand, en: "Someone else's hand", zh: '別人的手' },
              { v: dimLight, set: setDimLight, en: 'Dim lights', zh: '調暗燈光' },
              { v: farAway, set: setFarAway, en: 'Stand far away', zh: '站遠一點' },
            ].map((t) => (
              <button
                key={t.en}
                type="button"
                onClick={() => t.set((x: boolean) => !x)}
                className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl border-2 text-xs font-semibold transition-colors ${
                  t.v ? 'bg-amber-50 border-amber-500 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{lang === 'zh' ? t.zh : t.en}</span>
                <span className="font-mono">{t.v ? 'ON' : 'OFF'}</span>
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {lang === 'zh'
              ? '試試同一個手勢，開關每個干擾選項，看看信心百分比怎樣下跌。'
              : 'Try the same sign with each toggle on and off, and watch the confidence number drop.'}
          </p>
        </div>
      }
    />
  );
};

/* ---------------- LESSON 7: AI DRIVER (AI SUGGESTS, CODE DECIDES) ---------------- */
const AIDriverSim: React.FC<SimulatorProps> = ({ lesson, lang, mode, onModeChange, onRunComplete }) => {
  const [sign, setSign] = useState<Sign>('stop');
  const [confidencePct, setConfidencePct] = useState(92);
  const [sureEnoughPct, setSureEnoughPct] = useState(80);
  const [lastSign, setLastSign] = useState<Sign | null>(null);
  const [applied, setApplied] = useState<Sign>('stop');
  const [logs, setLogs] = useState<string[]>(['  [sim] Motor plugged into port A', '  [sim] Motor plugged into port B']);

  const threshold = mode === 'guided' ? 80 : sureEnoughPct;
  const allowedSigns = mode === 'guided' ? (['forward', 'left', 'right', 'stop'] as Sign[]) : SIGNS;
  const wiredSigns = mode === 'guided' ? (['forward', 'stop'] as Sign[]) : SIGNS;

  const drive = () => {
    const confidence = confidencePct / 100;
    if (sign === 'stop') {
      setApplied('stop');
      setLogs((l) => [...l.slice(-7), '  stop (always allowed, even unsure)']);
    } else if (!wiredSigns.includes(sign)) {
      setLogs((l) => [...l.slice(-7), `  ✏️ "${sign}" is not wired up yet in Guided mode`]);
    } else if (confidence < threshold / 100) {
      setLogs((l) => [...l.slice(-7), `  not sure enough (${confidencePct}% < ${threshold}%) — keeps doing what it was doing`]);
    } else if (sign === lastSign) {
      setLogs((l) => [...l.slice(-7), `  ${sign} again — already doing that, ignored`]);
    } else {
      setApplied(sign);
      setLogs((l) => [...l.slice(-7), `  ${sign} (${confidencePct}% sure)`]);
    }
    setLastSign(sign);
    onRunComplete?.();
  };

  const reset = () => {
    setSign('stop');
    setApplied('stop');
    setLastSign(null);
    setConfidencePct(92);
    setSureEnoughPct(80);
    setLogs(['  [sim] Motor plugged into port A', '  [sim] Motor plugged into port B']);
  };

  const code =
    mode === 'guided'
      ? `from buildhat import Motor\nfrom aieye import AIEye\n\nleft = Motor("A")\nright = Motor("B")\neye = AIEye()\nSURE_ENOUGH = 0.80   # ✏️ try 0.30, then 0.99. What happens?\n\nwhile True:\n    sign, confidence = eye.see()\n    if sign == "stop":                # stopping is always allowed, even when unsure\n        left.stop()\n        right.stop()\n    elif confidence < SURE_ENOUGH:\n        continue                      # not sure: do nothing\n    elif sign == "forward":\n        left.start(-30)\n        right.start(30)\n    # ✏️ add:  elif sign == "left":   both motors start(30)\n    # ✏️ add:  elif sign == "right":  both motors start(-30)\n    else:\n        left.stop()\n        right.stop()`
      : lesson.fullCode;

  const wheelColor = (side: 'left' | 'right') => {
    if (applied === 'stop' || applied === 'nothing') return '#94A3B8';
    if (applied === 'forward') return '#10B981';
    if (applied === 'left') return side === 'left' ? '#0891B2' : '#67E8F9';
    return side === 'right' ? '#0891B2' : '#67E8F9';
  };

  const heading = applied === 'left' ? -35 : applied === 'right' ? 35 : 0;

  return (
    <Shell
      lang={lang}
      mode={mode}
      onModeChange={onModeChange}
      running={false}
      onRun={drive}
      runLabel={lang === 'zh' ? '送出手勢' : 'Send Sign'}
      onReset={reset}
      logs={logs}
      code={code}
      downloadName={`lesson07_${mode === 'guided' ? 'guided_hand_sign_driver.py' : 'hand_sign_driver.py'}`}
      stage={
        <>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              {lang === 'zh' ? '接口 A (左) + B (右) · AI 駕駛' : 'Port A (Left) + B (Right) · AI Driving'}
            </span>
            <span className="font-mono tabular-nums">
              {lang === 'zh' ? '現時動作' : 'Applied'}: {SIGN_LABEL[applied][lang]}
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center py-2">
            <svg viewBox="0 0 300 200" className="w-full max-w-[300px] h-auto" aria-label="Top-down AI-driven two-wheel robot">
              <g style={{ transform: `translate(150px, 100px) rotate(${heading}deg)`, transition: 'transform 400ms cubic-bezier(0.22,1,0.36,1)' }}>
                <rect x="-22" y="-14" width="8" height="28" rx="3" fill={wheelColor('left')} stroke="#1E293B" strokeWidth="2" />
                <rect x="14" y="-14" width="8" height="28" rx="3" fill={wheelColor('right')} stroke="#1E293B" strokeWidth="2" />
                <rect x="-16" y="-22" width="32" height="44" rx="8" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
                <polygon points="0,-30 -7,-16 7,-16" fill={applied === 'stop' || applied === 'nothing' ? '#CBD5E1' : '#10B981'} stroke="#1E293B" strokeWidth="2" />
                <circle cx="0" cy="6" r="9" fill="#0F172A" />
                <circle cx="0" cy="6" r="4" fill="#38BDF8" />
              </g>
              <text x="150" y="182" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill="#475569">
                {lang === 'zh' ? '(從上方俯視)' : '(top-down view)'}
              </text>
            </svg>
          </div>

          <div className="space-y-1.5 border-t border-slate-200 pt-2.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>{lang === 'zh' ? `信心 vs SURE_ENOUGH (${threshold}%)` : `Confidence vs SURE_ENOUGH (${threshold}%)`}</span>
              <span className="font-mono tabular-nums" style={{ color: confidencePct >= threshold ? '#059669' : '#DC2626' }}>
                {confidencePct}%
              </span>
            </div>
            <div className="relative w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-300">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${confidencePct}%`, backgroundColor: confidencePct >= threshold ? '#059669' : '#DC2626' }}
              />
              <div className="absolute top-0 bottom-0 w-0.5 bg-slate-900" style={{ left: `${threshold}%` }} />
            </div>
          </div>
        </>
      }
      controls={
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-slate-800 mb-2">
              {lang === 'zh' ? '1. AI 看到的手勢' : '1. What the AI sees'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SIGNS.map((s) => {
                const enabled = allowedSigns.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={!enabled}
                    onClick={() => setSign(s)}
                    title={enabled ? undefined : (lang === 'zh' ? '✏️ 初級版未加入此手勢' : '✏️ Not wired up in Guided mode')}
                    className={`px-3 py-2 rounded-xl border-2 text-xs font-semibold transition-transform ${
                      !enabled
                        ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                        : sign === s
                        ? 'bg-cyan-600 text-white border-cyan-800'
                        : 'bg-white text-slate-800 border-slate-800 hover:bg-slate-50 active:translate-y-0.5'
                    }`}
                  >
                    {SIGN_LABEL[s][lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm font-semibold mb-1">
              <label htmlFor="conf-slider">{lang === 'zh' ? '信心 (confidence)' : 'confidence'}</label>
              <span className="font-mono tabular-nums text-cyan-700">{confidencePct}%</span>
            </div>
            <input
              id="conf-slider"
              type="range"
              min={0}
              max={99}
              value={confidencePct}
              onChange={(e) => setConfidencePct(Number(e.target.value))}
              className="w-full accent-cyan-600"
            />
          </div>

          {mode === 'full' ? (
            <div>
              <div className="flex justify-between text-sm font-semibold mb-1">
                <label htmlFor="sure-slider">SURE_ENOUGH</label>
                <span className="font-mono tabular-nums text-cyan-700">{sureEnoughPct}%</span>
              </div>
              <input
                id="sure-slider"
                type="range"
                min={10}
                max={99}
                value={sureEnoughPct}
                onChange={(e) => setSureEnoughPct(Number(e.target.value))}
                className="w-full accent-cyan-600"
              />
            </div>
          ) : (
            <p className="text-xs text-slate-600">
              {lang === 'zh' ? 'SURE_ENOUGH 在初級版固定為 80%。' : 'SURE_ENOUGH is fixed at 80% in Guided mode.'}
            </p>
          )}

          <p className="text-xs text-slate-600 leading-relaxed">
            {lang === 'zh'
              ? '按「送出手勢」看看車子反應。記住：「stop」永遠有效；同一個手勢連續送出兩次會被忽略。'
              : 'Press "Send Sign" to see how the car reacts. Remember: "stop" always works, and sending the same sign twice in a row is ignored.'}
          </p>
        </div>
      }
    />
  );
};

export const LessonSimulator: React.FC<SimulatorProps> = (props) => {
  switch (props.lesson.id) {
    case 1:
      return <FanSim {...props} />;
    case 2:
      return <PointerSim {...props} />;
    case 3:
      return <SquareSim {...props} />;
    case 4:
      return <WallSim {...props} />;
    case 5:
      return <ColourSim {...props} />;
    case 6:
      return <GestureSim {...props} />;
    case 7:
      return <AIDriverSim {...props} />;
    default:
      return null;
  }
};
