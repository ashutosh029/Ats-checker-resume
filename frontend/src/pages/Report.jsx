import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import ScoreCard from "../components/ScoreCard";
import ScoreBreakdown from "../components/ScoreBreakdown";
import AnalysisReport from "../components/AnalysisReport";
import { resumeAPI } from "../services/api";

const Report = () => {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const { data } = await resumeAPI.getReport(id);
        setAnalysis(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load report");
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  const handleDownload = async () => {
    try {
      const { data } = await resumeAPI.downloadReport(id);
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `ats-report-${id}.json`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Failed to download report");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Link
          to="/history"
          className="mb-6 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          ← Back to History
        </Link>

        {loading && (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</div>
        )}

        {analysis && (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{analysis.resumeName}</h1>
              <p className="mt-1 text-sm text-slate-500">
                Analyzed on{" "}
                {new Date(analysis.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <ScoreCard score={analysis.atsScore} />
              <ScoreBreakdown breakdown={analysis.scoreBreakdown} />
            </div>

            <AnalysisReport analysis={analysis} onDownload={handleDownload} />
          </div>
        )}
      </main>
    </div>
  );
};

export default Report;
