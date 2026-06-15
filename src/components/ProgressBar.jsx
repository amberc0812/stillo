export default function ProgressBar({ pct, over = false }) {
  const width = over ? 100 : Math.max(0, Math.min(100, pct))
  return (
    <div className="progress">
      <span className={over ? 'over' : ''} style={{ width: `${width}%` }} />
    </div>
  )
}
