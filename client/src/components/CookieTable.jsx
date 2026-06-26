import RiskBadge from "./RiskBadge.jsx";

function CookieTable({ cookies = [], onSelect }) {
  if (!cookies.length) {
    return (
      <div className="card p-6 text-center">
        <p className="font-semibold text-slate-700">No cookies detected.</p>
        <p className="mt-1 text-sm text-slate-500">
          Some websites may not set cookies before login or consent.
        </p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-black text-slate-950">Cookie Breakdown</h2>
        <p className="text-sm text-slate-500">
          Full cookie values are never displayed. Only safe previews are shown.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-4">Name</th>
              <th className="px-5 py-4">Domain</th>
              <th className="px-5 py-4">Type</th>
              <th className="px-5 py-4">Expiry</th>
              <th className="px-5 py-4">Third-party</th>
              <th className="px-5 py-4">Risk</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {cookies.map((cookie, index) => (
              <tr key={`${cookie.name}-${cookie.domain}-${index}`} className="hover:bg-slate-50">
                <td className="px-5 py-4">
                  <p className="font-bold text-slate-900">{cookie.name}</p>
                  <p className="text-xs text-slate-500">
                    Preview: {cookie.valuePreview}
                  </p>
                </td>

                <td className="max-w-[240px] truncate px-5 py-4 text-slate-600">
                  {cookie.domain}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                    {cookie.type}
                  </span>
                </td>

                <td className="px-5 py-4 text-slate-600">
                  {cookie.expiry === "Session"
                    ? "Session"
                    : new Date(cookie.expiry).toLocaleDateString()}
                </td>

                <td className="px-5 py-4">
                  {cookie.thirdParty ? (
                    <span className="font-bold text-red-600">Yes</span>
                  ) : (
                    <span className="font-bold text-emerald-600">No</span>
                  )}
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <RiskBadge level={cookie.riskLevel} />
                    <span className="text-xs font-bold text-slate-500">
                      {cookie.riskScore}
                    </span>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <button
                    onClick={() => onSelect(cookie)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  >
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CookieTable;
