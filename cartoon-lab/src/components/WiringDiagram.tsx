import React from 'react';
import { Lang, PortId, PortSpec } from '../data/lessons';

interface WiringDiagramProps {
  activePorts: PortSpec[];
  lang: Lang;
  highlightPort?: PortId | null;
  onSelectPort?: (port: PortId) => void;
}

const ALL_PORTS: PortId[] = ['A', 'B', 'C', 'D'];

export const WiringDiagram: React.FC<WiringDiagramProps> = ({
  activePorts,
  lang,
  highlightPort,
  onSelectPort,
}) => {
  const portMap = new Map(activePorts.map((p) => [p.port, p]));

  return (
    <div className="bg-slate-50 border-2 border-slate-800 rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h4 className="font-display font-semibold text-slate-800 text-base">
          {lang === 'zh' ? 'Build HAT 接口接線圖' : 'Build HAT Port Wiring'}
        </h4>
        <span className="text-xs text-slate-500">
          {lang === 'zh' ? '綠色線為本課使用接口' : 'Active ports glow for this lesson'}
        </span>
      </div>

      <svg
        viewBox="0 0 600 220"
        className="w-full h-auto"
        role="img"
        aria-label="Raspberry Pi Build HAT Port A B C D wiring diagram"
      >
        {/* Raspberry Pi PCB underneath */}
        <rect x="44" y="26" width="212" height="168" rx="14" fill="#15803D" stroke="#1E293B" strokeWidth="3.5" />
        <text x="64" y="54" fill="#DCFCE7" fontSize="13" fontWeight="700" fontFamily="DM Sans, sans-serif">
          Raspberry Pi
        </text>
        {/* GPIO header bar */}
        <rect x="64" y="64" width="172" height="16" rx="4" fill="#1E293B" />
        <text x="64" y="102" fill="#BBF7D0" fontSize="11" fontFamily="IBM Plex Mono, monospace">
          + Build HAT
        </text>
        {/* 8V Power Barrel Jack */}
        <rect x="26" y="128" width="26" height="34" rx="5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
        <text x="64" y="150" fill="#FEF08A" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          8V / 9V DC In
        </text>
        <circle cx="236" cy="170" r="5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" />
        <text x="192" y="174" fill="#FECACA" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          PWR LED
        </text>

        {/* Port sockets A, B, C, D along right side of HAT */}
        {ALL_PORTS.map((portId, idx) => {
          const y = 34 + idx * 42;
          const spec = portMap.get(portId);
          const isActive = Boolean(spec);
          const isFocused = highlightPort === portId;
          const cableColor = spec ? spec.color : '#CBD5E1';

          return (
            <g
              key={portId}
              className={onSelectPort ? 'cursor-pointer' : ''}
              onClick={() => onSelectPort?.(portId)}
            >
              {/* Socket */}
              <rect
                x="236"
                y={y}
                width="36"
                height="28"
                rx="5"
                fill={isActive ? cableColor : '#F1F5F9'}
                stroke="#1E293B"
                strokeWidth={isFocused ? 3.5 : 2.5}
              />
              <text
                x="254"
                y={y + 18}
                textAnchor="middle"
                fill={isActive ? '#FFFFFF' : '#64748B'}
                fontSize="13"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                {portId}
              </text>

              {/* Flat LPF2 cable + connected part card */}
              {isActive && spec ? (
                <>
                  <path
                    d={`M 272 ${y + 14} C 310 ${y + 14}, 320 ${y + 14}, 356 ${y + 14}`}
                    stroke={cableColor}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="10 6"
                    className="animate-dash-flow"
                  />
                  <rect
                    x="358"
                    y={y - 3}
                    width="224"
                    height="34"
                    rx="10"
                    fill="#FFFFFF"
                    stroke="#1E293B"
                    strokeWidth={isFocused ? 3 : 2}
                  />
                  <circle cx="378" cy={y + 14} r="7" fill={cableColor} stroke="#1E293B" strokeWidth="1.5" />
                  <text
                    x="394"
                    y={y + 12}
                    fill="#0F172A"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="DM Sans, sans-serif"
                  >
                    {spec.part[lang]}
                  </text>
                  <text
                    x="394"
                    y={y + 25}
                    fill="#64748B"
                    fontSize="10"
                    fontFamily="DM Sans, sans-serif"
                  >
                    {spec.role[lang]}
                  </text>
                </>
              ) : (
                <>
                  <line x1="276" y1={y + 14} x2="344" y2={y + 14} stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 4" />
                  <text x="358" y={y + 18} fill="#94A3B8" fontSize="11" fontFamily="DM Sans, sans-serif">
                    {lang === 'zh' ? '本課未使用' : 'Empty in this lesson'}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
