import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import URLInput from "../components/URLInput.jsx";
import RiskBadge from "../components/RiskBadge.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { analyzeUrl, getHistory } from "../api/api.js";

function Home() {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  async function loadHistory() {
    try {
      setHistoryLoading(true);
      const data = await getHistory();
      setHistory(data.history || []);
    } catch (error) {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function handleAnalyze(url) {
    try {
      const data = await analyzeUrl(url);

      if (!data.success) {
        toast.error(data.message || "Analysis failed");
        return;
      }

      toast.success("Cookie analysis completed");
      navigate("/dashboard", { state: { analysis: data } });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Backend is down or the website could not be analyzed";

      toast.error(message);
    }
  }

  function openHistoryItem(item) {
    navigate("/dashboard", { state: { analysis: item } });
  }

  return (
    <div className="relative overflow-hidden">
      <section className="bg-gradient-to-br from-white via-slate-50 to-blue-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-24">
          <div>
            <div className="mb-6 inline-flex rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-blue-700 shadow-sm">
              Privacy scanner for modern websites
            </div>

            <h1 className="max-w-4xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Analyze website cookies before they analyze your users.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Cookie Analyzer scans a website, detects cookies, identifies
              trackers, estimates privacy risk, and generates a clean dashboard
              for developers, students, and security-minded teams.
            </p>

            <div className="mt-8">
              <URLInput onAnalyze={handleAnalyze} />
            </div>
          </div>

          <div className="card p-6">
            <div className="rounded-3xl bg-slate-950 p-6 text-white">
              <p className="text-sm font-bold text-blue-300">Live Risk Engine</p>
              <h2 className="mt-3 text-3xl font-black">Security + Privacy</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Checks third-party cookies, long expiry, tracking patterns,
                missing Secure flag, missing HttpOnly flag, and GDPR-style
                consent warnings.
              </p>

              <div className="mt-8 grid gap-3">
                <Metric label="Third-party Risk" value="+30" />
                <Metric label="Tracking Cookie" value="+25" />
                <Metric label="Long Expiry" value="+20" />
                <Metric label="No HttpOnly" value="+15" />
                <Metric label="No Secure Flag" value="+10" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-slate-950">Recent Analysis</h2>
            <p className="mt-1 text-sm text-slate-500">
              Latest website scans stored in MongoDB.
            </p>
          </div>

          <button
            onClick={loadHistory}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        {historyLoading ? (
          <div className="card p-8">
            <LoadingSpinner label="Loading history..." />
          </div>
        ) : history.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="font-bold text-slate-700">No analysis history yet.</p>
            <p className="mt-1 text-sm text-slate-500">
              Analyze your first website to see it here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {history.map((item) => (
              <button
                key={item._id || item.id}
                onClick={() => openHistoryItem(item)}
                className="card p-5 text-left transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="break-all text-base font-black text-slate-950">
                      {item.url}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {new Date(item.analyzedAt).toLocaleString()} ·{" "}
                      {item.totalCookies} cookies
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <RiskBadge level={item.riskLevel} />
                    <span className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-black text-slate-800">
                      {item.riskScore}/100
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
      <span className="text-sm font-semibold text-slate-300">{label}</span>
      <span className="font-black text-blue-300">{value}</span>
    </div>
  );
}

export default Home;
