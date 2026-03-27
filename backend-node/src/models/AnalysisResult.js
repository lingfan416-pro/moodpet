import mongoose from 'mongoose';

const AnalysisResultSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    topicId: { type: String, required: true },
    topicText: { type: String, required: true },
    turnIndex: { type: Number, required: true },
    videoPath: { type: String, required: true },
    sentimentScore: { type: Number, required: true },
    sentimentLabel: { type: String, required: true },
    confidence: { type: Number, required: true },
    petMood: { type: String, required: true },
    petReply: { type: String, required: true },
    tasks: { type: [String], default: [] },
    videoFeatures: {
      brightness: { type: Number, default: 0 },
      motion: { type: Number, default: 0 },
      durationSec: { type: Number, default: 0 },
      frameSampleCount: { type: Number, default: 0 }
    }
  },
  { timestamps: true, collection: 'analysis_results' }
);

export const AnalysisResult = mongoose.model('AnalysisResult', AnalysisResultSchema);
