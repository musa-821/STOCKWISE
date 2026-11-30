export const money = (n, decimals = 0) =>
  'KSh ' +
  Number(n).toLocaleString('en-KE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

export const percent = (part, whole) => (whole === 0 ? 0 : Math.round((part / whole) * 100))
