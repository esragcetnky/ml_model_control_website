import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

function fmt(n) {
  return (n * 100).toFixed(1) + '%'
}

function MetricCard({ label, value, primary }) {
  return (
    <div className={`metric-card ${primary ? 'metric-primary' : ''}`}>
      <div className="metric-label">{label}</div>
      <div className={`metric-value ${primary ? 'metric-primary-val' : ''}`}>{fmt(value)}</div>
    </div>
  )
}

function ConfusionMatrix({ matrix, classes }) {
  const maxVal = Math.max(...matrix.flat())

  function cellColor(val) {
    const intensity = maxVal > 0 ? val / maxVal : 0
    const r = Math.round(79 + (255 - 79) * (1 - intensity))
    const g = Math.round(70 + (255 - 70) * (1 - intensity))
    const b = Math.round(229 + (255 - 229) * (1 - intensity))
    return `rgb(${r},${g},${b})`
  }

  function textColor(val) {
    const intensity = maxVal > 0 ? val / maxVal : 0
    return intensity > 0.5 ? 'white' : 'var(--color-text)'
  }

  return (
    <div className="confusion-matrix-wrap">
      <div className="cm-axis-x-wrap">Predicted Label</div>
      <table className="confusion-matrix-table">
        <thead>
          <tr>
            <th></th>
            <th className="axis-label" style={{ paddingRight: '0.5rem', textAlign: 'right' }}>
              Actual ↓
            </th>
            {classes.map((c) => <th key={c}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i}>
              {i === 0 && (
                <td
                  rowSpan={matrix.length}
                  className="cm-axis-y"
                  style={{ background: 'none', fontWeight: 600 }}
                >
                  Actual Label
                </td>
              )}
              <td className="row-label">{classes[i]}</td>
              {row.map((val, j) => (
                <td
                  key={j}
                  style={{
                    background: cellColor(val),
                    color: textColor(val),
                  }}
                  title={`Actual: ${classes[i]}, Predicted: ${classes[j]}, Count: ${val}`}
                >
                  {val}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function ClassificationResults({ results }) {
  const {
    accuracy, precision_macro, recall_macro, f1_macro,
    precision_weighted, recall_weighted, f1_weighted,
    confusion_matrix: cm, classes, roc_auc,
  } = results

  const barData = [
    { name: 'Accuracy', value: +(accuracy * 100).toFixed(1) },
    { name: 'Precision', value: +(precision_weighted * 100).toFixed(1) },
    { name: 'Recall', value: +(recall_weighted * 100).toFixed(1) },
    { name: 'F1 Score', value: +(f1_weighted * 100).toFixed(1) },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="metrics-grid">
        <MetricCard label="Accuracy" value={accuracy} primary />
        <MetricCard label="F1 (Weighted)" value={f1_weighted} />
        <MetricCard label="Precision (Weighted)" value={precision_weighted} />
        <MetricCard label="Recall (Weighted)" value={recall_weighted} />
        <MetricCard label="F1 (Macro)" value={f1_macro} />
        <MetricCard label="Precision (Macro)" value={precision_macro} />
        <MetricCard label="Recall (Macro)" value={recall_macro} />
      </div>

      {roc_auc !== undefined && (
        <div className="roc-auc-card">
          <span className="roc-icon">🎯</span>
          <div>
            <div className="roc-label">ROC-AUC (Binary)</div>
            <div className="roc-value">{(roc_auc * 100).toFixed(2)}%</div>
          </div>
        </div>
      )}

      <div className="chart-card">
        <div className="chart-title">Metric Overview</div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={barData} barSize={40}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 13, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tickFormatter={(v) => v + '%'} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v) => v.toFixed(1) + '%'} />
            <Bar dataKey="value" fill="#4f46e5" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {cm && classes && (
        <div className="chart-card">
          <div className="chart-title">Confusion Matrix</div>
          <ConfusionMatrix matrix={cm} classes={classes} />
        </div>
      )}
    </div>
  )
}
