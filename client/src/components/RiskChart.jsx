import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip
} from "recharts";

const COLORS = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#64748b"
];

function buildChartData(summary = {}) {
  if (summary.typeBreakdown && Object.keys(summary.typeBreakdown).length > 0) {
    return Object.entries(summary.typeBreakdown).map(([name, value]) => ({
      name,
      value
    }));
  }

  return [
    { name: "Essential", value: summary.essential || 0 },
    { name: "Analytics", value: summary.analytics || 0 },
    { name: "Marketing", value: summary.marketing || 0 },
    { name: "Functional", value: summary.functional || 0 },
    { name: "Unknown", value: summary.unknown || 0 }
  ].filter((item) => item.value > 0);
}

function RiskChart({ summary }) {
  const data = buildChartData(summary);

  return (
    <div className="card p-6">
      <h2 className="text-lg font-black text-slate-950">Cookie Categories</h2>
      <p className="mt-1 text-sm text-slate-500">
        Visual breakdown of detected cookie types.
      </p>

      <div className="mt-6 h-[280px]">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                outerRadius={95}
                innerRadius={55}
                paddingAngle={4}
              >
                {data.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-3xl bg-slate-50 text-sm font-semibold text-slate-500">
            No chart data available
          </div>
        )}
      </div>
    </div>
  );
}

export default RiskChart;
