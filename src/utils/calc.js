// ── Dates (client timezone) ──

export function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayKey() {
  return toDateKey(new Date())
}

export function isToday(dateStr) {
  return dateStr === todayKey()
}

export function parseDateKey(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const FULL_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function formatShortDate(date) {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`
}

export function formatLongDate(date) {
  return `${FULL_MONTHS[date.getMonth()]} ${date.getDate()}`
}

export function formatTime(timestamp) {
  const d = new Date(timestamp)
  let h = d.getHours()
  const m = String(d.getMinutes()).padStart(2, '0')
  const ampm = h >= 12 ? 'pm' : 'am'
  h = h % 12
  if (h === 0) h = 12
  return `${h}:${m} ${ampm}`
}

export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

// Always 2 decimals, $ prefix, warm minus for negatives.
export function money(amount) {
  const sign = amount < 0 ? '−' : ''
  return `${sign}$${Math.abs(amount).toFixed(2)}`
}

export function circleLabel(startDate, days) {
  const start = parseDateKey(startDate)
  const end = addDays(start, Math.max(0, days - 1))
  const startStr = `${MONTHS[start.getMonth()]} ${start.getDate()}`
  if (start.getMonth() === end.getMonth()) {
    return `${startStr}–${end.getDate()}`
  }
  return `${startStr} – ${MONTHS[end.getMonth()]} ${end.getDate()}`
}

// ── Computed values (implemented exactly as specified) ──

export function dailyBudget(circle) {
  return circle.totalBudget / circle.days
}

export function todayEntries(circle) {
  return circle.entries.filter((e) => isToday(e.date))
}

export function todaySpent(circle) {
  return todayEntries(circle)
    .filter((e) => e.type === 'expense')
    .reduce((sum, e) => sum + e.amount, 0)
}

export function todayIncome(circle) {
  return todayEntries(circle)
    .filter((e) => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0)
}

export function todayRemaining(circle) {
  return dailyBudget(circle) - todaySpent(circle) + todayIncome(circle)
}

export function progressPct(circle) {
  return Math.min((todaySpent(circle) / dailyBudget(circle)) * 100, 100)
}

export function circleBalance(circle) {
  return (
    circle.totalBudget +
    circle.entries.filter((e) => e.type === 'income').reduce((s, e) => s + e.amount, 0) -
    circle.entries.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
  )
}

export function isOverBudget(circle) {
  return todayRemaining(circle) < 0
}

// ── Summary helpers ──

export function totalIncome(circle) {
  return circle.entries.filter((e) => e.type === 'income').reduce((s, e) => s + e.amount, 0)
}

export function totalExpenses(circle) {
  return circle.entries.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
}

export function currentDayNumber(circle) {
  const start = parseDateKey(circle.startDate)
  const now = new Date()
  start.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  const diff = Math.round((now - start) / 86400000) + 1
  return Math.min(Math.max(diff, 1), circle.days)
}

export function circleStatus(circle) {
  if (circleBalance(circle) < 0) return 'over'
  const end = addDays(parseDateKey(circle.startDate), circle.days - 1)
  end.setHours(23, 59, 59, 999)
  if (new Date() > end) return 'completed'
  return 'active'
}
