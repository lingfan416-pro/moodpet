import { Session } from '../models/Session.js';
import { AnalysisResult } from '../models/AnalysisResult.js';
import { summarizeSession } from '../services/recommendation.service.js';
import { ok, fail } from '../utils/response.js';

function createSessionId() {
  return `sess_${Date.now()}`;
}

export async function createSession(req, res) {
  const { userId } = req.body;
  if (!userId) {
    return fail(res, 'userId is required');
  }

  const session = await Session.create({
    _id: createSessionId(),
    userId,
    startTime: new Date(),
    status: 'active'
  });

  return ok(
    res,
    {
      sessionId: session._id,
      startTime: session.startTime,
      petGreeting: 'Hi! I am ready to spend some time with you today.'
    },
    201
  );
}

export async function endSession(req, res) {
  const { sessionId } = req.params;
  const session = await Session.findById(sessionId);

  if (!session) {
    return fail(res, 'Session not found', 404);
  }

  const results = await AnalysisResult.find({ sessionId }).lean();
  const averageSentimentScore = results.length
    ? Math.round(results.reduce((sum, item) => sum + item.sentimentScore, 0) / results.length)
    : null;

  session.endTime = new Date();
  session.averageSentimentScore = averageSentimentScore;
  session.status = 'completed';
  await session.save();

  return ok(res, {
    sessionId: session._id,
    endTime: session.endTime,
    averageSentimentScore,
    summary: summarizeSession(results)
  });
}

export async function getSessionResults(req, res) {
  const { sessionId } = req.params;
  const results = await AnalysisResult.find({ sessionId })
    .sort({ turnIndex: 1, createdAt: 1 })
    .lean();

  return ok(
    res,
    results.map((item) => ({
      turnIndex: item.turnIndex,
      topicText: item.topicText,
      sentimentScore: item.sentimentScore,
      sentimentLabel: item.sentimentLabel,
      confidence: item.confidence,
      petMood: item.petMood,
      petReply: item.petReply,
      tasks: item.tasks,
      createdAt: item.createdAt
    }))
  );
}
