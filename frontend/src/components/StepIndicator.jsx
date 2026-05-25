export default function StepIndicator({ steps, currentStep }) {
  return (
    <div className="step-indicator">
      {steps.map((label, i) => {
        const done = i < currentStep
        const active = i === currentStep
        return (
          <div key={i} className="step-item">
            <div className={`step-circle ${done ? 'done' : active ? 'active' : ''}`}>
              {done ? '✓' : i + 1}
            </div>
            <span className={`step-label ${done ? 'done' : active ? 'active' : ''}`}>
              {label}
            </span>
            {i < steps.length - 1 && (
              <div className={`step-line ${done ? 'done' : ''}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
