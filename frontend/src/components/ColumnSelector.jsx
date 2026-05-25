export default function ColumnSelector({ columns, value, onChange, label }) {
  return (
    <div className="column-selector">
      <label htmlFor="col-select">{label}</label>
      <select
        id="col-select"
        className="select-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {columns.length === 0 && (
          <option value="">No columns available</option>
        )}
        {columns.map((col) => (
          <option key={col} value={col}>{col}</option>
        ))}
      </select>
      <span style={{ fontSize: '.8rem', color: 'var(--color-text-muted)' }}>
        Select the column that contains the ground truth labels.
      </span>
    </div>
  )
}
