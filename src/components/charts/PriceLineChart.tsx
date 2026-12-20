import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { ChartSeries, TimeWindow } from '@/services/types';
import { formatCurrency, formatChartDate } from '@/utils/formatters';
import { getTickerColor } from '@/utils/colors';

interface PriceLineChartProps {
  series: ChartSeries[];
  window: TimeWindow;
}

/** Merges separate per-symbol series into Recharts' expected row format. */
function mergeToRows(series: ChartSeries[]): Record<string, number | null>[] {
  if (series.length === 0) return [];

  // Build a unified timestamp index from all series combined
  const allTimestamps = Array.from(
    new Set(series.flatMap((s) => s.data.map((p) => p.timestamp))),
  ).sort((a, b) => a - b);

  return allTimestamps.map((ts) => {
    const row: Record<string, number | null> = { timestamp: ts };
    series.forEach((s) => {
      const point = s.data.find((p) => p.timestamp === ts);
      row[s.symbol] = point?.close ?? null;
    });
    return row;
  });
}

export function PriceLineChart({ series, window }: PriceLineChartProps) {
  const rows = mergeToRows(series);

  if (rows.length === 0) {
    return <p style={{ color: '#57606a', fontSize: 14 }}>No chart data available.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={rows} margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis
          dataKey="timestamp"
          tickFormatter={(ts: number) => formatChartDate(ts, window)}
          tick={{ fontSize: 11, fill: '#57606a' }}
          minTickGap={40}
        />
        <YAxis
          tickFormatter={(v: number) => formatCurrency(v)}
          tick={{ fontSize: 11, fill: '#57606a' }}
          width={72}
        />
        <Tooltip
          formatter={(value: number, name: string) => [formatCurrency(value), name]}
          labelFormatter={(ts: number) => formatChartDate(ts, window)}
          contentStyle={{ fontSize: 12, border: '1px solid #e5e7eb' }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {series.map((s) => (
          <Line
            key={s.symbol}
            type="monotone"
            dataKey={s.symbol}
            stroke={getTickerColor(s.symbol)}
            strokeWidth={2}
            dot={false}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
