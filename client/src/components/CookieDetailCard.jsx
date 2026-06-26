import RiskBadge from "./RiskBadge.jsx";

function CookieDetailCard({ cookie }) {
  if (!cookie) {
    return (
      <div className="card p-6">
        <h2 className="text-lg font-black text-slate-950">Cookie Details</h2>
        <p className="mt-2 text-sm text-slate-500">
          Select a cookie from the table to view details.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-slate-950">{cookie.name}</h2>
          <p className="mt-1 text-sm text-slate-500">{cookie.domain}</p>
        </div>

        <RiskBadge level={cookie.riskLevel} />
      </div>

      <div className="mt-5 grid gap-3 text-sm">
        <Detail label="Type" value={cookie.type} />
        <Detail label="Purpose" value={cookie.purpose} />
        <Detail label="Value Preview" value={cookie.valuePreview} />
        <Detail label="Path" value={cookie.path} />
        <Detail label="Expiry" value={cookie.expiry} />
        <Detail label="HttpOnly" value={cookie.httpOnly ? "Yes" : "No"} />
        <Detail label="Secure" value={cookie.secure ? "Yes" : "No"} />
        <Detail label="SameSite" value={cookie.sameSite} />
        <Detail label="Third-party" value={cookie.thirdParty ? "Yes" : "No"} />
        <Detail label="Persistent" value={cookie.persistent ? "Yes" : "No"} />
        <Detail label="Risk Score" value={cookie.riskScore} />
      </div>

      <div className="mt-6">
        <h3 className="mb-2 text-sm font-black text-slate-800">Risk Reasons</h3>

        {cookie.reasons && cookie.reasons.length > 0 ? (
          <ul className="space-y-2">
            {cookie.reasons.map((reason, index) => (
              <li
                key={index}
                className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {reason}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            No major risk reasons detected.
          </p>
        )}
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3">
      <span className="font-bold text-slate-500">{label}</span>
      <span className="text-right font-semibold text-slate-900">{String(value ?? "N/A")}</span>
    </div>
  );
}

export default CookieDetailCard;
