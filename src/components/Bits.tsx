export function DataTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={i} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function VBars({ bars }: { bars: { label: string; value: number }[] }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <div className="vchart" role="img" aria-label={bars.map((b) => `${b.label}: ${b.value}`).join(", ")}>
      {bars.map((b) => (
        <div className="vitem" key={b.label}>
          <div className="vval">{b.value}</div>
          <div className="vplot">
            <div className="vcol" style={{ height: `${Math.max(4, Math.round((140 * b.value) / max))}px` }} />
          </div>
          <div className="vlbl">{b.label}</div>
        </div>
      ))}
    </div>
  );
}

export function HBars({ bars }: { bars: { label: string; value: number; display: string; meta: string }[] }) {
  return (
    <div className="hbars">
      {bars.map((b) => (
        <div className="hbar" key={b.label}>
          <div className="htop">
            <span>{b.label}</span>
            <span className="tabular">
              {b.display} <span className="muted">({b.meta})</span>
            </span>
          </div>
          <div
            className="meter"
            role="meter"
            aria-valuenow={Math.round(b.value)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={b.label}
          >
            <span style={{ width: `${Math.max(0, Math.min(100, b.value))}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Metrics({ metrics }: { metrics: { value: string; label: string; detail: string }[] }) {
  return (
    <div className="metrics">
      {metrics.map((m, i) => (
        <div className={i === 0 ? "metric overall" : "metric"} key={m.label}>
          <div className="metric-value">{m.value}</div>
          <div className="metric-label">{m.label}</div>
          <div className="metric-detail">{m.detail}</div>
        </div>
      ))}
    </div>
  );
}
