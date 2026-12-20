import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { QuoteResult } from '@/services/types';
import { formatPercent } from '@/utils/formatters';
import { getTickerColor } from '@/utils/colors';

interface ChangeBarChartProps {
  quotes: QuoteResult[];
}

export function ChangeBarChart({ quotes }: ChangeBarChartProps) {
  const data = quotes.map((q) => ({
    symbol: q.symbol,
    change: parseFloat(q.regularMarketChangePercent.toFixed(2)),
  }));

  if (data.length === 0) {
    return <p style={{ color: '#57606a', fontSize: 14 }}>No change data available.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
        <XAxis
          dataKey="symbol"
          tick={{ fontSize: 12, fontWeight: 600, fill: '#1f2328' }}
        />
        <YAxis
          tickFormatter={(v: number) => `${v}%`}
          tick={{ fontSize: 11, fill: '#57606a' }}
          width={48}
        />
        <Tooltip
          formatter={(value: number) => [formatPercent(value), '% Change']}
          contentStyle={{ fontSize: 12, border: '1px solid #e5e7eb' }}
        />
        <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="4 2" />
        <Bar dataKey="change" radius={[4, 4, 0, 0]}>
          {data.map((entry) => (
            <Cell
              key={entry.symbol}
              fill={getTickerColor(entry.symbol)}
              opacity={entry.change >= 0 ? 1 : 0.65}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
