import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import CookieTable from "../components/CookieTable.jsx";
import CookieDetailCard from "../components/CookieDetailCard.jsx";
import GDPRPanel from "../components/GDPRPanel.jsx";
import RiskBadge from "../components/RiskBadge.jsx";
import RiskChart from "../components/RiskChart.jsx";
import { downloadReport } from "../api/api.js";

function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const analysis = location.state?.analysis;

  const [selectedCookie, setSelectedCookie] = useState(
    analysis?.cookies?.[0] || null
  );

  const [downloading, setDownloading] = useState(false);

  const sortedCookies = useMemo(() => {
    if (!analysis?.cookies) return [];
    return [...analysis.cookies].sort((a, b) => b.riskScore - a.riskScore);
  }, [analysis]);

  if (!analysis) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="card p-10">
          <h1 className="text-3xl font-black text-slate-950">
            No analysis data found
          </h1>
          <p className="mt-3 text-slate-500">
            Please analyze a website first or open an item from history.
          </p>

          <Link to="/" className="primary-btn mt-6">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  async function handleDownloadPDF() {
    try {
      setDownloading(true);

      const payload = analysis.id || analysis._id
        ? { analysisId: analysis.id || analysis._id }
        : { analysis };

      const blob = await downloadReport(payload);

      const url = window.URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", "cookie-analysis-report.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      toast.success("PDF report downloaded");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to download PDF report"
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <button
            onClick={() => navigate("/")}
            className="mb-4 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
          >
            ← Back
          </button>

          <h1 className="break-all text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            {analysis.url}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Analyzed at {new Date(analysis.analyzedAt).toLocaleString()}
          </p>
        </div>

        <button
          onClick={handleDownloadPDF}
          disabled={downloading}
          className="primary-btn"
        >
          {downloading ? "Preparing PDF..." : "Download PDF"}
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <StatCard
          label="Overall Risk Score"
          value={`${analysis.riskScore}/100`}
          helper="Calculated from cookie security and privacy factors"
        />

        <div className="card p-6">
          <p className="text-sm font-bold text-slate-500">Risk Level</p>
          <div className="mt-4">
            <RiskBadge level={analysis.riskLevel} />
          </div>
          <p className="mt-4 text-sm text-slate-500">
            Safe: 0-30 · Moderate: 31-60 · High: 61-100
          </p>
        </div>

        <StatCard
          label="Total Cookies"
          value={analysis.totalCookies}
          helper={`${analysis.summary?.thirdParty || 0} third-party · ${
            analysis.summary?.persistent || 0
          } persistent`}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <RiskChart summary={analysis.summary} />
        <GDPRPanel gdpr={analysis.gdpr} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <CookieTable cookies={sortedCookies} onSelect={setSelectedCookie} />
        <CookieDetailCard cookie={selectedCookie} />
      </div>
    </div>
  );
}

function StatCard({ label, value, helper }) {
  return (
    <div className="card p-6">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <p className="mt-3 text-4xl font-black text-slate-950">{value}</p>
      <p className="mt-3 text-sm text-slate-500">{helper}</p>
    </div>
  );
}

export default Dashboard;
