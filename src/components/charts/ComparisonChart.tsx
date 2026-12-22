import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import type { ChartSeries, TimeWindow } from '@/services/types';
import { formatChartDate } from '@/utils/formatters';
import { getTickerColor } from '@/utils/colors';

interface ComparisonChartProps {
  /** Selected company first, then IBM. Each is normalised to % change from its own first close. */
  series: ChartSeries[];
  window: TimeWindow;
}

/** Values are already whole-number percents, so avoid the ambiguous `formatPercent`. */
function formatChange(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

/**
 * Merges per-symbol series into Recharts rows, converting each close to a
 * percentage change from that series' first close so companies trading at
 * very different price levels can share one axis.
 */
export function mergeChangeRows(series: ChartSeries[]): Record<string, number | null>[] {
  const usable = series.filter((s) => s.data.length > 0 && s.data[0].close !== 0);
  if (usable.length === 0) return [];

  const lookups = usable.map((s) => {
    const first = s.data[0].close;
    const byTs = new Map<number, number>();
    s.data.forEach((p) => byTs.set(p.timestamp, ((p.close - first) / first) * 100));
    return { symbol: s.symbol, byTs };
  });

  const allTimestamps = Array.from(
    new Set(usable.flatMap((s) => s.data.map((p) => p.timestamp))),
  ).sort((a, b) => a - b);

  return allTimestamps.map((ts) => {
    const row: Record<string, number | null> = { timestamp: ts };
    lookups.forEach(({ symbol, byTs }) => {
      row[symbol] = byTs.get(ts) ?? null;
    });
    return row;
  });
}

export function ComparisonChart({ series, window }: ComparisonChartProps) {
  const rows = mergeChangeRows(series);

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
          tickFormatter={(v: number) => formatChange(v)}
          tick={{ fontSize: 11, fill: '#57606a' }}
          width={72}
        />
        <ReferenceLine y={0} stroke="#9ca3af" />
        <Tooltip
          formatter={(value: number, name: string) => [formatChange(value), name]}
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
