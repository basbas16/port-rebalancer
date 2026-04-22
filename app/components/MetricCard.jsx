const MetricCard = ({ label, value, subValue, subColor }) => (
  <div className="metric-card">
    <span className="metric-label">{label}</span>
    <div className="metric-value mono">{value}</div>
    {subValue && (
      <div className="metric-sub mono" style={{ color: subColor }}>
        {subValue}
      </div>
    )}
  </div>
);

export default MetricCard;
