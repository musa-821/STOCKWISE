const styles = {
  primary: 'bg-brand text-white hover:bg-brand-dark disabled:opacity-50',
  secondary: 'bg-surface text-ink border border-line hover:bg-page disabled:opacity-50',
  danger: 'bg-surface text-bad border border-line hover:bg-bad-soft disabled:opacity-50',
}

export default function Button({ variant = 'primary', type = 'button', className = '', ...props }) {
  return (
    <button
      type={type}
      className={`h-10 px-4 rounded-md text-sm font-medium disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    />
  )
}
