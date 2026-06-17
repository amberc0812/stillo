import { Link, Navigate } from 'react-router-dom'
import AddButton from '../components/AddButton.jsx'
import DayDashboard from '../components/DayDashboard.jsx'
import {
  greeting,
  formatLongDate,
  circleLabel,
  currentDayNumber,
  totalExpenses,
  circleBalance,
} from '../utils/calc.js'

export default function Home({ store }) {
  const { activeCircle, addEntry, deleteEntry } = store

  if (!activeCircle) return <Navigate to="/setup" replace />

  const circle = activeCircle
  const remaining = circle.totalBudget - totalExpenses(circle)
  const balance = circleBalance(circle)
  const day = currentDayNumber(circle)
  const timePct = Math.min((day / circle.days) * 100, 100)

  const k = { fontSize: '13px', color: '#9A9080', fontFamily: 'DM Sans' }
  const serif = { fontSize: '22px', fontFamily: 'DM Serif Display', color: '#18231D', marginTop: '2px' }

  return (
    <div className="page">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, fontSize: '13px', color: '#B8AB9C' }}>
            {formatLongDate(new Date())}
          </div>
          <div style={{ fontFamily: "'DM Serif Display', serif", fontWeight: 400, fontSize: '22px', color: '#18231D', marginTop: '2px' }}>
            {greeting()}
          </div>
        </div>
        <div style={{ marginTop: '6px' }}><AddButton /></div>
      </header>

      {/* Circle-info card */}
      <section style={{
        background: 'rgba(237,232,222,0.55)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '0.5px solid rgba(255,255,255,0.65)',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '24px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '16px', color: '#18231D', fontFamily: 'DM Sans', fontWeight: 500 }}>
            {circleLabel(circle.startDate, circle.days)}
          </span>
          <Link to="/adjust" style={{
            background: '#3C5A3A', color: '#F8F4ED', textDecoration: 'none',
            fontFamily: 'DM Sans', fontSize: '13px', fontWeight: 500,
            padding: '6px 14px', borderRadius: '999px',
          }}>
            Adjust
          </Link>
        </div>

        <div style={{ ...k, margin: '10px 0 10px' }}>
          left of ${remaining.toFixed(2)} this circle · Day {day} of {circle.days}
        </div>

        <div style={{ height: '6px', borderRadius: '999px', background: 'rgba(184,171,156,0.3)', overflow: 'hidden', marginBottom: '18px' }}>
          <div style={{ height: '100%', width: `${timePct}%`, background: '#3C5A3A', borderRadius: '999px' }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <div style={k}>Budget</div>
            <div style={serif}>${circle.totalBudget.toFixed(2)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={k}>Balance</div>
            <div style={{ ...serif, color: '#3C5A3A' }}>${balance.toFixed(2)}</div>
          </div>
        </div>
      </section>

      {/* Swipeable day dashboard */}
      <DayDashboard
        circle={circle}
        onAddEntry={(dateStr, type, amount) => addEntry(circle.id, { type, amount, date: dateStr })}
        onDeleteEntry={(id) => deleteEntry(circle.id, id)}
      />
    </div>
  )
}
