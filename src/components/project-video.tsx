"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ProjectArt } from "./project-art";

type ProjectVideoProps = {
  youtubeId: string;
  youtubeStart: number;
  youtubeWatchUrl: string;
  videoSource?: string;
  videoAspectRatio?: string;
  showYouTubeFallback?: boolean;
  detail?: boolean;
};

const title = "Blockchain-based cardiac monitoring project demo";
const fullscreenControlsTimeout = 3000;

export function ProjectVideo({
  youtubeId,
  youtubeStart,
  youtubeWatchUrl,
  videoSource,
  videoAspectRatio,
  showYouTubeFallback = true,
  detail = false,
}: ProjectVideoProps) {
  return (
    <div className={detail ? "project-video project-video--detail" : "project-video"}>
      {videoSource ? (
        <HostedVideo key={videoSource} source={videoSource} aspectRatio={videoAspectRatio} detail={detail} />
      ) : (
        <YouTubeVideo id={youtubeId} start={youtubeStart} detail={detail} />
      )}

      {showYouTubeFallback && (
        <p>
          Having issues?{" "}
          <a className="video-fallback text-link" href={youtubeWatchUrl}>Watch on YouTube</a>
        </p>
      )}
    </div>
  );
}

function YouTubeVideo({ id, start, detail }: { id: string; start: number; detail: boolean }) {
  const [showPlayer, setShowPlayer] = useState(false);

  return (
    <div className="video-frame">
      <VideoTitleBar />
      <div className="video-panel">
        {showPlayer ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?start=${start}&autoplay=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <VideoPoster onPlay={() => setShowPlayer(true)} detail={detail} />
        )}
      </div>
    </div>
  );
}

function VideoTitleBar() {
  return (
    <div className="video-titlebar">
      <span className="video-window-dots" aria-hidden="true">
        <span /><span /><span />
      </span>
      <span>Project Demo</span>
    </div>
  );
}

function VideoPoster({ onPlay, detail }: { onPlay: () => void; detail: boolean }) {
  return (
    <>
      {detail ? (
        <div className="detail-video-trace" aria-hidden="true"><ProjectArt kind="pulse" /><ProjectArt kind="pulse" /></div>
      ) : <ProjectArt kind="pulse" />}
      <button className="video-play" type="button" aria-label="Play the cardiac monitoring demo" onClick={onPlay}>
        <VideoIcon name="play" />
      </button>
    </>
  );
}

