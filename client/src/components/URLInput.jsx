import { useState } from "react";
import { toast } from "react-toastify";
import LoadingSpinner from "./LoadingSpinner.jsx";

function isValidHttpUrl(value) {
  if (!value || !value.trim()) {
    return false;
  }

  const normalized = /^https?:\/\//i.test(value.trim())
    ? value.trim()
    : `https://${value.trim()}`;

  try {
    const url = new URL(normalized);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (error) {
    return false;
  }
}

function URLInput({ onAnalyze }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!isValidHttpUrl(url)) {
      toast.error("Please enter a valid website URL");
      return;
    }

    try {
      setLoading(true);
      await onAnalyze(url.trim());
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4 sm:p-6">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            Website URL
          </label>
          <input
            className="input"
            type="text"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="example.com or https://example.com"
            disabled={loading}
          />
          <p className="mt-2 text-xs text-slate-500">
            Only public HTTP and HTTPS websites are allowed.
          </p>
        </div>

        <div className="flex items-end">
          <button type="submit" className="primary-btn w-full lg:w-auto" disabled={loading}>
            {loading ? <LoadingSpinner label="Analyzing..." /> : "Analyze Cookies"}
          </button>
        </div>
      </div>
    </form>
  );
}

export default URLInput;
