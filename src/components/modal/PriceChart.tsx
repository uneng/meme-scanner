import { useMemo, useState } from 'react';
import type { ChartData } from '../../types';

interface PriceChartProps {
  modalChartData: ChartData | null;
  modalChartMode: 'simulated' | 'live';
}

interface HoveredPoint {
  index: number;
  x: number;
  y: number;
  value: number;
  label: string;
}

const CHART_WIDTH = 720;
const CHART_HEIGHT = 320;
const PADDING = { top: 20, right: 20, bottom: 36, left: 64 };
const GRID_LINES = 4;

const formatPrice = (value: number) => {
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
  if (value >= 1) return `$${value.toFixed(2)}`;
  if (value >= 0.01) return `$${value.toFixed(4)}`;
  return `$${value.toFixed(6)}`;
};

export function PriceChart({ modalChartData, modalChartMode }: PriceChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<HoveredPoint | null>(null);

  const chartModel = useMemo(() => {
    const dataset = modalChartData?.datasets?.[0];
    const values = dataset?.data ?? [];
    const labels = modalChartData?.labels ?? [];

    if (!dataset || values.length === 0 || labels.length === 0) return null;

    const innerWidth = CHART_WIDTH - PADDING.left - PADDING.right;
    const innerHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const valueRange = maxValue - minValue || Math.max(maxValue * 0.02, 1);
    const paddedMin = Math.max(0, minValue - valueRange * 0.12);
    const paddedMax = maxValue + valueRange * 0.12;
    const paddedRange = paddedMax - paddedMin || 1;

    const points = values.map((value, index) => {
      const x = PADDING.left + (innerWidth * index) / Math.max(values.length - 1, 1);
      const y = PADDING.top + innerHeight - ((value - paddedMin) / paddedRange) * innerHeight;
      return { x, y, value, label: labels[index] ?? '' };
    });

    const linePath = points
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
      .join(' ');

    const areaPath = [
      `M ${points[0].x} ${CHART_HEIGHT - PADDING.bottom}`,
      ...points.map((point) => `L ${point.x} ${point.y}`),
      `L ${points[points.length - 1].x} ${CHART_HEIGHT - PADDING.bottom}`,
      'Z',
    ].join(' ');

    const yTicks = Array.from({ length: GRID_LINES + 1 }, (_, index) => {
      const ratio = index / GRID_LINES;
      const value = paddedMax - paddedRange * ratio;
      const y = PADDING.top + innerHeight * ratio;
      return { y, value };
    });

    const xTickIndexes = Array.from(
      new Set([
        0,
        Math.max(0, Math.floor((points.length - 1) / 2)),
        Math.max(0, points.length - 1),
      ])
    );

    const xTicks = xTickIndexes.map((index) => ({
      x: points[index]?.x ?? PADDING.left,
      label: labels[index] ?? '',
    }));

    return {
      areaPath,
      lineColor: dataset.borderColor || '#fcd34d',
      linePath,
      points,
      xTicks,
      yTicks,
    };
  }, [modalChartData]);

  return (
    <div className="mb-8">
      <div className="w-full bg-zinc-950/50 border border-zinc-800/50 rounded-2xl p-4 mb-3">
        <div className="relative h-64 sm:h-72">
          {chartModel ? (
            <>
              <svg
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                className="w-full h-full overflow-visible"
                role="img"
                aria-label="Price chart"
              >
                <defs>
                  <linearGradient id="price-chart-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={chartModel.lineColor} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={chartModel.lineColor} stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {chartModel.yTicks.map((tick, index) => (
                  <g key={`y-${index}`}>
                    <line
                      x1={PADDING.left}
                      x2={CHART_WIDTH - PADDING.right}
                      y1={tick.y}
                      y2={tick.y}
                      stroke="#27272a"
                      strokeWidth="1"
                    />
                    <text
                      x={PADDING.left - 10}
                      y={tick.y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#a3a3a3"
                    >
                      {formatPrice(tick.value)}
                    </text>
                  </g>
                ))}

                {chartModel.xTicks.map((tick, index) => (
                  <text
                    key={`x-${index}`}
                    x={tick.x}
                    y={CHART_HEIGHT - 10}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#a3a3a3"
                  >
                    {tick.label}
                  </text>
                ))}

                <path d={chartModel.areaPath} fill="url(#price-chart-fill)" />
                <path
                  d={chartModel.linePath}
                  fill="none"
                  stroke={chartModel.lineColor}
                  strokeWidth="3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />

                {chartModel.points.map((point, index) => (
                  <g key={`point-${index}`}>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={hoveredPoint?.index === index ? 5 : 3}
                      fill={chartModel.lineColor}
                      stroke="#18181b"
                      strokeWidth="2"
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredPoint({ index, ...point })}
                      onMouseLeave={() => setHoveredPoint((current) => (current?.index === index ? null : current))}
                    />
                  </g>
                ))}
              </svg>

              {hoveredPoint && (
                <div
                  className="absolute pointer-events-none rounded-xl border border-zinc-700 bg-zinc-950/95 px-3 py-2 text-[11px] shadow-xl"
                  style={{
                    left: `calc(${((hoveredPoint.x / CHART_WIDTH) * 100).toFixed(2)}% - 44px)`,
                    top: `calc(${((hoveredPoint.y / CHART_HEIGHT) * 100).toFixed(2)}% - 52px)`,
                  }}
                >
                  <div className="text-zinc-400">{hoveredPoint.label}</div>
                  <div className="font-mono font-bold text-amber-300">{formatPrice(hoveredPoint.value)}</div>
                </div>
              )}
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-600 text-sm italic">
              Memuat data grafik...
            </div>
          )}
        </div>
      </div>

      <p className="text-[10px] text-zinc-600 text-center uppercase tracking-wider font-medium">
        {modalChartMode === 'live' ? (
          <>
            Grafik <span className="text-emerald-500 font-bold">LIVE</span> | diperbarui setiap 15 detik.
          </>
        ) : (
          <>
            Grafik <span className="text-amber-500 font-bold">SIMULATIF</span> | bukan data historis nyata.
          </>
        )}
      </p>
    </div>
  );
}
