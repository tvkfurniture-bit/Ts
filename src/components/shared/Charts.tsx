import React from 'react';

export interface ChartDatum {
  label: string;
  value: number;
  displayValue?: string;
  colorClass?: string;
  hexColor?: string;
}

/**
 * Responsive horizontal bar chart with tabular numbers.
 */
export const HorizontalBarChart: React.FC<{
  data: ChartDatum[];
  emptyText?: string;
}> = ({ data, emptyText = 'No metrics available yet.' }) => {
  const max = Math.max(1, ...data.map((d) => Number(d.value || 0)));
  if (data.length === 0) {
    return <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">{emptyText}</p>;
  }

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const pct = Math.min(100, Math.max(0, (Number(item.value || 0) / max) * 100));
        return (
          <div key={item.label}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">{item.label}</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {item.displayValue !== undefined ? item.displayValue : item.value}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  item.colorClass || 'bg-blue-600'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Bid Pipeline funnel visualization.
 */
export const PipelineFunnelChart: React.FC<{
  stages: Array<{ label: string; count: number; tone: string }>;
}> = ({ stages }) => {
  const max = Math.max(1, ...stages.map((s) => s.count));
  return (
    <div className="space-y-2.5">
      {stages.map((s) => {
        const pct = Math.max(s.count > 0 ? 12 : 4, Math.round((s.count / max) * 100));
        return (
          <div key={s.label} className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-xs font-medium text-slate-600 dark:text-slate-400">
              {s.label}
            </span>
            <div className="flex-1">
              <div
                className={`flex h-7 items-center rounded-lg px-2.5 text-xs font-bold text-white transition-all ${s.tone}`}
                style={{ width: `${pct}%` }}
              >
                <span className="tabular-nums">{s.count}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Clean SVG Donut breakdown with accessible legend.
 */
export const DonutBreakdownChart: React.FC<{
  segments: ChartDatum[];
  centerLabel: string;
  centerValue: string | number;
}> = ({ segments, centerLabel, centerValue }) => {
  const total = segments.reduce((acc, s) => acc + Math.max(0, Number(s.value || 0)), 0);
  const size = 148;
  const stroke = 18;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  let cumulative = 0;
  const palette = ['#2563EB', '#059669', '#D97706', '#6366F1', '#DC2626', '#64748B'];

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-slate-100 dark:text-slate-800"
          />
          {total > 0 &&
            segments.map((seg, idx) => {
              const val = Math.max(0, Number(seg.value || 0));
              if (val === 0) return null;
              const segLen = (val / total) * circ;
              const dashOffset = -cumulative;
              cumulative += segLen;
              return (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={seg.hexColor || palette[idx % palette.length]}
                  strokeWidth={stroke}
                  strokeDasharray={`${segLen} ${circ - segLen}`}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {centerLabel}
          </span>
          <span className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
            {centerValue}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2">
        {segments.map((seg, idx) => (
          <div key={seg.label} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: seg.hexColor || palette[idx % palette.length] }}
              />
              <span className="text-slate-700 dark:text-slate-300">{seg.label}</span>
            </div>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
              {seg.displayValue !== undefined ? seg.displayValue : seg.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
