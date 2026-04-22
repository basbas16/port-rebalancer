import { Doughnut } from "react-chartjs-2";

const AllocationCharts = ({ show, data, options }) => {
  if (!show) return null;
  return (
    <section
      className="summary-bar"
      style={{ height: "320px", marginBottom: "2.5rem" }}
    >
      <div
        className="metric-card"
        style={{
          gridColumn: "span 2",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <span className="metric-label">Actual Allocation</span>
        <div style={{ flex: 1, position: "relative" }}>
          <Doughnut data={data.actual} options={options} />
        </div>
      </div>
      <div
        className="metric-card"
        style={{
          gridColumn: "span 2",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <span className="metric-label">Target Allocation</span>
        <div style={{ flex: 1, position: "relative" }}>
          <Doughnut data={data.target} options={options} />
        </div>
      </div>
    </section>
  );
};

export default AllocationCharts;
