import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { addDays, formatShortDate, parseDateKey } from '../utils/calc.js'

export default function Adjust({ store }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const editId = params.get('id')
  // Edit the circle named in ?id=, otherwise the active one
  const circle = (editId && store.circles.find((c) => c.id === editId)) || store.activeCircle

  const [budget, setBudget] = useState(circle ? String(circle.totalBudget) : '')
  const [days, setDays] = useState(circle ? String(circle.days) : '14')
  const [start, setStart] = useState(circle ? circle.startDate : '')

  if (!circle) return <Navigate to="/setup" replace />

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

  function handleSave() {
    if (!valid) return
    store.editCircle(circle.id, { totalBudget: budgetNum, days: daysNum, startDate: start })
    navigate('/')
  }

  return (
    <div className="page">
      <h1 className="page-title" style={{ marginBottom: 24 }}>Adjust circle</h1>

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
        <div style={{ position: 'relative' }}>
          <input
            id="start"
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            style={{
              width: '100%',
              padding: '14px 48px 14px 16px',
              fontSize: '15px',
              fontFamily: 'DM Sans, sans-serif',
              color: '#18231D',
              background: 'rgba(237,232,222,0.55)',
              border: '0.5px solid rgba(255,255,255,0.65)',
              borderRadius: '12px',
              outline: 'none',
              appearance: 'none',
              WebkitAppearance: 'none',
              boxSizing: 'border-box',
            }}
          />
          <svg
            style={{
              position: 'absolute',
              right: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
              color: '#B8AB9C',
            }}
            width="18" height="18" viewBox="0 0 20 20" fill="none"
          >
            <rect x="3" y="4" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.4"/>
            <path d="M3 8h14" stroke="currentColor" strokeWidth="1.4"/>
            <path d="M7 2v3M13 2v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
        </div>
      </div>

      {preview && (
        <p className="preview"><strong>{preview.range}</strong> · ${preview.perDay}/day</p>
      )}

      <button className="btn" disabled={!valid} onClick={handleSave}>Save changes</button>
      <button className="text-btn center" onClick={() => navigate('/')}>Cancel</button>
    </div>
  )
}
