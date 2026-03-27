export default function PetCharacter({ mood }) {
  const moodMap = {
    happy: { emoji: '😊', title: 'Happy' },
    neutral: { emoji: '😐', title: 'Neutral' },
    sad: { emoji: '😢', title: 'Sad' }
  };

  const current = moodMap[mood] || moodMap.neutral;

  return (
    <div className="pet-card">
      <div className="pet-emoji">{current.emoji}</div>
      <div>
        <h2 className="section-title">MoodPal</h2>
        <p className="muted">Current pet mood: {current.title}</p>
      </div>
    </div>
  );
}
