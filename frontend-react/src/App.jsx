import { useEffect, useMemo, useState } from 'react';
import { api } from './api/client';
import PetCharacter from './components/PetCharacter';
import PetPromptBubble from './components/PetPromptBubble';
import TopicCard from './components/TopicCard';
import CameraRecorder from './components/CameraRecorder';
import AnalysisResultCard from './components/AnalysisResultCard';
import TaskRecommendationList from './components/TaskRecommendationList';
import SessionHistory from './components/SessionHistory';

const USER_ID = 'user_001';

export default function App() {
  const [sessionId, setSessionId] = useState('');
  const [topic, setTopic] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [petMood, setPetMood] = useState('neutral');
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [turnIndex, setTurnIndex] = useState(1);
  const [sessionSummary, setSessionSummary] = useState('');

  const petMessage = useMemo(() => {
    if (result?.petReply) return result.petReply;
    if (topic?.petMessage) return topic.petMessage;
    return 'Hi! I would like to do a quick mood check with you today.';
  }, [result, topic]);

  useEffect(() => {
    async function initialize() {
      try {
        setLoading(true);
        const sessionResponse = await api.post('/sessions', { userId: USER_ID });
        const newSessionId = sessionResponse.data.data.sessionId;
        setSessionId(newSessionId);

        const topicResponse = await api.get('/topics/next', {
          params: { userId: USER_ID, sessionId: newSessionId }
        });
        setTopic(topicResponse.data.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to initialize app');
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, []);

  async function refreshHistory(currentSessionId) {
    const response = await api.get(`/sessions/${currentSessionId}/results`);
    setHistory(response.data.data);
  }

  async function fetchNextTopic() {
    if (!sessionId) return;
    setResult(null);
    const response = await api.get('/topics/next', {
      params: { userId: USER_ID, sessionId }
    });
    setTopic(response.data.data);
    setTurnIndex((value) => value + 1);
  }

  async function handleRecordingComplete(videoBlob) {
    if (!sessionId || !topic) return;

    try {
      setAnalyzing(true);
      setError('');
      const form = new FormData();
      form.append('video', videoBlob, `response-${Date.now()}.webm`);
      form.append('userId', USER_ID);
      form.append('sessionId', sessionId);
      form.append('topicId', topic.topicId);
      form.append('topicText', topic.topicText);
      form.append('turnIndex', String(turnIndex));

      const response = await api.post('/analyze', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setResult(response.data.data);
      setPetMood(response.data.data.petMood);
      await refreshHistory(sessionId);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  }

  async function endSession() {
    if (!sessionId) return;

    try {
      const response = await api.patch(`/sessions/${sessionId}/end`);
      setSessionSummary(response.data.data.summary);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to end session');
    }
  }

  return (
    <div className="page-shell">
      <div className="app-card">
        <header className="hero">
          <div>
            <h1>MoodPal MVP</h1>
            <p className="muted">
              A desktop-pet style emotional check-in prototype with React, Node.js, Python, and MongoDB.
            </p>
          </div>
          <div className="status-pill">{sessionId ? `Session: ${sessionId}` : 'Loading session...'}</div>
        </header>

        <PetCharacter mood={petMood} />
        <PetPromptBubble message={petMessage} />

        {error ? <div className="error-banner">{error}</div> : null}

        {loading ? (
          <div className="card">Loading application...</div>
        ) : (
          <>
            <TopicCard topic={topic} />
            <CameraRecorder onComplete={handleRecordingComplete} disabled={analyzing || !topic} />

            {analyzing ? <div className="card">Analyzing video...</div> : null}

            <AnalysisResultCard result={result} />
            <TaskRecommendationList tasks={result?.tasks || []} />

            <div className="button-row">
              <button className="primary-btn" onClick={fetchNextTopic} disabled={!sessionId || analyzing}>
                Next Topic
              </button>
              <button className="secondary-btn" onClick={endSession} disabled={!sessionId || analyzing}>
                Finish Session
              </button>
            </div>

            {sessionSummary ? (
              <div className="card">
                <h3 className="section-title">Session Summary</h3>
                <p>{sessionSummary}</p>
              </div>
            ) : null}

            <SessionHistory results={history} />
          </>
        )}
      </div>
    </div>
  );
}
