import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, Terminal, Volume2, Square } from 'lucide-react';
import { Lang, LessonData, LessonStep, UI } from '../data/lessons';
import { BottoSpeech } from './Mascot';
import { WiringDiagram } from './WiringDiagram';
import { LessonSimulator } from './Simulators';
import { defaultSpeechLang, speakText, stopSpeaking, unlockTTS } from '../utils/speech';

interface LessonStudioProps {
  lessons: LessonData[];
  activeLessonId: number;
  lang: Lang;
  completedIds: number[];
  predictions: Record<number, string>;
  onSelectLesson: (id: number) => void;
  onPredict: (lessonId: number, optionId: string) => void;
  onToggleComplete: (lessonId: number) => void;
}

const STEP_ORDER: LessonStep[] = ['story', 'predict', 'code', 'reflect'];

export const LessonStudio: React.FC<LessonStudioProps> = ({
  lessons,
  activeLessonId,
  lang,
  completedIds,
  predictions,
  onSelectLesson,
  onPredict,
  onToggleComplete,
}) => {
  const lesson = lessons.find((l) => l.id === activeLessonId) || lessons[0];
  const [step, setStep] = useState<LessonStep>('story');
  const [mode, setMode] = useState<'guided' | 'full'>('guided');
  const [ranSim, setRanSim] = useState(false);
  const [readingAloud, setReadingAloud] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const readCurrentStep = () => {
    unlockTTS();
    if (readingAloud) {
      stopSpeaking();
      setReadingAloud(false);
      return;
    }
    const text =
      step === 'story'
        ? [
            lesson.title[lang],
            lesson.bigIdea[lang],
            ...lesson.storyPanels.map((p) => p.line[lang]),
            ...lesson.buildSteps.map((s) => s[lang]),
          ].join('. ')
        : step === 'predict'
        ? `${lesson.predictQuestion[lang]}. ${lesson.predictHint[lang]}`
        : step === 'code'
        ? lesson.challenge[lang]
        : [lesson.aiThread[lang], ...lesson.discussions.map((d) => d[lang])].join('. ');

    speakText(text, defaultSpeechLang(lang), {
      onStart: () => setReadingAloud(true),
      onEnd: () => setReadingAloud(false),
    });
  };

  const selectedOptionId = predictions[lesson.id];
  const selectedOption = lesson.predictOptions.find((o) => o.id === selectedOptionId);
  const isCompleted = completedIds.includes(lesson.id);

  const changeLesson = (id: number) => {
    stopSpeaking();
    setReadingAloud(false);
    onSelectLesson(id);
    setStep('story');
    setRanSim(false);
  };

  const stepIndex = STEP_ORDER.indexOf(step);

  return (
    <div className="space-y-6">
      {/* Compact 5-Lesson Progress Rail */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {lessons.map((l) => {
          const active = l.id === lesson.id;
          const done = completedIds.includes(l.id);
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => changeLesson(l.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : done
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:border-emerald-500'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
            >
              <span className="font-mono tabular-nums">{l.id}.</span>
              <span>{l.title[lang]}</span>
              {done && <CheckCircle2 className={`w-3.5 h-3.5 ${active ? 'text-emerald-300' : 'text-emerald-600'}`} />}
            </button>
          );
        })}
      </div>

      {/* Lesson Header Card */}
      <div className="bg-white border-2 border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">
              {lang === 'zh' ? `第 ${lesson.id} 課` : `Lesson ${lesson.id}`} · {lesson.duration[lang]} · {lesson.subtitle[lang]}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {lesson.title[lang]}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">{lesson.bigIdea[lang]}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-200">
            <button
              type="button"
              onClick={readCurrentStep}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap ${
                readingAloud
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100'
              }`}
            >
              {readingAloud ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
              {readingAloud
                ? lang === 'zh'
                  ? '停止朗讀'
                  : 'Stop'
                : lang === 'zh'
                ? '朗讀本步'
                : 'Read Aloud'}
            </button>
            <span className={lesson.senseThinkAct.sense ? 'text-emerald-700' : 'text-slate-400'}>
              {lesson.senseThinkAct.sense ? '●' : '○'} {UI.common.sense[lang]}
            </span>
            <span className={lesson.senseThinkAct.think ? 'text-emerald-700' : 'text-slate-400'}>
              {lesson.senseThinkAct.think ? '●' : '○'} {UI.common.think[lang]}
            </span>
            <span className={lesson.senseThinkAct.act ? 'text-emerald-700' : 'text-slate-400'}>
              {lesson.senseThinkAct.act ? '●' : '○'} {UI.common.act[lang]}
            </span>
          </div>
        </div>

        {/* 4-Step Segmented Quest Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5 p-1.5 bg-slate-100 rounded-xl border border-slate-200">
          {STEP_ORDER.map((s) => {
            const active = step === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStep(s)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap truncate ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {UI.steps[s][lang]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      {step === 'story' && (
        <div className="space-y-6">
          <div className="space-y-4">
            {lesson.storyPanels.map((panel, i) => (
              <BottoSpeech key={i} mood={panel.mood} text={panel.line[lang]} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className={lesson.id === 1 ? 'lg:col-span-7' : 'lg:col-span-12'}>
              <WiringDiagram activePorts={lesson.ports} lang={lang} />
            </div>

            {lesson.id === 1 && (
              <div className="lg:col-span-5 comic-card-soft rounded-2xl overflow-hidden flex flex-col">
                <img
                  src="/assets/aistudio/IMG_5687_111e4649.JPG"
                  alt="Real Raspberry Pi with Build HAT, 9V power barrel jack, and flat white LEGO LPF2 ribbon cables"
                  referrerPolicy="no-referrer"
                  className="w-full h-52 object-cover"
                />
                <div className="p-4 space-y-1">
                  <h4 className="font-display font-semibold text-sm text-slate-900">
                    {lang === 'zh' ? '你的真實硬件參考' : 'Your Real Hardware Stack'}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'zh'
                      ? '檢查兩盞紅色電源燈有否亮起，並確保扁平白色 LPF2 排線穩固插入接口 A。'
                      : 'Check that the red power LEDs are lit from the 9V barrel supply, and push the flat white LPF2 cable into Port A until it clicks.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="comic-card-soft rounded-2xl p-5">
            <h3 className="font-display font-semibold text-base text-slate-900 mb-3">
              {lang === 'zh' ? '組裝檢查清單' : 'Build Checklist'}
            </h3>
            <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
              {lesson.buildSteps.map((st, idx) => (
                <li key={idx} className="leading-relaxed">
                  {st[lang]}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {step === 'predict' && (
        <div className="comic-card rounded-2xl p-6 space-y-5">
          <BottoSpeech
            mood={selectedOption ? (selectedOption.correct ? 'excited' : 'oops') : 'thinking'}
            text={lesson.predictQuestion[lang]}
            subtext={lang === 'zh' ? `提示：${lesson.predictHint.zh}` : `Hint: ${lesson.predictHint.en}`}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            {lesson.predictOptions.map((opt) => {
              const chosen = selectedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPredict(lesson.id, opt.id)}
                  className={`text-left p-4 rounded-xl border-2 font-medium text-sm leading-snug transition-all ${
                    chosen
                      ? opt.correct
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                        : 'bg-amber-50 border-amber-500 text-amber-950'
                      : 'bg-white border-slate-300 text-slate-800 hover:border-slate-800'
                  }`}
                >
                  {opt.label[lang]}
                </button>
              );
            })}
          </div>

          {selectedOption && (
            <div
              className={`rounded-xl border-2 p-4 text-sm font-medium ${
                selectedOption.correct
                  ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                  : 'bg-amber-50 border-amber-500 text-amber-900'
              }`}
            >
              {selectedOption.feedback[lang]}
            </div>
          )}
        </div>
      )}

      {step === 'code' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-1">
            <span>
              <strong className="text-slate-800">{lang === 'zh' ? '本課挑戰：' : 'Challenge: '}</strong>
              {lesson.challenge[lang]}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-slate-500">
              <Terminal className="w-3.5 h-3.5" />
              {lesson.cliCommand}
            </span>
          </div>

          <LessonSimulator
            key={lesson.id}
            lesson={lesson}
            lang={lang}
            mode={mode}
            onModeChange={setMode}
            onRunComplete={() => setRanSim(true)}
          />

          {ranSim && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-xl px-4 py-3 text-sm text-emerald-900 flex items-center justify-between gap-3">
              <span>
                {lang === 'zh'
                  ? '太棒了！你已經成功執行模擬，可以進入第 4 步討論與完成！'
                  : 'Nice run! Head to Step 4 to reflect on what happened and mark this lesson complete.'}
              </span>
              <button
                type="button"
                onClick={() => setStep('reflect')}
                className="text-xs font-bold text-emerald-800 underline shrink-0"
              >
                {lang === 'zh' ? '前往討論 →' : 'Go to Reflect →'}
              </button>
            </div>
          )}
        </div>
      )}

      {step === 'reflect' && (
        <div className="space-y-5">
          <BottoSpeech
            mood={isCompleted ? 'excited' : 'teaching'}
            text={lesson.aiThread[lang]}
          />

          <div className="comic-card-soft rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-semibold text-lg text-slate-900">
              {lang === 'zh' ? '課堂討論問題' : 'Discussion Questions'}
            </h3>
            <ul className="space-y-3 text-sm text-slate-700 list-disc list-inside">
              {lesson.discussions.map((d, idx) => (
                <li key={idx} className="leading-relaxed">
                  {d[lang]}
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onToggleComplete(lesson.id)}
                className={`comic-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-400 hover:bg-amber-500 text-slate-900'
                }`}
              >
                {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                {isCompleted ? UI.common.completed[lang] : UI.common.complete[lang]}
              </button>

              {lesson.id < lessons.length && (
                <button
                  type="button"
                  onClick={() => changeLesson(lesson.id + 1)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-900"
                >
                  {lang === 'zh' ? `前往第 ${lesson.id + 1} 課` : `Next: Lesson ${lesson.id + 1}`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step Footer Navigation */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={() => setStep(STEP_ORDER[Math.max(0, stepIndex - 1)])}
          disabled={stepIndex === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl disabled:opacity-40 hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
          {UI.common.prev[lang]}
        </button>

        <button
          type="button"
          onClick={() => setStep(STEP_ORDER[Math.min(STEP_ORDER.length - 1, stepIndex + 1)])}
          disabled={stepIndex === STEP_ORDER.length - 1}
          className="comic-btn inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold bg-slate-900 text-white rounded-xl"
        >
          {UI.common.next[lang]}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
