export function generateTasks(score) {
  if (score <= 30) {
    return [
      'Listen to calm music for 10 minutes',
      'Take a short walk outside',
      'Drink some water and have a short rest'
    ];
  }

  if (score <= 60) {
    return [
      'Stretch your body for 5 minutes',
      'Watch a light and relaxing video',
      'Talk to a friend for a few minutes'
    ];
  }

  return [
    'Keep your positive streak today',
    'Write down one happy moment',
    'Try a small challenge and reward yourself'
  ];
}

export function mapPetMood(score) {
  if (score <= 30) return 'sad';
  if (score <= 60) return 'neutral';
  return 'happy';
}

export function generatePetReply(score) {
  if (score <= 30) {
    return 'Thanks for sharing. You seem a little tired today.';
  }

  if (score <= 60) {
    return 'Thank you. Your mood seems fairly balanced right now.';
  }

  return 'You sound pretty positive today. That is lovely to hear!';
}

export function summarizeSession(results) {
  if (!results.length) {
    return 'No analysis results were recorded in this session.';
  }

  const avg = Math.round(
    results.reduce((sum, item) => sum + item.sentimentScore, 0) / results.length
  );

  if (avg <= 30) {
    return 'This session suggests the user may need more rest and calming activities.';
  }

  if (avg <= 60) {
    return 'This session suggests a fairly balanced emotional state overall.';
  }

  return 'This session suggests a generally positive emotional state.';
}
