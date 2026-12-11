
import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import "./Analytics.css";

function Analytics({ complaints = [] }) {
  const statusData = [
    { name: "Pending", value: complaints.filter(c => c.status === "Pending").length },
    { name: "In Progress", value: complaints.filter(c => c.status === "In Progress").length },
    { name: "Pending Approval", value: complaints.filter(c => c.status === "Pending Approval").length },
    { name: "Resolved", value: complaints.filter(c => c.status === "Resolved").length },
  ];

  const departmentData = Object.entries(
    complaints.reduce((result, complaint) => {
      const department = complaint.department || "Other";
      result[department] = (result[department] || 0) + 1;
      return result;
    }, {})
  ).map(([department, total]) => ({
    department,
    total,
  }));

  const monthMap = {};

  complaints.forEach((complaint) => {
    const date = new Date(complaint.createdAt);
    if (Number.isNaN(date.getTime())) return;

    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    monthMap[key] = (monthMap[key] || 0) + 1;
  });

  const monthlyData = Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, total]) => ({
      month: new Date(`${month}-01`).toLocaleString("en", {
        month: "short",
        year: "2-digit",
      }),
      total,
    }));

  const colors = ["#f59e0b", "#3b82f6", "#a855f7", "#22c55e"];

  return (
    <div className="analytics-page">
      <div className="analytics-summary">
        <div className="analytics-stat">
          <span>Total Complaints</span>
          <strong>{complaints.length}</strong>
        </div>
        <div className="analytics-stat">
          <span>Pending</span>
          <strong>{statusData[0].value}</strong>
        </div>
        <div className="analytics-stat">
          <span>In Progress</span>
          <strong>{statusData[1].value}</strong>
        </div>
        <div className="analytics-stat">
          <span>Resolved</span>
          <strong>{statusData[3].value}</strong>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="chart-card">
          <h3>Complaint Status Distribution</h3>
          {complaints.length === 0 ? (
            <p className="chart-empty">No complaint data available yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusData.filter(item => item.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {statusData.filter(item => item.value > 0).map((entry) => (
                    <Cell key={entry.name} fill={colors[statusData.indexOf(entry)]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <h3>Department-wise Complaints</h3>
          {departmentData.length === 0 ? (
            <p className="chart-empty">No department data available yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={departmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" angle={-15} textAnchor="end" height={65} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="total" fill="#3b82f6" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card full-width">
          <h3>Monthly Complaint Trend</h3>
          {monthlyData.length === 0 ? (
            <p className="chart-empty">Monthly trend will appear after complaints are submitted.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#2563eb"
                  strokeWidth={3}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

export default Analytics;
