import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addDays, formatShortDate, parseDateKey, todayKey } from '../utils/calc.js'

export default function Setup({ store }) {
  const navigate = useNavigate()
  const [budget, setBudget] = useState('')
  const [days, setDays] = useState('14')
  const [start, setStart] = useState(todayKey())

  const budgetNum = parseFloat(budget)
  const daysNum = parseInt(days, 10)
  const budgetValid = !isNaN(budgetNum) && budgetNum > 0
  const daysValid = !isNaN(daysNum) && daysNum >= 1 && daysNum <= 365
  const startValid = /^\d{4}-\d{2}-\d{2}$/.test(start)
  const valid = budgetValid && daysValid && startValid

  const preview = useMemo(() => {
    if (!valid) return null
    const startDate = parseDateKey(start)
    const end = addDays(startDate, daysNum - 1)
    return {
      range: `${formatShortDate(startDate)} → ${formatShortDate(end)}`,
      perDay: (budgetNum / daysNum).toFixed(2),
    }
  }, [valid, budgetNum, daysNum, start])

  function handleSubmit() {
    if (!valid) return
    store.createCircle({ totalBudget: budgetNum, days: daysNum, startDate: start })
    navigate('/')
  }

  return (
    <div className="page">
      <h1 className="page-title" style={{ marginBottom: 24 }}>Start a circle</h1>

      <div className="field">
        <label htmlFor="budget">Total budget</label>
        <input id="budget" className="input" type="number" inputMode="decimal" min="1" step="0.01"
          placeholder="0.00" value={budget} onChange={(e) => setBudget(e.target.value)} />
      </div>

      <div className="field">
        <label htmlFor="days">Number of days</label>
        <input id="days" className="input" type="number" inputMode="numeric" min="1" max="365"
          placeholder="14" value={days} onChange={(e) => setDays(e.target.value)} />
      </div>

      <div className="field">
        <label htmlFor="start">Start date</label>
        <input id="start" className="input" type="date" value={start}
          onChange={(e) => setStart(e.target.value)} />
      </div>

      {preview ? (
        <p className="preview"><strong>{preview.range}</strong> · ${preview.perDay}/day</p>
      ) : (
        <p className="preview">Enter a budget and length to see your daily amount.</p>
      )}

      <button className="btn" disabled={!valid} onClick={handleSubmit}>Start tracking</button>
    </div>
  )
}
