const ScoreBreakdown = ({ breakdown }) => {
  const items = [
    { label: "Skill Match", value: breakdown.skillScore, weight: "40%" },
    { label: "Keyword Match", value: breakdown.keywordScore, weight: "25%" },
    { label: "Experience Match", value: breakdown.experienceScore, weight: "15%" },
    { label: "Education Match", value: breakdown.educationScore, weight: "10%" },
    { label: "Formatting", value: breakdown.formattingScore, weight: "10%" },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-slate-800">Score Breakdown</h3>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-medium text-slate-700">
                {item.label} <span className="text-slate-400">({item.weight})</span>
              </span>
              <span className="font-semibold text-slate-800">{item.value}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-primary-500 transition-all"
                style={{ width: `${item.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScoreBreakdown;
