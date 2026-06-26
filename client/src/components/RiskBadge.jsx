function getBadgeClasses(level) {
  if (level === "Safe") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (level === "Moderate") {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  return "border-red-200 bg-red-50 text-red-700";
}

function RiskBadge({ level = "Safe" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-black uppercase tracking-wide ${getBadgeClasses(
        level
      )}`}
    >
      {level}
    </span>
  );
}

export default RiskBadge;
