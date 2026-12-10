export function toPaise(price) {
  return Math.round(Number(price) * 100)
}

export function rupees(paise) {
  return `₹${(paise / 100).toFixed(2)}`
}
