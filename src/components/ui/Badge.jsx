const tones = {
  ok: 'bg-good-soft text-good',
  low: 'bg-warn-soft text-warn',
  out: 'bg-bad-soft text-bad',
  neutral: 'bg-page text-muted',
}

const statusText = { ok: 'In stock', low: 'Low', out: 'Out of stock' }

export default function Badge({ tone = 'neutral', children }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs whitespace-nowrap ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function StatusBadge({ status }) {
  return <Badge tone={status}>{statusText[status]}</Badge>
}
