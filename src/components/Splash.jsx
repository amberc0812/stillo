export default function Splash() {
  return (
    <div className="splash">
      <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
        {/* slightly irregular, hand-drawn circle; pathLength normalizes the draw */}
        <path
          className="splash-circle"
          pathLength="1"
          d="M60 11 C86 9 109 34 110 60 C111 88 86 111 60 109 C33 111 9 86 11 60 C10 33 34 11 60 11 Z"
        />
      </svg>
      <div className="splash-word">STILLO</div>
    </div>
  )
}
