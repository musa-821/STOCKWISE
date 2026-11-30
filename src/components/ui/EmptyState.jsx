export default function EmptyState({ title, text, children }) {
  return (
    <div className="bg-surface border border-line rounded-md p-8 text-center">
      <p className="text-sm font-medium">{title}</p>
      {text && <p className="text-sm text-muted mt-1">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}
