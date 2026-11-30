import { useState } from 'react'
import BarTrend from '../charts/BarTrend'
import Chips from '../ui/Chips'
import { formatFull } from '../../utils/dateHelpers'
import { money } from '../../utils/format'

const views = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
]

function DayCard({ title, day }) {
  return (
    <div className="bg-surface border border-line rounded-md p-4">
      <p className="text-xs text-muted">{title}</p>
      <p className="text-sm font-medium mt-1">{formatFull(day.key)}</p>
      <p className="text-xs text-muted mt-1">
        {money(day.revenue)} revenue, {money(day.profit)} profit
      </p>
    </div>
  )
}

export default function DayTrends({ report }) {
  const [view, setView] = useState('daily')
  const { days, weeks, bestDay, worstDay, bestWeekday, worstWeekday } = report
  const data = view === 'daily' ? days : weeks

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <DayCard title="Highest day" day={bestDay} />
        <DayCard title="Lowest day" day={worstDay} />
      </div>

      <section className="bg-surface border border-line rounded-md p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="text-sm font-medium">Revenue trend</h3>
          <Chips label="Trend period" options={views} value={view} onChange={setView} />
        </div>

        {data.length === 0 ? (
          <p className="text-sm text-muted py-12 text-center">Weekly totals need at least 7 days of records.</p>
        ) : (
          <>
            <BarTrend data={data} markLowest={view === 'daily'} />
            <p className="text-xs text-muted mt-2">
              {view === 'daily' ? 'Blue is the highest day, red the lowest.' : 'Full 7-day weeks, ending on the latest record.'}
            </p>
          </>
        )}
      </section>

      <p className="text-sm">
        Strongest weekday: <span className="font-medium">{bestWeekday.name}</span> (average {money(bestWeekday.average)}). Weakest:{' '}
        <span className="font-medium">{worstWeekday.name}</span> (average {money(worstWeekday.average)}).
      </p>
    </div>
  )
}
