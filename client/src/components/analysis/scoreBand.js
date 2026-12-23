// Matches the scale given to the AI in resumeAnalysisPrompt.js.
export default function getScoreBand(score) {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Needs improvement';
  return 'Weak';
}
