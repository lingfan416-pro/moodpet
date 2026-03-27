export default function AnalysisResultCard({ result }) {
  if (!result) return null;

  const features = result.videoFeatures || {};

  return (
    <div className="card">
      <h3 className="section-title">Analysis Result</h3>
      <div className="result-grid">
        <div><strong>Sentiment Score</strong><div>{result.sentimentScore}</div></div>
        <div><strong>Label</strong><div>{result.sentimentLabel}</div></div>
        <div><strong>Confidence</strong><div>{result.confidence}</div></div>
        <div><strong>Pet Mood</strong><div>{result.petMood}</div></div>
      </div>

      <p className="pet-reply">{result.petReply}</p>

      <div className="feature-grid">
        <div><strong>Brightness</strong><div>{features.brightness ?? '-'}</div></div>
        <div><strong>Motion</strong><div>{features.motion ?? '-'}</div></div>
        <div><strong>Duration (s)</strong><div>{features.durationSec ?? '-'}</div></div>
      </div>
    </div>
  );
}
