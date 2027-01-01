import React, { useState } from 'react';
import { CheckCircle2, Wrench } from 'lucide-react';
import { Lang } from '../data/lessons';

interface HardwareViewProps {
  lang: Lang;
}

const CALLOUTS = [
  {
    id: 1,
    title: { en: 'Raspberry Pi + Build HAT', zh: 'Raspberry Pi + Build HAT' },
    desc: {
      en: 'Green Build HAT sits directly on top of the Pi GPIO pins on a clear acrylic base.',
      zh: '綠色 Build HAT 穩固插在 Raspberry Pi 的 GPIO 針腳上，底部有透明亞加力底板。',
    },
  },
  {
    id: 2,
    title: { en: '9V / 8V External Barrel Power', zh: '9V / 8V 外置圓頭電源' },
    desc: {
      en: 'Must be plugged into the Build HAT directly. USB-C alone only gives 5.1V and cannot spin motors safely!',
      zh: '必須直接插進 Build HAT。單靠 USB-C 只有 5.1V，無法穩定驅動 LEGO 摩打！',
    },
  },
  {
    id: 3,
    title: { en: 'Flat White LPF2 Ribbon Cables', zh: '扁平白色 LPF2 排線' },
    desc: {
      en: 'Push each clear clip firmly into Ports A–D until it clicks into place.',
      zh: '把每個透明接頭穩固推入接口 A–D，直到聽到「卡」一聲。',
    },
  },
  {
    id: 4,
    title: { en: 'Red Power LEDs', zh: '紅色電源指示燈' },
    desc: {
      en: 'Both red LEDs glowing confirm power is reaching the Pi and the Build HAT board.',
      zh: '兩盞紅燈同時亮起，代表電力已正常送到 Raspberry Pi 和 Build HAT。',
    },
  },
];

const TROUBLESHOOTING = [
  {
    err: 'Build HAT: not found',
    fix: {
      en: 'Press the HAT fully onto the GPIO pins, plug in its 8V supply, and run sudo ./sdcard/install.sh again.',
      zh: '把 HAT 完全壓緊到 GPIO 針腳，插上 8V 電源，必要時重新執行 sudo ./sdcard/install.sh。',
    },
  },
  {
    err: 'Power: 5.1V',
    fix: {
      en: 'Only USB-C is powering the Pi — plug the external 8V / 9V barrel supply into the Build HAT itself.',
      zh: '目前只有 USB-C 供電——請把外置 8V / 9V 圓頭電源線插進 Build HAT！',
    },
  },
  {
    err: 'Port A: nothing plugged in',
    fix: {
      en: 'Push the flat white LEGO connector into Port A until it clicks, then run robotlab check.',
      zh: '把扁平白色 LEGO 接頭推入接口 A 直到聽到「卡」一聲，再執行 robotlab check。',
    },
  },
];

