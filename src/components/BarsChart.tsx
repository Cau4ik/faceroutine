import { Bar, BarChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function BarsChart({
  data,
  color = 'var(--color-accent)',
  goal,
  unit = '',
  height = 170,
}: {
  data: { label: string; value: number }[]
  color?: string
  goal?: number
  unit?: string
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--color-sub)', fontSize: 11 }} interval="preserveStartEnd" minTickGap={8} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--color-sub)', fontSize: 11 }} width={44} />
        <Tooltip
          cursor={{ fill: 'var(--color-line)', opacity: 0.5 }}
          contentStyle={{ background: 'var(--color-card)', border: 'none', borderRadius: 12, color: 'var(--color-ink)' }}
          formatter={(v) => [`${v}${unit}`, '']}
          separator=""
        />
        {goal ? <ReferenceLine y={goal} stroke="var(--color-ok)" strokeDasharray="4 4" ifOverflow="extendDomain" /> : null}
        <Bar dataKey="value" fill={color} radius={[6, 6, 6, 6]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  )
}