function HostedVideo({ source, aspectRatio, detail }: { source: string; aspectRatio?: string; detail: boolean }) {
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [measuredAspectRatio, setMeasuredAspectRatio] = useState<string>();
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenAvailable, setFullscreenAvailable] = useState(false);
  const [fullscreenControlsVisible, setFullscreenControlsVisible] = useState(true);
  const [playback, setPlayback] = useState({ paused: true, muted: false, time: 0, duration: 0 });
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);

  const attachFrame = useCallback((element: HTMLDivElement | null) => {
    frame.current = element;
    if (element) setFullscreenAvailable(document.fullscreenEnabled);
  }, []);

  useEffect(() => {
    const player = frame.current;
    if (!fullscreenAvailable || !player) return;

    let hideTimer: number | undefined;
    let wasFullscreen = false;

    function showFullscreenControls() {
      if (document.fullscreenElement !== player) return;

      window.clearTimeout(hideTimer);
      setFullscreenControlsVisible(true);
      hideTimer = window.setTimeout(() => setFullscreenControlsVisible(false), fullscreenControlsTimeout);
    }

    const updateFullscreen = () => {
      const isFullscreen = document.fullscreenElement === player;
      if (isFullscreen === wasFullscreen) return;
      wasFullscreen = isFullscreen;
      setFullscreen(isFullscreen);

      if (isFullscreen) {
        showFullscreenControls();
      } else {
        window.clearTimeout(hideTimer);
      }
    };

    const activityEvents = ["pointermove", "pointerdown", "keydown"];
    document.addEventListener("fullscreenchange", updateFullscreen);
    for (const event of activityEvents) player.addEventListener(event, showFullscreenControls);

    return () => {
      window.clearTimeout(hideTimer);
      document.removeEventListener("fullscreenchange", updateFullscreen);
      for (const event of activityEvents) player.removeEventListener(event, showFullscreenControls);
    };
  }, [fullscreenAvailable]);

  function updateVideoDimensions() {
    if (aspectRatio) return;
    const media = video.current;
    if (media?.videoWidth && media.videoHeight) {
      setMeasuredAspectRatio(`${media.videoWidth} / ${media.videoHeight}`);
    }
  }

  function updatePlayback() {
    const media = video.current;
    if (!media) return;

    setPlayback({
      paused: media.paused,
      muted: media.muted,
      time: media.currentTime,
      duration: Number.isFinite(media.duration) ? media.duration : 0,
    });
  }

  async function togglePlayback() {
    const media = video.current;
    if (!media) return;

    if (!media.paused) {
      media.pause();
      return;
    }

    setStarted(true);
    try {
      await media.play();
    } catch (error) {
      // Pausing can cancel a play request before the first frame is ready.
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setFailed(true);
      }
    }
  }

  function playFromPoster() {
    void togglePlayback();
    playButton.current?.focus({ preventScroll: true });
  }

  function toggleMute() {
    const media = video.current;
    if (media) media.muted = !media.muted;
  }

  async function toggleFullscreen() {
    const player = frame.current;
    if (!player) return;

    try {
      if (document.fullscreenElement === player) {
        await document.exitFullscreen();
      } else {
        await player.requestFullscreen();
      }
    } catch {
      // Fullscreen may be unavailable in an embedded preview.
    }
  }

  function seek(seconds: number) {
    const media = video.current;
    if (media) media.currentTime = seconds;
  }

  const duration = started ? playback.duration : 0;
  const currentTime = Math.min(playback.time, duration);
  const progress = duration ? currentTime / duration * 100 : 0;

  return (
    <div className="video-frame" ref={attachFrame}>
      <VideoTitleBar />
      <div className="video-panel" style={{ "--hosted-video-ratio": aspectRatio ?? measuredAspectRatio } as CSSProperties}>
        <video
          className="hosted-video"
          ref={video}
          src={source}
          aria-label={title}
          preload="none"
          playsInline
          hidden={!started || failed}
          onLoadedMetadata={updateVideoDimensions}
          onResize={updateVideoDimensions}
          onPlay={updatePlayback}
          onPause={updatePlayback}
          onEnded={updatePlayback}
          onTimeUpdate={updatePlayback}
          onDurationChange={updatePlayback}
          onVolumeChange={updatePlayback}
          onError={() => setFailed(true)}
        />
        {failed ? (
          <>
            <ProjectArt kind="pulse" />
            <p className="video-caption" role="status">Video unavailable here. Watch it on YouTube below.</p>
          </>
        ) : !started && <VideoPoster onPlay={playFromPoster} detail={detail} />}
      </div>
      {!failed && (
        <div className="video-controls" role="group" aria-label="Video controls"
          data-idle={fullscreen && !playback.paused && !fullscreenControlsVisible ? "" : undefined}>
          <button ref={playButton} className="video-control video-toggle" type="button" onClick={togglePlayback}
            aria-label={playback.paused ? "Play" : "Pause"}>
            <VideoIcon name={playback.paused ? "playCircle" : "pauseCircle"} />
          </button>
          <input
            className="video-seek"
            type="range"
            aria-label="Seek video"
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
            min="0"
            max={duration || 1}
            step="0.1"
            value={currentTime}
            style={{ "--seek-progress": `${progress}%` } as CSSProperties}
            disabled={!duration}
            onChange={(event) => seek(event.target.valueAsNumber)}
          />
          <span className="video-time" aria-hidden="true">
            {formatTime(currentTime)}{duration > 0 && <span> / {formatTime(duration)}</span>}
          </span>
          <button className="video-control" type="button" onClick={toggleMute}
            aria-label={playback.muted ? "Unmute" : "Mute"}>
            <VideoIcon name={playback.muted ? "muted" : "volume"} />
          </button>
          {fullscreenAvailable && (
            <button className="video-control" type="button" onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit full screen" : "Full screen"}>
              <VideoIcon name={fullscreen ? "exitFullscreen" : "fullscreen"} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const iconPaths = {
  play: "M8 5.5v13l10-6.5z",
  playCircle: "M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0ZM10 8.5l5 3.5-5 3.5z",
  pauseCircle: "M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0ZM10 8v8m4-8v8",
  volume: "M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6m2.8-8.8a8 8 0 0 1 0 11.6",
  muted: "M11 5 6 9H3v6h3l5 4zm5 5 4 4m0-4-4 4",
  fullscreen: "M9 4H4v5m11-5h5v5m0 6v5h-5m-6 0H4v-5",
  exitFullscreen: "M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4",
};

function VideoIcon({ name }: { name: keyof typeof iconPaths }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={name === "play" ? "currentColor" : "none"}
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={iconPaths[name]} />
    </svg>
  );
}

function formatTime(seconds: number) {
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, "0")}`;
}
