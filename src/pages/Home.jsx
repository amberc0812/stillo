import { useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import ProgressBar from '../components/ProgressBar.jsx'
import {
  dailyBudget,
  todaySpent,
  todayRemaining,
  progressPct,
  isOverBudget,
  currentDayNumber,
  greeting,
  formatLongDate,
  formatTime,
  isToday,
  money,
} from '../utils/calc.js'

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" />
    </svg>
  )
}

export default function Home({ store }) {
  const { activeCircle, addEntry, deleteEntry } = store
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const inputRef = useRef(null)

  if (!activeCircle) return <Navigate to="/setup" replace />

  const circle = activeCircle
  const perDay = dailyBudget(circle)
  const spent = todaySpent(circle)
  const remaining = todayRemaining(circle)
  const over = isOverBudget(circle)
  const pct = progressPct(circle)

  const entries = circle.entries
    .filter((e) => isToday(e.date))
    .sort((a, b) => b.timestamp - a.timestamp)

  const amountNum = parseFloat(amount)
  const canAdd = !isNaN(amountNum) && amountNum > 0

  function handleAdd() {
    if (!canAdd) return
    addEntry(circle.id, { type, amount: amountNum })
    setAmount('')
    inputRef.current?.focus()
  }

  return (
    <div className="page">
      <header className="home-head">
        <div>
          <div className="date">{formatLongDate(new Date())}</div>
          <div className="greeting">{greeting()}</div>
        </div>
        <Link to="/adjust" className="text-btn">Adjust</Link>
      </header>

      {/* Budget card */}
      <section className="card">
        <div className="label" style={{ marginBottom: 8 }}>Today</div>
        <div className={`hero${over ? ' over' : ''}`}>{money(remaining)}</div>
        <div className="subtext">left of {money(perDay)} today · Day {currentDayNumber(circle)} of {circle.days}</div>
        <ProgressBar pct={pct} over={over} />
        <div className="subtext" style={over ? { color: 'var(--danger)' } : undefined}>
          {over
            ? `Over budget by ${money(Math.abs(remaining))}`
            : `${money(spent)} spent — ${Math.round(pct)}% used`}
        </div>
      </section>

      {/* Add entry card */}
      <section className="card">
        <div className="label">Add entry</div>
        <div className="toggle">
          <button className={type === 'expense' ? 'active' : ''} onClick={() => setType('expense')}>Expense</button>
          <button className={type === 'income' ? 'active' : ''} onClick={() => setType('income')}>Income</button>
        </div>
        <div className="amount-row">
          <div className="amount-field">
            <span className="prefix">$</span>
            <input
              ref={inputRef}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
            />
          </div>
          <button className="btn btn-add" disabled={!canAdd} onClick={handleAdd}>Add</button>
        </div>
      </section>

      {/* Today's log card */}
      <section className="card">
        <div className="label">Today's log</div>
        {entries.length === 0 ? (
          <div className="empty">Nothing logged yet</div>
        ) : (
          <div className="log-list">
            {entries.map((e) => (
              <div className="log-row" key={e.id}>
                <span className="time">{formatTime(e.timestamp)}</span>
                <span className="log-right">
                  <span className={`amt${e.type === 'income' ? ' income' : ''}`}>
                    {e.type === 'income' ? `+${money(e.amount)}` : money(e.amount)}
                  </span>
                  <button className="icon-btn" aria-label="Delete entry" onClick={() => deleteEntry(circle.id, e.id)}>
                    <TrashIcon />
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
