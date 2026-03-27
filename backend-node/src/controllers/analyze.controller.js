import fs from 'node:fs/promises';
import path from 'node:path';
import { AnalysisResult } from '../models/AnalysisResult.js';
import { Session } from '../models/Session.js';
import { analyzeWithAi } from '../services/ai-client.service.js';
import {
  generateTasks,
  mapPetMood,
  generatePetReply
} from '../services/recommendation.service.js';
import { fail, ok } from '../utils/response.js';

export async function analyzeVideo(req, res) {
  const { userId, sessionId, topicId, topicText, turnIndex } = req.body;
  const videoFile = req.file;

  if (!videoFile) {
    return fail(res, 'Video file is required');
  }

  if (!userId || !sessionId || !topicId || !topicText || !turnIndex) {
    await fs.unlink(videoFile.path).catch(() => {});
    return fail(res, 'userId, sessionId, topicId, topicText, and turnIndex are required');
  }

  const session = await Session.findById(sessionId).lean();
  if (!session) {
    await fs.unlink(videoFile.path).catch(() => {});
    return fail(res, 'Session not found', 404);
  }

  try {
    const aiData = await analyzeWithAi({
      videoPath: videoFile.path,
      topicText
    });

    const score = Number(aiData?.sentiment_score ?? 50);
    const label = aiData?.sentiment_label ?? 'neutral';
    const confidence = Number(aiData?.confidence ?? 0.5);
    const videoFeatures = aiData?.video_features ?? {};

    const tasks = generateTasks(score);
    const petMood = mapPetMood(score);
    const petReply = generatePetReply(score);

    const relativeVideoPath = path.join('uploads', path.basename(videoFile.path)).replaceAll('\\', '/');

    const saved = await AnalysisResult.create({
      userId,
      sessionId,
      topicId,
      topicText,
      turnIndex: Number(turnIndex),
      videoPath: relativeVideoPath,
      sentimentScore: score,
      sentimentLabel: label,
      confidence,
      petMood,
      petReply,
      tasks,
      videoFeatures
    });

    return ok(res, {
      analysisId: saved._id,
      sessionId,
      topicId,
      topicText,
      sentimentScore: score,
      sentimentLabel: label,
      confidence,
      petMood,
      petReply,
      tasks,
      videoFeatures,
      createdAt: saved.createdAt
    });
  } catch (error) {
    await fs.unlink(videoFile.path).catch(() => {});
    throw error;
  }
}
