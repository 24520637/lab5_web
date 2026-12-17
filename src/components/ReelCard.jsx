import { useEffect, useRef, useState } from 'react';

import { fpsStatus } from './fpsStatus.js';

const visibleThreshold = 0.75;

export function ReelCard({ reel, index, count, onNavigate }) {
  const [frame, setFrame] = useState(0);
  const telemetry = reel.telemetry;
  const trace = telemetry?.verticalRecoilDeg;
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const inView = useRef(false);
  const manuallyPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [mediaMessage, setMediaMessage] = useState('');
  const [endorsements, setEndorsements] = useState(reel.endorsements);
  const [pending, setPending] = useState(false);
  const [requestError, setRequestError] = useState('');

  async function play(video) {
    setMediaMessage('');
    try {
      await video.play();
    } catch (error) {
      if (error.name !== 'AbortError' && videoRef.current === video) {
        setMediaMessage('Playback could not start. Select Play to try again.');
      }
    }
  }

  useEffect(() => {
    const card = cardRef.current;
    const video = videoRef.current;
    let frameHandle;
    const fps = 60; // Encoded frame rate of the archive media.
    function recordFrame(_now, metadata) {
      setFrame(Math.floor(metadata.mediaTime * fps + 0.0001));
      frameHandle = video.requestVideoFrameCallback(recordFrame);
    }
    if (fps && video.requestVideoFrameCallback) frameHandle = video.requestVideoFrameCallback(recordFrame);
    let observing = true;
    const syncPlayback = () => {
      if (inView.current && !document.hidden && !manuallyPaused.current) {
        void play(video);
      } else {
        video.pause();
      }
    };
    const observer = new IntersectionObserver((entries) => {
      if (!observing) return;
      const entry = entries.at(-1);
      inView.current = entry.isIntersecting && entry.intersectionRatio >= visibleThreshold;
      syncPlayback();
    }, { threshold: visibleThreshold });

    observer.observe(card);
    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      observing = false;
      if (frameHandle !== undefined) video.cancelVideoFrameCallback(frameHandle);
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      inView.current = false;
      video.pause();
    };
  }, [telemetry?.fps]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video.paused) {
      manuallyPaused.current = true;
      video.pause();
      return;
    }
    manuallyPaused.current = false;
    if (inView.current) {
      void play(video);
    } else {
      onNavigate(index);
    }
  }

  async function endorse() {
    setPending(true);
    setRequestError('');
    try {
      let voter = localStorage.getItem('petition-voter');
      if (!voter) {
        voter = crypto.randomUUID();
        localStorage.setItem('petition-voter', voter);
      }
      const response = await fetch(`/api/v2/reels/${encodeURIComponent(reel._id)}/endorse`, {
        method: 'PATCH',
        headers: { 'X-Voter-ID': voter },
      });
      if (!response.ok && response.status !== 409) throw new Error('Endorsement request failed.');
      const updated = await response.json();
      if (!Number.isSafeInteger(updated.endorsements) || updated.endorsements < 0) {
        throw new Error('Invalid count returned by server.');
      }
      setEndorsements(updated.endorsements);
      if (response.status === 409) setRequestError('This browser has already endorsed this reel.');
    } catch {
      setRequestError('Could not confirm endorsement. Reopen Reels to refresh the count.');
    } finally {
      setPending(false);
    }
  }

  return (
    <article ref={cardRef} className="reel-card" aria-labelledby={`reel-title-${reel._id}`}>
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoPath}
        muted
        playsInline
        loop
        preload="metadata"
        aria-label={reel.caption}
        onTimeUpdate={event => {
          const video = event.currentTarget;
          if (!video.requestVideoFrameCallback) setFrame(Math.floor(video.currentTime * 60));
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setMediaMessage('This video could not be loaded.')}
      />
      <header className="reel-record">
        <span>Handcam samples</span>
        <span>{index + 1} / {count}</span>
      </header>
      <div className="reel-controls">
        <div className="reel-details">
          <p>{reel.player} · {reel.source}</p>
          {trace?.length > 0 && <p className="telemetry-hud">{fpsStatus(telemetry.fps)} · Simulated trace · Frame {frame} · {telemetry.fps} fps · Vertical recoil {trace[frame % trace.length].toFixed(1)}° · Sync {telemetry.syncOffsetMs} ms</p>}
          <h2 id={`reel-title-${reel._id}`}>{reel.title}</h2>
          <p className="reel-marquee">
            <span className="reel-marquee-track">
              <span>{reel.caption}</span>
              <span aria-hidden="true">{reel.caption}</span>
            </span>
          </p>
        </div>
        <div className="reel-actions">
          <button type="button" onClick={togglePlayback}>{playing ? 'Pause' : 'Play'}</button>
          <button className="reel-endorse" type="button" onClick={endorse} disabled={pending}>
            {pending ? 'Endorsing…' : 'Endorse'}
          </button>
          <output aria-label="Endorsements">{endorsements}</output>
        </div>
        {mediaMessage && <p role="status">{mediaMessage}</p>}
        {requestError && <p role="alert">{requestError}</p>}
        <div className="reel-navigation" role="group" aria-label="Move between reels">
          <button type="button" disabled={index === 0} onClick={() => onNavigate(index - 1)}>Previous reel</button>
          <button type="button" disabled={index === count - 1} onClick={() => onNavigate(index + 1)}>Next reel</button>
        </div>
      </div>
    </article>
  );
}
