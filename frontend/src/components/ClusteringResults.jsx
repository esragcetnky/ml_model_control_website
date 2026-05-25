import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']

function MetricCard({ label, value, sub, note, primary }) {
  return (
    <div className={`metric-card ${primary ? 'metric-primary' : ''}`}>
      <div className="metric-label">{label}</div>
      <div className={`metric-value ${primary ? 'metric-primary-val' : ''}`}>
        {value !== undefined ? value.toFixed(4) : '—'}
      </div>
      {sub && <div className="metric-sub">{sub}</div>}
      {note && <div className="metric-sub" style={{ fontStyle: 'italic' }}>{note}</div>}
    </div>
  )
}

export default function ClusteringResults({ results }) {
  const { n_clusters, cluster_sizes, silhouette_score, davies_bouldin_score, calinski_harabasz_score } = results

  const barData = Object.entries(cluster_sizes || {}).map(([label, count]) => ({
    name: `Cluster ${label}`,
    count,
  }))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', marginBottom: '-.5rem' }}>
        <span className="n-clusters-badge">
          🔵 {n_clusters} Cluster{n_clusters !== 1 ? 's' : ''} Detected
        </span>
      </div>

      <div className="metrics-grid">
        {silhouette_score !== undefined && (
          <MetricCard
            label="Silhouette Score"
            value={silhouette_score}
            sub="Range: [-1, 1]"
            note="Higher is better"
            primary
          />
        )}
        {davies_bouldin_score !== undefined && (
          <MetricCard
            label="Davies-Bouldin"
            value={davies_bouldin_score}
            sub="Lower is better"
          />
        )}
        {calinski_harabasz_score !== undefined && (
          <MetricCard
            label="Calinski-Harabasz"
            value={calinski_harabasz_score}
            sub="Higher is better"
          />
        )}
      </div>

      {barData.length > 0 && (
        <div className="chart-card">
          <div className="chart-title">Cluster Size Distribution</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} barSize={48}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => [v, 'Samples']} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {barData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
