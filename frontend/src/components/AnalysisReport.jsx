const AnalysisReport = ({ analysis, onDownload }) => {
  const ListSection = ({ title, items, color }) => (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className={`mb-3 text-lg font-semibold ${color}`}>{title}</h3>
      {items?.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">None identified</p>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Analysis Report</h2>
        {onDownload && (
          <button
            onClick={onDownload}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            Download Report
          </button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <ListSection title="Strengths" items={analysis.strengths} color="text-green-700" />
        <ListSection title="Weaknesses" items={analysis.weaknesses} color="text-red-700" />
        <ListSection
          title="Missing Keywords"
          items={analysis.missingKeywords}
          color="text-orange-700"
        />
        <ListSection
          title="Missing Skills"
          items={analysis.missingSkills}
          color="text-orange-700"
        />
      </div>

      <ListSection
        title="Improvement Suggestions"
        items={analysis.suggestions}
        color="text-primary-700"
      />

      {analysis.sectionFeedback && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Section-wise Feedback</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {Object.entries(analysis.sectionFeedback).map(([section, feedback]) => (
              <div key={section} className="rounded-lg bg-slate-50 p-4">
                <h4 className="mb-1 text-sm font-semibold capitalize text-slate-700">
                  {section}
                </h4>
                <p className="text-sm text-slate-600">{feedback}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisReport;
