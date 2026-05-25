const TASKS = [
  {
    id: 'classification',
    icon: '🎯',
    name: 'Classification',
    desc: 'Predict discrete class labels. Returns accuracy, F1, confusion matrix, ROC-AUC.',
  },
  {
    id: 'regression',
    icon: '📈',
    name: 'Regression',
    desc: 'Predict continuous values. Returns MAE, MSE, RMSE, R² and scatter plot.',
  },
  {
    id: 'clustering',
    icon: '🔵',
    name: 'Clustering',
    desc: 'Assign data points to clusters. Returns silhouette score and cluster sizes.',
  },
]

export default function TaskSelector({ value, onChange }) {
  return (
    <div className="task-grid">
      {TASKS.map((task) => (
        <div
          key={task.id}
          className={`task-card ${value === task.id ? 'selected' : ''}`}
          onClick={() => onChange(task.id)}
          role="radio"
          aria-checked={value === task.id}
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onChange(task.id)}
        >
          <span className="task-icon">{task.icon}</span>
          <span className="task-name">{task.name}</span>
          <span className="task-desc">{task.desc}</span>
        </div>
      ))}
    </div>
  )
}
