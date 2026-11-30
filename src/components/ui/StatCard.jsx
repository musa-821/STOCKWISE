const tones = {
  default: 'text-ink',
  good: 'text-good',
  warn: 'text-warn',
  bad: 'text-bad',
}

export default function StatCard({ label, value, note, tone = 'default' }) {
  return (
    <div className="bg-surface border border-line rounded-md p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className={`text-xl font-medium mt-1 ${tones[tone]}`}>{value}</p>
      {note && <p className="text-xs text-muted mt-1">{note}</p>}
    </div>
  )
}
