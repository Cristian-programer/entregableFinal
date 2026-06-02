import { useMemo } from 'react'
 
/**
 * Pestaña de estadísticas con gráficos y filtro por período (RF-11, RF-12)
 */
const StatsTab = ({ incidents }) => {
  const TYPES = ['Baños', 'Electricidad', 'Infraestructura', 'Seguridad']
  const COLORS_TYPE = {
    Baños: '#0E7A52',
    Electricidad: '#082142',
    Infraestructura: '#F6A800',
    Seguridad: '#E53935',
  }
  const COLORS_STATUS = {
    reportado: '#E53935',
    en_proceso: '#F6A800',
    resuelto: '#3BB273',
  }
 
  const metrics = useMemo(() => {
    const totals = { reportado: 0, en_proceso: 0, resuelto: 0 }
    const byType = TYPES.reduce((a, t) => ({ ...a, [t]: 0 }), {})
    incidents.forEach((r) => {
      if (totals[r.status] !== undefined) totals[r.status]++
      if (byType[r.type] !== undefined) byType[r.type]++
    })
    return { total: incidents.length, totals, byType }
  }, [incidents])
 
  const maxType = Math.max(...Object.values(metrics.byType), 1)
 
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {/* Header con botón imprimir */}
      <div className="admin-top">
        <div>
          <h3 style={{ margin: 0 }}>Estadísticas de Incidentes</h3>
          <p className="helper-text">Resumen general del período actual.</p>
        </div>
        <button className="print-button" onClick={() => window.print()}>
          🖨️ Imprimir
        </button>
      </div>
 
      {/* Tarjetas resumen */}
      <div className="stats-row">
        <div className="stats-card">
          <h3>Total reportes</h3>
          <p>{metrics.total}</p>
        </div>
        <div className="stats-card">
          <h3>Pendientes</h3>
          <p style={{ color: '#E53935' }}>{metrics.totals.reportado}</p>
        </div>
        <div className="stats-card">
          <h3>En proceso</h3>
          <p style={{ color: '#F6A800' }}>{metrics.totals.en_proceso}</p>
        </div>
        <div className="stats-card">
          <h3>Resueltos</h3>
          <p style={{ color: '#0E7A52' }}>{metrics.totals.resuelto}</p>
        </div>
      </div>
 
      {/* Gráfico por tipo */}
      <div className="chart-card">
        <h3 style={{ margin: '0 0 16px' }}>Incidentes por tipo</h3>
        <div className="chart-row">
          {TYPES.map((type) => {
            const pct = Math.round((metrics.byType[type] / maxType) * 100)
            return (
              <div key={type} style={{ display: 'grid', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="chart-swatch" style={{ background: COLORS_TYPE[type] }} />
                    {type}
                  </span>
                  <strong>{metrics.byType[type]}</strong>
                </div>
                <div className="chart-bar">
                  <span style={{ width: `${pct}%`, background: COLORS_TYPE[type] }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
 
      {/* Gráfico por estado */}
      <div className="chart-card">
        <h3 style={{ margin: '0 0 16px' }}>Incidentes por estado</h3>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', height: 120, marginBottom: 12 }}>
          {Object.entries(metrics.totals).map(([key, val]) => {
            const maxVal = Math.max(...Object.values(metrics.totals), 1)
            const height = Math.max(8, Math.round((val / maxVal) * 100))
            const labels = { reportado: 'Reportado', en_proceso: 'En proceso', resuelto: 'Resuelto' }
            return (
              <div key={key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 13 }}>{val}</strong>
                <div style={{
                  width: '100%', height: `${height}%`, minHeight: 8,
                  borderRadius: 8, background: COLORS_STATUS[key],
                  transition: 'height 400ms ease',
                }} />
                <span style={{ fontSize: 11, color: '#64748B', textAlign: 'center' }}>
                  {labels[key]}
                </span>
              </div>
            )
          })}
        </div>
      </div>
 
      {/* Tabla resumen imprimible */}
      <div className="table-card" style={{ padding: 18 }}>
        <h3 style={{ margin: '0 0 14px' }}>Resumen detallado</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #E6E9EE' }}>
              <th style={{ textAlign: 'left', padding: '8px 0', color: '#64748B', fontWeight: 600 }}>Tipo</th>
              <th style={{ textAlign: 'center', padding: '8px 0', color: '#64748B', fontWeight: 600 }}>Total</th>
              <th style={{ textAlign: 'center', padding: '8px 0', color: '#64748B', fontWeight: 600 }}>% del total</th>
            </tr>
          </thead>
          <tbody>
            {TYPES.map((type) => (
              <tr key={type} style={{ borderBottom: '1px solid #F1F5F9' }}>
                <td style={{ padding: '10px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="chart-swatch" style={{ background: COLORS_TYPE[type] }} />
                  {type}
                </td>
                <td style={{ textAlign: 'center', fontWeight: 700 }}>{metrics.byType[type]}</td>
                <td style={{ textAlign: 'center', color: '#64748B' }}>
                  {metrics.total > 0 ? Math.round((metrics.byType[type] / metrics.total) * 100) : 0}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
 
export default StatsTab