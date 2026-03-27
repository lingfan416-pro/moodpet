export default function SessionHistory({ results = [] }) {
  if (!results.length) return null;

  return (
    <div className="card">
      <h3 className="section-title">Session History</h3>
      <div className="history-list">
        {results.map((item) => (
          <div className="history-item" key={`${item.turnIndex}-${item.createdAt}`}>
            <div>
              <strong>Turn {item.turnIndex}</strong>
              <p className="muted">{item.topicText}</p>
            </div>
            <div className="history-score">
              <div>{item.sentimentScore}</div>
              <small>{item.sentimentLabel}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
