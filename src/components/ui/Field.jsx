export const inputClass =
  'w-full h-10 px-3 rounded-md border border-line bg-surface text-sm text-ink placeholder:text-muted disabled:bg-page disabled:text-muted'

// The input sits inside the label, so screen readers and taps on the text both reach it.
export default function Field({ label, hint, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs text-muted mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted mt-1">{hint}</span>}
    </label>
  )
}
