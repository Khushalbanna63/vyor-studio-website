import React, { useEffect, useRef, useState } from "react";

interface FadingVideoProps {
  src: string;
  className?: string;
  style?: React.CSSProperties;
  poster?: string;
  /**
   * Play the clip ONE time per visit, then hold the final frame (e.g. a flower that
   * blooms once). With a sessionKey, returning to the page in the same visit shows the
   * finished state straight away instead of replaying.
   */
  playOnce?: boolean;
  sessionKey?: string;
  /** Loop continuously (ignored when playOnce is set). */
  loop?: boolean;
  /** Above-the-fold video: preload eagerly. Others load only metadata until visible. */
  priority?: boolean;
  onFinished?: () => void;
}

// Visitors on data-saver, very slow networks or with reduced motion get a still frame.
function shouldSkipAutoplay(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  const saveData = nav.connection?.saveData === true;
  const slow = ["slow-2g", "2g"].includes(nav.connection?.effectiveType ?? "");
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return saveData || slow || !!reduced;
}

function readFlag(key?: string): boolean {
  if (!key) return false;
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeFlag(key?: string) {
  if (!key) return;
  try {
    sessionStorage.setItem(key, "1");
  } catch {
    // storage blocked: the clip may replay on the next page view, which is harmless
  }
}

export const FadingVideo: React.FC<FadingVideoProps> = ({
  src,
  className = "",
  style = {},
  poster,
  playOnce = false,
  sessionKey,
  loop = true,
  priority = false,
  onFinished,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [skipAutoplay] = useState(shouldSkipAutoplay);
  // Already played during this visit? Then start on the final frame.
  const [alreadyPlayed] = useState(() => playOnce && readFlag(sessionKey));
  const [finished, setFinished] = useState(false);
  const [visible, setVisible] = useState(false);
  const finishedRef = useRef(false);

  const shouldLoop = !playOnce && loop;
  const holdFinalFrame = playOnce && (alreadyPlayed || skipAutoplay);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const markFinished = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setFinished(true);
      writeFlag(sessionKey);
      onFinished?.();
    };

    // Jump straight to the last (fully bloomed) frame and stay there.
    const showFinalFrame = () => {
      if (!isFinite(video.duration) || video.duration <= 0) return;
      const canSeek = video.seekable.length > 0 && video.seekable.end(0) >= video.duration - 0.2;
      if (canSeek) {
        video.pause();
        video.currentTime = Math.max(0, video.duration - 0.05);
        markFinished();
      } else {
        // Server without range support: fast-forward silently to the end instead
        video.playbackRate = 16;
        video.play().catch(() => markFinished());
      }
    };

    const reveal = () => setVisible(true);
    video.addEventListener("loadeddata", reveal);
    video.addEventListener("playing", reveal);
    video.addEventListener("seeked", reveal);

    const tryPlay = () => {
      if (finishedRef.current || holdFinalFrame || skipAutoplay || video.ended) return;
      video.play().catch(() => {
        /* autoplay blocked until the first gesture: handled below */
      });
    };

    if (holdFinalFrame) {
      if (video.readyState >= 1) showFinalFrame();
      else video.addEventListener("loadedmetadata", showFinalFrame, { once: true });
    } else if (skipAutoplay) {
      // Looping clip for reduced-motion visitors: show a single still frame
      const still = () => (video.currentTime = Math.min(1, (video.duration || 2) / 2));
      if (video.readyState >= 1) still();
      else video.addEventListener("loadedmetadata", still, { once: true });
    } else {
      tryPlay();
    }

    const onEnded = () => {
      if (playOnce) {
        // An ended video keeps showing its last frame. Just make sure it never restarts.
        video.pause();
        video.playbackRate = 1;
        markFinished();
      }
    };
    video.addEventListener("ended", onEnded);

    // Some browsers block autoplay until the visitor interacts
    const onGesture = () => {
      if (video.paused && !finishedRef.current) tryPlay();
    };
    window.addEventListener("pointerdown", onGesture, { once: true });
    window.addEventListener("touchstart", onGesture, { once: true, passive: true });

    // Pause looping clips while off-screen to save battery. Play-once clips keep playing
    // their single run and are never restarted.
    const observer =
      shouldLoop && "IntersectionObserver" in window
        ? new IntersectionObserver(
            ([entry]) => {
              if (entry.isIntersecting) tryPlay();
              else video.pause();
            },
            { threshold: 0.05 }
          )
        : null;
    observer?.observe(video);

    return () => {
      observer?.disconnect();
      video.removeEventListener("loadeddata", reveal);
      video.removeEventListener("playing", reveal);
      video.removeEventListener("seeked", reveal);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("loadedmetadata", showFinalFrame);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("touchstart", onGesture);
    };
  }, [src, playOnce, sessionKey, shouldLoop, holdFinalFrame, skipAutoplay, onFinished]);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      autoPlay={!holdFinalFrame && !skipAutoplay}
      muted
      loop={shouldLoop && !skipAutoplay}
      playsInline
      aria-hidden="true"
      disablePictureInPicture
      data-finished={finished || undefined}
      preload={priority || holdFinalFrame || skipAutoplay ? "auto" : "metadata"}
      className={`pointer-events-none transition-[opacity,transform] ease-out ${
        visible ? "opacity-100" : "opacity-0"
      } ${
        // Opacity fade only: the old 20s zoom-in made the video overflow its section
        // and re-rendered a full-screen filtered video every frame, causing scroll jank.
        "duration-1000"
      } ${className}`}
      style={style}
    />
  );
};
