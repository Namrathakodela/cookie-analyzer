function GDPRPanel({ gdpr }) {
  const compliant = gdpr?.compliant;

  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-slate-950">GDPR Estimate</h2>
          <p className="mt-1 text-sm text-slate-500">
            Automated estimate based on detected cookies.
          </p>
        </div>

        <span
          className={`rounded-full px-4 py-2 text-xs font-black uppercase tracking-wide ${
            compliant
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {compliant ? "Looks OK" : "Review Needed"}
        </span>
      </div>

      <div className="mt-5">
        {gdpr?.issues && gdpr.issues.length > 0 ? (
          <ul className="space-y-3">
            {gdpr.issues.map((issue, index) => (
              <li
                key={index}
                className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800"
              >
                {issue}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            No major GDPR-style cookie warnings detected.
          </p>
        )}
      </div>

      <p className="mt-4 text-xs leading-5 text-slate-500">
        {gdpr?.disclaimer ||
          "This is an automated technical estimate. It is not legal advice."}
      </p>
    </div>
  );
}

export default GDPRPanel;
