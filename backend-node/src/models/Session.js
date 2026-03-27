import mongoose from 'mongoose';

const SessionSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    userId: { type: String, required: true, index: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, default: null },
    averageSentimentScore: { type: Number, default: null },
    status: { type: String, default: 'active' }
  },
  { timestamps: true, collection: 'sessions' }
);

export const Session = mongoose.model('Session', SessionSchema);
