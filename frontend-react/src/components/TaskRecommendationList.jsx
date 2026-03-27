export default function TaskRecommendationList({ tasks = [] }) {
  if (!tasks.length) return null;

  return (
    <div className="card">
      <h3 className="section-title">Recommended Tasks</h3>
      <ul className="task-list">
        {tasks.map((task, index) => (
          <li key={`${task}-${index}`}>{task}</li>
        ))}
      </ul>
    </div>
  );
}