export const HardwareView: React.FC<HardwareViewProps> = ({ lang }) => {
  const [selected, setSelected] = useState<number>(1);
  const activeCallout = CALLOUTS.find((c) => c.id === selected) || CALLOUTS[0];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">
          {lang === 'zh' ? '硬件組裝與檢查指南' : 'Hardware Setup & Wiring Check'}
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          {lang === 'zh'
            ? '對照你的真實 Raspberry Pi + Build HAT 裝置，點擊下方編號檢查每個關鍵部位。'
            : 'Match your real Raspberry Pi + Build HAT stack below and click each numbered part to verify before running Lesson 1.'}
        </p>
      </div>

      {/* Real Hardware Photo + Interactive Part Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 comic-card rounded-2xl overflow-hidden bg-slate-100">
          <img
            src="/assets/aistudio/IMG_5687_111e4649.JPG"
            alt="Student hardware photo showing Raspberry Pi, Build HAT, 9V battery barrel power, red LEDs, and white LPF2 cables"
            referrerPolicy="no-referrer"
            className="w-full h-full min-h-[300px] max-h-[420px] object-cover"
          />
        </div>

        <div className="lg:col-span-5 comic-card-soft rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <h2 className="font-display font-semibold text-lg text-slate-900">
              {lang === 'zh' ? '1. 找出四個關鍵部位' : '1. Spot the 4 Key Parts'}
            </h2>
            {CALLOUTS.map((c) => {
              const active = c.id === selected;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelected(c.id)}
                  className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border-2 transition-colors ${
                    active
                      ? 'bg-sky-50 border-sky-600 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      active ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {c.id}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{c.title[lang]}</div>
                    {active && <p className="text-xs text-slate-600 mt-1 leading-relaxed">{c.desc[lang]}</p>}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 inline-flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>{activeCallout.title[lang]}:</strong>{' '}
              {lang === 'zh'
                ? '完成接線後可在終端機執行 robotlab check 確認電壓為 8V。'
                : 'After wiring, run `robotlab check` in the terminal to verify full 8V power.'}
            </span>
          </div>
        </div>
      </div>

      {/* Port A-D Mapping Table from lessons/README.md */}
      <div className="comic-card-soft rounded-2xl p-5 sm:p-6 overflow-x-auto">
        <h2 className="font-display font-semibold text-lg text-slate-900 mb-3">
          {lang === 'zh' ? '接口 A–D 接線一覽（第 1–7 課）' : 'Build HAT Port Reference (Lessons 1–7)'}
        </h2>
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-xs text-slate-500">
              <th className="py-2 pr-4 font-semibold">{lang === 'zh' ? '接口' : 'Port'}</th>
              <th className="py-2 pr-4 font-semibold">{lang === 'zh' ? '零件' : 'Part'}</th>
              <th className="py-2 font-semibold">{lang === 'zh' ? '使用課堂' : 'Used In'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="py-2.5 pr-4 font-mono font-bold text-sky-700">Port A</td>
              <td className="py-2.5 pr-4">{lang === 'zh' ? '風扇摩打 / 指針摩打 / 左輪摩打' : 'Fan motor / Pointer motor / Left wheel motor'}</td>
              <td className="py-2.5 text-slate-600">{lang === 'zh' ? '第 1、2、3、4、7 課' : 'Lessons 1, 2, 3, 4, 7'}</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-4 font-mono font-bold text-amber-700">Port B</td>
              <td className="py-2.5 pr-4">{lang === 'zh' ? '右輪摩打' : 'Right wheel motor'}</td>
              <td className="py-2.5 text-slate-600">{lang === 'zh' ? '第 3、4、7 課' : 'Lessons 3, 4, 7'}</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-4 font-mono font-bold text-emerald-700">Port C</td>
              <td className="py-2.5 pr-4">{lang === 'zh' ? '距離感應器（向前）' : 'Distance sensor (facing forward)'}</td>
              <td className="py-2.5 text-slate-600">{lang === 'zh' ? '第 4 課' : 'Lesson 4'}</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-4 font-mono font-bold text-rose-700">Port D</td>
              <td className="py-2.5 pr-4">{lang === 'zh' ? '力量感應器（後備）或顏色感應器' : 'Force sensor (bump backup) or Colour sensor'}</td>
              <td className="py-2.5 text-slate-600">{lang === 'zh' ? '第 4、5 課' : 'Lessons 4, 5'}</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-4 font-mono font-bold text-purple-700">{lang === 'zh' ? 'Pi 攝影機' : 'Pi Camera'}</td>
              <td className="py-2.5 pr-4">{lang === 'zh' ? '不插 Build HAT，接 Pi 的 CSI 相機接口' : 'Not a Build HAT port — plugs into the Pi’s own CSI camera connector'}</td>
              <td className="py-2.5 text-slate-600">{lang === 'zh' ? '第 6、7 課' : 'Lessons 6, 7'}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Troubleshooting */}
      <div className="space-y-3">
        <h2 className="font-display font-semibold text-lg text-slate-900 inline-flex items-center gap-2">
          <Wrench className="w-4 h-4 text-slate-700" />
          {lang === 'zh' ? '常見問題排解（來自 howtostart.md）' : 'Quick Troubleshooting (from howtostart.md)'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TROUBLESHOOTING.map((t) => (
            <div key={t.err} className="comic-card-soft rounded-2xl p-4 space-y-2">
              <div className="font-mono text-xs font-semibold text-rose-700">{t.err}</div>
              <p className="text-xs text-slate-600 leading-relaxed">{t.fix[lang]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
