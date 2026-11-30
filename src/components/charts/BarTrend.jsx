import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { chart } from '../../utils/colors'
import { money } from '../../utils/format'

export default function BarTrend({ data, markLowest = false }) {
  if (data.length === 0) return null

  const values = data.map((d) => d.revenue)
  const high = Math.max(...values)
  const low = Math.min(...values)

  function colorFor(value) {
    if (value === high && high > 0) return chart.brand
    if (markLowest && value === low && low !== high) return chart.bad
    return chart.bar
  }

  const tick = { fontSize: 12, fill: chart.text }

  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid vertical={false} stroke={chart.grid} />
          <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} minTickGap={16} />
          <YAxis
            tick={tick}
            tickLine={false}
            axisLine={false}
            width={36}
            tickFormatter={(v) => `${Math.round(v / 1000)}k`}
          />
          <Tooltip cursor={{ fill: chart.hover }} formatter={(v) => money(v)} />
          <Bar
            dataKey="revenue"
            name="Revenue"
            shape={(props) => (
              <rect
                x={props.x}
                y={props.y}
                width={props.width}
                height={props.height}
                rx={3}
                style={{ fill: colorFor(props.payload?.revenue ?? props.revenue) }}
              />
            )}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
