import React from 'react'

const AdminStatsCard = ({ title, value, detail }) => {
  return (
    <div className="stats-card">
      <h3>{title}</h3>
      <p>{value}</p>
      {detail && <small>{detail}</small>}
    </div>
  )
}

export default AdminStatsCard
