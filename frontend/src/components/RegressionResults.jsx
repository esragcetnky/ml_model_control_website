import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts'

function MetricCard({ label, value, sub, primary }) {
  return (
    <div className={`metric-card ${primary ? 'metric-primary' : ''}`}>
      <div className="metric-label">{label}</div>
      <div className={`metric-value ${primary ? 'metric-primary-val' : ''}`}>
        {typeof value === 'number' ? value.toFixed(4) : value}
      </div>
      {sub && <div className="metric-sub">{sub}</div>}
    </div>
  )
}

export default function RegressionResults({ results }) {
  const { mae, mse, rmse, r2, actual, predicted } = results

  const scatterData = (actual || []).map((a, i) => ({
    actual: +a.toFixed(4),
    predicted: +(predicted[i] || 0).toFixed(4),
  }))

  const allVals = [...(actual || []), ...(predicted || [])]
  const minVal = Math.min(...allVals)
  const maxVal = Math.max(...allVals)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="metrics-grid">
        <MetricCard label="R² Score" value={r2} primary sub="Closer to 1 is better" />
        <MetricCard label="MAE" value={mae} sub="Mean Absolute Error" />
        <MetricCard label="MSE" value={mse} sub="Mean Squared Error" />
        <MetricCard label="RMSE" value={rmse} sub="Root Mean Squared Error" />
      </div>

      {scatterData.length > 0 && (
        <div className="chart-card">
          <div className="chart-title">Actual vs Predicted</div>
          <p className="chart-subtitle">
            Each point is one sample. The diagonal line represents perfect prediction.
          </p>
          <ResponsiveContainer width="100%" height={340}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="actual"
                name="Actual"
                type="number"
                domain={[minVal, maxVal]}
                tick={{ fontSize: 11, fill: '#64748b' }}
                label={{ value: 'Actual', position: 'insideBottom', offset: -10, fill: '#64748b', fontSize: 12 }}
              />
              <YAxis
                dataKey="predicted"
                name="Predicted"
                type="number"
                domain={[minVal, maxVal]}
                tick={{ fontSize: 11, fill: '#64748b' }}
                label={{ value: 'Predicted', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 12 }}
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  return (
                    <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
                      <div>Actual: <strong>{payload[0]?.value}</strong></div>
                      <div>Predicted: <strong>{payload[1]?.value}</strong></div>
                    </div>
                  )
                }}
              />
              <ReferenceLine
                segment={[{ x: minVal, y: minVal }, { x: maxVal, y: maxVal }]}
                stroke="#94a3b8"
                strokeDasharray="6 3"
                label={{ value: 'Perfect fit', fill: '#94a3b8', fontSize: 11 }}
              />
              <Scatter data={scatterData} fill="#4f46e5" fillOpacity={0.65} r={3} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
