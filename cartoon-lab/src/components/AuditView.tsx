import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Lang } from '../data/lessons';

interface AuditViewProps {
  lang: Lang;
  onTryLesson: () => void;
}

const FINDINGS = [
  {
    area: { en: 'Navigation & Journey', zh: '導覽與學習路線' },
    before: {
      en: 'Flat left sidebar list (aside#list) in docker/lab/static/index.html with no milestones, progress state, or completion cues.',
      zh: '舊版 docker/lab/static/index.html 只有單調左側文字清單（aside#list），沒有關卡進度或完成狀態。',
    },
    after: {
      en: 'Visual Journey Map for Lessons 1–5 + compact 5-lesson top progress rail showing completed checkmarks saved in localStorage.',
      zh: '改用「卡通冒險地圖」加頂部 5 課進度條，並自動記錄完成狀態。',
    },
  },
  {
    area: { en: 'Grade 5 Cognitive Load', zh: '小五學生認知負荷' },
    before: {
      en: 'Drops students straight onto a raw <textarea> Python editor, a file dropdown, and an always-visible stdin box ("Answers typed into the program").',
      zh: '一打開就看到純文字 Python 編輯器、檔案下拉選單和常駐的 stdin 輸入框，對小五學生太壓迫。',
    },
    after: {
      en: '4-step progressive quest (Story & Build → Predict → Code & Watch → Reflect) with interactive sliders synced live to the real Python code.',
      zh: '拆成 4 個輕鬆步驟：故事與組裝 → 先預測 → 滑桿與動畫模擬 → 討論，原始程式碼可按需展開。',
    },
  },
  {
    area: { en: 'Simulation Feedback', zh: '模擬結果回饋' },
    before: {
      en: 'Pressing Run prints plain text lines like `[sim] Motor A: run_for_degrees(360)` inside a <pre> box.',
      zh: '按下執行後只在文字框顯示 `[sim] Motor A: run_for_degrees(360)`，難以想像畫面。',
    },
    after: {
      en: 'Live cartoon stages: spinning fan, clock protractor, square-driving car, wall-stopping rover with -1 backup toggle, and RGB nearest-neighbour map.',
      zh: '5 個即時動畫舞台：轉動風扇、時鐘指針、正方形小車、避牆探測器（可模擬 -1 睇漏眼）與顏色最近鄰地圖！',
    },
  },
  {
    area: { en: 'Hardware & Wiring Clarity', zh: '接線與硬件指引' },
    before: {
      en: 'Port A–D wiring rules are buried in Markdown prose, causing frequent "nothing plugged in" or wrong-port mistakes.',
      zh: '接口 A–D 的接線說明藏在長段 Markdown 文字裏，學生容易插錯口。',
    },
    after: {
      en: 'Interactive color-coded Build HAT SVG wiring diagram per lesson plus a real hardware photo walkthrough and troubleshooting cards.',
      zh: '每課配備彩色 Build HAT 接線圖，加上真實硬件照片教學與常見問題排解。',
    },
  },
  {
    area: { en: 'Predict-First Pedagogy', zh: '「先預測」教學法' },
    before: {
      en: 'Docstrings inside guided_*.py say "PREDICT first!", but the web UI gives no place for students to lock in a guess.',
      zh: '程式註解要求學生「先預測再執行」，但舊版網頁沒有互動預測區。',
    },
    after: {
      en: 'Dedicated Step 2 prediction card with instant cartoon mascot feedback before students launch the simulator.',
      zh: '獨立的第 2 步預測卡，讓學生先選擇答案並獲得波圖的即時鼓勵與解釋。',
    },
  },
];

export const AuditView: React.FC<AuditViewProps> = ({ lang, onTryLesson }) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-sky-700">
            {lang === 'zh' ? '檢視來源：RoboticLego/Robot1-Lesson1-7' : 'Source reviewed: RoboticLego/Robot1-Lesson1-7'}
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            {lang === 'zh' ? 'UI / UX 改善分析報告' : 'Navigation & UX Audit (Lessons 1–5)'}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {lang === 'zh'
              ? '以下整理了倉庫現有 docker/lab/static/index.html 的主要痛點，以及我們如何在這個卡通版本中逐一解決。'
              : 'Concrete findings from inspecting your current `docker/lab/static/index.html` and `lessons/01–05`, paired with the cartoon-guided patterns built in this prototype.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onTryLesson}
          className="comic-btn inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl whitespace-nowrap shrink-0"
        >
          {lang === 'zh' ? '體驗第 4 課模擬' : 'Try Lesson 4 Demo'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Before / After Table */}
      <div className="comic-card-soft rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3.5 px-5 font-semibold w-44">{lang === 'zh' ? '改善項目' : 'Area'}</th>
                <th className="py-3.5 px-5 font-semibold">{lang === 'zh' ? '現有 Repo UI 痛點' : 'Current Repo UI'}</th>
                <th className="py-3.5 px-5 font-semibold">{lang === 'zh' ? '卡通引導新設計' : 'New Cartoon-Guided UX'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {FINDINGS.map((row) => (
                <tr key={row.area.en} className="align-top">
                  <td className="py-4 px-5 font-display font-semibold text-slate-900">{row.area[lang]}</td>
                  <td className="py-4 px-5 text-slate-600 leading-relaxed">{row.before[lang]}</td>
                  <td className="py-4 px-5 text-slate-900 leading-relaxed">{row.after[lang]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick wins to backport into the repo */}
      <div className="comic-card-soft rounded-2xl p-6 space-y-3">
        <h2 className="font-display font-semibold text-lg text-slate-900">
          {lang === 'zh' ? '可直接放回你 Repo 的 3 個快速改善' : '3 Quick Wins to Backport into Your Repo'}
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
          <li>
            {lang === 'zh'
              ? '只在第 5 課顯示 stdin 輸入框，並把 SD 卡 / Wi-Fi 傳送收進「匯出」摺疊選單，令畫面清爽很多。'
              : 'Hide the raw `stdin` textarea on Lessons 1–4 (only needed for Lesson 5 prompts), and move SD card / Wi-Fi class-code upload into a collapsible "Send to Robot" drawer.'}
          </li>
          <li>
            {lang === 'zh'
              ? '為 docker/lab/server.py 新增結構化欄位（port mapping、prediction question、guided slider bounds），前端即可自動產生互動介面。'
              : 'Keep `guided_*.py` as the single source of truth, and add a tiny `lesson.json` per folder specifying active ports, prediction quiz, and editable variable ranges.'}
          </li>
          <li>
            {lang === 'zh'
              ? '保留原有的 ?lang=zh 雙語切換，並在每個學生模擬結果旁顯示「感知 / 思考 / 行動」三個燈號，貫徹第 1–5 課核心概念。'
              : 'Keep your existing `?lang=zh` toggle and add a persistent Sense / Think / Act indicator bar so Grade 5 students see the robot upgrade from Lesson 1 to Lesson 4.'}
          </li>
        </ol>
      </div>
    </div>
  );
};
