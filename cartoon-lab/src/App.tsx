/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { LESSONS, Lang, UI, ViewId } from './data/lessons';
import { JourneyView } from './components/JourneyView';
import { LessonStudio } from './components/LessonStudio';
import { VoiceLabView } from './components/VoiceLabView';
import { HardwareView } from './components/HardwareView';
import { AuditView } from './components/AuditView';

const STORAGE_KEY = 'robot_lab_cartoon_progress_v1';

interface SavedProgress {
  completedIds: number[];
  predictions: Record<number, string>;
  lang: Lang;
}

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
        predictions: parsed.predictions && typeof parsed.predictions === 'object' ? parsed.predictions : {},
        lang: parsed.lang === 'zh' ? 'zh' : 'en',
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { completedIds: [], predictions: {}, lang: 'en' };
}

export default function App() {
  const initial = loadProgress();
  const [lang, setLang] = useState<Lang>(initial.lang);
  const [view, setView] = useState<ViewId>('journey');
  const [activeLessonId, setActiveLessonId] = useState<number>(1);
  const [completedIds, setCompletedIds] = useState<number[]>(initial.completedIds);
  const [predictions, setPredictions] = useState<Record<number, string>>(initial.predictions);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ completedIds, predictions, lang })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [completedIds, predictions, lang]);

  const openLesson = (id: number) => {
    setActiveLessonId(id);
    setView('lessons');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePredict = (lessonId: number, optionId: string) => {
    setPredictions((prev) => ({ ...prev, [lessonId]: optionId }));
  };

  const handleToggleComplete = (lessonId: number) => {
    setCompletedIds((prev) =>
      prev.includes(lessonId) ? prev.filter((x) => x !== lessonId) : [...prev, lessonId]
    );
  };

  const navItems: { id: ViewId; label: string }[] = [
    { id: 'journey', label: UI.nav.journey[lang] },
    { id: 'lessons', label: UI.nav.lessons[lang] },
    { id: 'voice', label: UI.nav.voice[lang] },
    { id: 'hardware', label: UI.nav.hardware[lang] },
    { id: 'audit', label: UI.nav.audit[lang] },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f8fc] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b-2 border-slate-800 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setView('journey')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Robot Lab
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-sky-600 text-slate-900'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action button */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline whitespace-nowrap shrink-0"
            >
              {lang === 'zh' ? '程式編輯器 →' : 'Code Editor →'}
            </a>
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'zh' : 'en'))}
              className="comic-btn px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'en' ? '中文' : 'English'}
            </button>
          </div>
        </div>

        {/* Non-sticky mobile link row */}
        <nav className="md:hidden flex items-center justify-around gap-2 px-3 py-2 border-t border-slate-200 bg-slate-50 text-xs font-semibold">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`px-2 py-1 rounded-md whitespace-nowrap ${
                view === item.id ? 'text-sky-700 bg-sky-50' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {view === 'journey' && (
          <JourneyView
            lessons={LESSONS}
            lang={lang}
            completedIds={completedIds}
            onOpenLesson={openLesson}
          />
        )}

        {view === 'lessons' && (
          <LessonStudio
            lessons={LESSONS}
            activeLessonId={activeLessonId}
            lang={lang}
            completedIds={completedIds}
            predictions={predictions}
            onSelectLesson={setActiveLessonId}
            onPredict={handlePredict}
            onToggleComplete={handleToggleComplete}
          />
        )}

        {view === 'voice' && <VoiceLabView lang={lang} />}

        {view === 'hardware' && <HardwareView lang={lang} />}

        {view === 'audit' && (
          <AuditView lang={lang} onTryLesson={() => openLesson(4)} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Robot Lab · {lang === 'zh' ? '第 1–7 課卡通引導原型' : 'Cartoon-Guided Prototype for Lessons 1–7'}
          </span>
          <a
            href="https://github.com/RoboticLego/Robot1-Lesson1-7"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-900 underline"
          >
            RoboticLego/Robot1-Lesson1-7
          </a>
        </div>
      </footer>
    </div>
  );
}
