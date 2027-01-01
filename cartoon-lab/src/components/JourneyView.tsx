import React from 'react';
import { ArrowRight, CheckCircle2, PlayCircle } from 'lucide-react';
import { Lang, LessonData } from '../data/lessons';
import { BottoMascot } from './Mascot';

interface JourneyViewProps {
  lessons: LessonData[];
  lang: Lang;
  completedIds: number[];
  onOpenLesson: (id: number) => void;
}

const MiniLessonArt: React.FC<{ id: number; accent: string }> = ({ id, accent }) => {
  switch (id) {
    case 1:
      return (
        <svg viewBox="0 0 96 72" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect x="28" y="56" width="40" height="8" rx="3" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="44" y="34" width="8" height="22" fill="#94A3B8" stroke="#1E293B" strokeWidth="2.5" />
          <g transform="translate(48,30)">
            <rect x="-5" y="-24" width="10" height="20" rx="5" fill={accent} stroke="#1E293B" strokeWidth="2.5" />
            <rect x="-5" y="-24" width="10" height="20" rx="5" fill={accent} stroke="#1E293B" strokeWidth="2.5" transform="rotate(120)" />
            <rect x="-5" y="-24" width="10" height="20" rx="5" fill={accent} stroke="#1E293B" strokeWidth="2.5" transform="rotate(240)" />
            <circle cx="0" cy="0" r="6" fill="#EAB308" stroke="#1E293B" strokeWidth="2.5" />
          </g>
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 96 72" className="w-24 h-18 shrink-0" aria-hidden="true">
          <circle cx="48" cy="36" r="28" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
          <text x="48" y="19" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1E293B">12</text>
          <text x="67" y="39" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1E293B">3</text>
          <line x1="48" y1="36" x2="64" y2="24" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <circle cx="48" cy="36" r="5" fill="#EAB308" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 96 72" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect x="20" y="14" width="56" height="44" rx="4" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="6 4" />
          <rect x="34" y="44" width="24" height="16" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="30" y="41" width="6" height="8" rx="2" fill="#D97706" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="56" y="41" width="6" height="8" rx="2" fill="#0284C7" stroke="#1E293B" strokeWidth="1.5" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 96 72" className="w-24 h-18 shrink-0" aria-hidden="true">
          <line x1="8" y1="56" x2="88" y2="56" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="70" y="16" width="14" height="40" rx="2" fill="#FCA5A5" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M40 36 L69 24 L69 48 Z" fill={accent} opacity="0.24" />
          <rect x="16" y="28" width="26" height="22" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="38" cy="36" r="5" fill={accent} stroke="#1E293B" strokeWidth="2" />
          <circle cx="22" cy="52" r="5" fill="#334155" stroke="#1E293B" strokeWidth="2" />
          <circle cx="36" cy="52" r="5" fill="#334155" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 6:
      return (
        <svg viewBox="0 0 96 72" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect x="18" y="20" width="60" height="40" rx="8" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="30" y="12" width="12" height="10" rx="2" fill="#334155" stroke="#1E293B" strokeWidth="2" />
          <circle cx="48" cy="40" r="14" fill={accent} opacity="0.25" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="48" cy="40" r="6" fill={accent} />
          <rect x="22" y="48" width="10" height="6" rx="2" fill="#22C55E" />
          <rect x="34" y="48" width="10" height="6" rx="2" fill="#EAB308" opacity="0.6" />
        </svg>
      );
    case 7:
      return (
        <svg viewBox="0 0 96 72" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect x="14" y="44" width="68" height="16" rx="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="10" y="36" width="10" height="20" rx="3" fill="#D97706" stroke="#1E293B" strokeWidth="2" />
          <rect x="76" y="36" width="10" height="20" rx="3" fill="#0284C7" stroke="#1E293B" strokeWidth="2" />
          <circle cx="48" cy="22" r="10" fill={accent} opacity="0.3" stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="48" cy="22" r="4" fill={accent} />
          <path d="M48 32 L48 44" stroke="#1E293B" strokeWidth="2" strokeDasharray="3 3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 96 72" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect x="14" y="42" width="18" height="14" rx="3" fill="#EF4444" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="36" y="42" width="18" height="14" rx="3" fill="#22C55E" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="58" y="42" width="18" height="14" rx="3" fill="#3B82F6" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="36" y="14" width="22" height="18" rx="5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M47 32 L38 42 L56 42 Z" fill="#EAB308" opacity="0.35" />
        </svg>
      );
  }
};

export const JourneyView: React.FC<JourneyViewProps> = ({
  lessons,
  lang,
  completedIds,
  onOpenLesson,
}) => {
  const nextLesson = lessons.find((l) => !completedIds.includes(l.id)) || lessons[0];
  const progressCount = completedIds.length;
  const totalLessons = lessons.length;

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="comic-card rounded-3xl p-6 sm:p-10 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold text-sky-700 tracking-wide">
              {lang === 'zh'
                ? 'RoboticLego / Robot1-Lesson1-7 · 互動卡通教學指南'
                : 'RoboticLego / Robot1-Lesson1-7 · Cartoon Guided Studio'}
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 leading-[1.12]">
              {lang === 'zh'
                ? `跟著波圖，玩轉機械人第 1 至 ${totalLessons} 課！`
                : `Build, predict, and code Lessons 1–${totalLessons} with Botto.`}
            </h1>
            <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
              {lang === 'zh'
                ? '把原本的純文字程式碼和指令界面，變成一步一步的卡通任務：先看接線圖、預測結果、在動畫模擬器實驗，最後討論 AI 原理！'
                : 'Replacing dense markdown and raw text consoles with a friendly four-step mission for every lesson: Story & Build, Predict, Live Simulator, and Reflect.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson.id)}
                className="comic-btn inline-flex items-center gap-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm px-6 py-3 rounded-xl whitespace-nowrap"
              >
                <PlayCircle className="w-4 h-4" />
                {progressCount > 0
                  ? lang === 'zh'
                    ? `繼續第 ${nextLesson.id} 課`
                    : `Continue Lesson ${nextLesson.id}`
                  : lang === 'zh'
                  ? '開始第 1 課'
                  : 'Start Lesson 1'}
              </button>
              <span className="text-sm font-medium text-slate-600 tabular-nums">
                {lang === 'zh'
                  ? `已完成 ${progressCount} / ${totalLessons} 課`
                  : `${progressCount} of ${totalLessons} lessons completed`}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center bg-sky-50 border-2 border-slate-800 rounded-2xl p-6">
            <div className="animate-float-slow">
              <BottoMascot mood={progressCount === totalLessons ? 'excited' : 'happy'} size={156} />
            </div>
            <p className="mt-3 text-center text-sm font-semibold text-slate-800">
              {lang === 'zh'
                ? '感知 → 思考 → 行動'
                : 'Sense → Think → Act'}
            </p>
            <p className="text-xs text-slate-600 text-center mt-0.5">
              {lang === 'zh'
                ? '適合小五初級版與小六至中一完整版'
                : 'Built for Grade 5 Guided & Grades 6–7 Full'}
            </p>
          </div>
        </div>
      </section>

      {/* Cartoon Winding Mission Map for Lessons 1-7 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {lang === 'zh' ? `課堂冒險路線（第 1–${totalLessons} 課）` : `Lesson 1–${totalLessons} Mission Map`}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'zh'
                ? '點擊任何一站，立即開始該課的動畫實驗與互動預測。'
                : 'Click any station below to open its story, wiring diagram, prediction quiz, and live simulator.'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-600 tabular-nums">
            <div className="w-32 h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${(progressCount / totalLessons) * 100}%` }}
              />
            </div>
            <span className="font-semibold">{Math.round((progressCount / totalLessons) * 100)}%</span>
          </div>
        </div>

        <div className="space-y-4">
          {lessons.map((lesson) => {
            const done = completedIds.includes(lesson.id);
            const portSummary =
              lesson.ports.map((p) => `Port ${p.port}`).join(', ') ||
              (lang === 'zh' ? 'Pi 攝影機' : 'Pi Camera');
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onOpenLesson(lesson.id)}
                className="w-full text-left comic-card rounded-2xl p-5 sm:p-6 hover:-translate-y-0.5 transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="flex items-center gap-4 shrink-0">
                    <div
                      className="w-12 h-12 rounded-xl border-2 border-slate-800 flex items-center justify-center font-display font-bold text-xl text-white shrink-0"
                      style={{ backgroundColor: lesson.accent }}
                    >
                      {lesson.id}
                    </div>
                    <MiniLessonArt id={lesson.id} accent={lesson.accent} />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{lesson.duration[lang]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{portSummary}</span>
                      {done && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {lang === 'zh' ? '已完成' : 'Completed'}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {lesson.title[lang]} — {lesson.subtitle[lang]}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {lesson.bigIdea[lang]}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-sm font-semibold text-sky-700 shrink-0">
                    <span>{lang === 'zh' ? '進入課堂' : 'Open Lesson'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
