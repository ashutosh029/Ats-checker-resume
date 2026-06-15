import { useState } from "react";
import Navbar from "../components/Navbar";
import FileUpload from "../components/FileUpload";
import ScoreCard from "../components/ScoreCard";
import ScoreBreakdown from "../components/ScoreBreakdown";
import AnalysisReport from "../components/AnalysisReport";
import { resumeAPI } from "../services/api";

const Analyzer = () => {
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);

  const handleFileSelect = async (selectedFile) => {
    setFile(selectedFile);
    setError("");
    setLoading(true);
    setAnalysis(null);

    try {
      const { data } = await resumeAPI.upload(selectedFile);
      setResumeText(data.resumeText);
      setResumeName(data.resumeName);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload resume");
      setFile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText || !jobDescription.trim()) {
      setError("Please upload a resume and enter a job description");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const { data } = await resumeAPI.analyze({
        resumeText,
        resumeName,
        jobDescription,
      });
      setAnalysis(data);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!analysis?._id) return;
    try {
      const { data } = await resumeAPI.downloadReport(analysis._id);
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `ats-report-${analysis._id}.json`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Failed to download report");
    }
  };

  const handleReset = () => {
    setFile(null);
    setResumeText("");
    setResumeName("");
    setJobDescription("");
    setAnalysis(null);
    setStep(1);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-800">Resume ATS Analyzer</h1>
          <p className="mt-2 text-slate-500">
            Upload your resume and paste a job description to get your ATS compatibility score
          </p>
        </div>

        <div className="mb-8 flex justify-center gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                step >= s
                  ? "bg-primary-600 text-white"
                  : "bg-slate-200 text-slate-500"
              }`}
            >
              {s}
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</div>
        )}

        {step === 1 && (
          <div>
            <h2 className="mb-4 text-lg font-semibold text-slate-800">Step 1: Upload Resume</h2>
            <FileUpload
              onFileSelect={handleFileSelect}
              selectedFile={file}
              disabled={loading}
            />
            {loading && (
              <p className="mt-4 text-center text-sm text-slate-500">Extracting resume text...</p>
            )}
          </div>
        )}

        {step >= 2 && !analysis && (
          <div className="space-y-6">
            <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
              Resume uploaded: <strong>{resumeName}</strong>
            </div>

            <div>
              <h2 className="mb-4 text-lg font-semibold text-slate-800">
                Step 2: Paste Job Description
              </h2>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={12}
                placeholder="Paste the full job description here..."
                className="w-full rounded-xl border border-slate-300 p-4 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              />
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleAnalyze}
                disabled={loading || !jobDescription.trim()}
                className="flex-1 rounded-lg bg-primary-600 py-3 font-medium text-white hover:bg-primary-700 disabled:opacity-50"
              >
                {loading ? "Analyzing..." : "Analyze Resume"}
              </button>
              <button
                onClick={handleReset}
                className="rounded-lg border border-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-100"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {analysis && (
          <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-2">
              <ScoreCard score={analysis.atsScore} />
              <ScoreBreakdown breakdown={analysis.scoreBreakdown} />
            </div>

            <AnalysisReport analysis={analysis} onDownload={handleDownload} />

            <button
              onClick={handleReset}
              className="w-full rounded-lg border border-slate-300 py-3 font-medium text-slate-700 hover:bg-slate-100"
            >
              Analyze Another Resume
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Analyzer;
