import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { resumeAPI } from "../services/api";

const History = () => {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await resumeAPI.getHistory();
        setAnalyses(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load history");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600 bg-green-50";
    if (score >= 60) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-3xl font-bold text-slate-800">Analysis History</h1>
        <p className="mt-2 text-slate-500">View your past resume analyses</p>

        {loading && (
          <div className="mt-12 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</div>
        )}

        {!loading && !error && analyses.length === 0 && (
          <div className="mt-12 text-center">
            <p className="text-slate-500">No analyses yet.</p>
            <Link
              to="/"
              className="mt-4 inline-block rounded-lg bg-primary-600 px-6 py-2 text-sm font-medium text-white hover:bg-primary-700"
            >
              Analyze Your First Resume
            </Link>
          </div>
        )}

        <div className="mt-8 space-y-4">
          {analyses.map((item) => (
            <Link
              key={item._id}
              to={`/report/${item._id}`}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div>
                <h3 className="font-semibold text-slate-800">{item.resumeName}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {new Date(item.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <div
                className={`rounded-full px-4 py-1.5 text-lg font-bold ${getScoreColor(item.atsScore)}`}
              >
                {item.atsScore}
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
};

export default History;
