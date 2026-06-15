const ScoreCard = ({ score }) => {
  const getColor = (s) => {
    if (s >= 80) return "text-green-600 border-green-200 bg-green-50";
    if (s >= 60) return "text-yellow-600 border-yellow-200 bg-yellow-50";
    return "text-red-600 border-red-200 bg-red-50";
  };

  const getLabel = (s) => {
    if (s >= 80) return "Excellent Match";
    if (s >= 60) return "Good Match";
    if (s >= 40) return "Fair Match";
    return "Needs Improvement";
  };

  return (
    <div className={`rounded-2xl border-2 p-8 text-center ${getColor(score)}`}>
      <p className="text-sm font-medium uppercase tracking-wide opacity-80">
        ATS Score
      </p>
      <p className="mt-2 text-6xl font-bold">{score}</p>
      <p className="mt-2 text-lg font-medium">{getLabel(score)}</p>
    </div>
  );
};

export default ScoreCard;
