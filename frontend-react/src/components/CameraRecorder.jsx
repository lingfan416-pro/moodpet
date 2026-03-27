import { useEffect, useRef, useState } from 'react';

export default function CameraRecorder({ onComplete, disabled }) {
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  const [recording, setRecording] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      stopTracks();
    };
  }, []);

  async function setupStream() {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    streamRef.current = stream;
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
    return stream;
  }

  function stopTracks() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  async function startRecording() {
    try {
      setError('');
      const stream = streamRef.current || (await setupStream());

      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        await onComplete(blob);
      };

      recorder.start();
      setRecording(true);
    } catch (err) {
      setError(err.message || 'Failed to start recording');
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  }

  return (
    <div className="card">
      <h3 className="section-title">Record your response</h3>
      <video className="camera-preview" ref={videoRef} autoPlay muted playsInline />
      {error ? <p className="error-text">{error}</p> : null}
      <div className="button-row">
        <button className="primary-btn" disabled={disabled || recording} onClick={startRecording}>
          Start Recording
        </button>
        <button className="secondary-btn" disabled={disabled || !recording} onClick={stopRecording}>
          Stop Recording
        </button>
      </div>
    </div>
  );
}
