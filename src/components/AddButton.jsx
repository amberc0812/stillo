import { useNavigate } from 'react-router-dom'

export default function AddButton() {
  const navigate = useNavigate()
  return (
    <div
      onClick={() => navigate('/setup')}
      style={{
        width: '28px', height: '28px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: '1.4px solid #3C5A3A', cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M7 1v12M1 7h12" stroke="#3C5A3A" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    </div>
  )
}
