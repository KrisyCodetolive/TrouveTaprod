"use client";

import { useEffect, useRef, useState } from "react";
import { VolumeOff, VolumeUp } from "react-iconly";

// Les 16 premières secondes sont déjà retirées du MP3. Le spectre précalculé
// (32 bandes, 20 images/s) évite un AudioContext suspendu sur mobile.
export function LandingSound({ calm, ready }: { calm: boolean; ready: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const bars = useRef<HTMLSpanElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const [audible, setAudible] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const song = audio.current!;
    song.muted = true;
    song.volume = 0.52;
    // Certains navigateurs bloquent même la lecture muette.
    void song.play().catch(() => {});
    return () => song.pause();
  }, [ready]);

  useEffect(() => {
    if (calm || !ready) return;
    const song = audio.current!;
    const nodes = Array.from(bars.current!.children) as HTMLElement[];
    const controller = new AbortController();
    let data: Uint8Array | undefined;
    fetch("/arrangeurs/j-haine.bin", { signal: controller.signal })
      .then(res => res.ok ? res.arrayBuffer() : Promise.reject())
      .then(buffer => { data = new Uint8Array(buffer); })
      .catch(() => {});
    const origin = performance.now();
    const timer = window.setInterval(() => {
      if (!data || document.hidden) return;
      const seconds = song.paused ? (performance.now() - origin) / 1000 : song.currentTime;
      const start = Math.floor(seconds * 20) * 32 % data.length;
      nodes.forEach((bar, i) => {
        const magnitude = data![start + Math.floor(Math.abs(i - 47.5) * 32 / 48)] ?? 0;
        bar.style.transform = `scaleY(${0.08 + magnitude / 280})`;
      });
    }, 50);
    return () => { clearInterval(timer); controller.abort(); };
  }, [calm, ready]);

  return (
    <>
      <audio ref={audio} loop muted preload="metadata" src="/arrangeurs/j-haine.mp3"
        onPlaying={() => setAudible(!audio.current!.muted)} onPause={() => setAudible(false)} onError={() => setFailed(true)} />
      <button type="button" className="arr-wave" disabled={failed} aria-pressed={audible}
        aria-label={failed ? "Son indisponible" : audible ? "Couper le son" : "Activer le son"}
        onPointerMove={event => {
          if (event.pointerType !== "mouse" || !badge.current) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const x = event.clientX - bounds.left;
          badge.current.style.left = `${x + (x > bounds.width - 66 ? -48 : 16)}px`;
          badge.current.style.top = `${event.clientY - bounds.top + 8}px`;
        }}
        onClick={() => {
          const song = audio.current!;
          if (!song.paused && !song.muted) {
            song.muted = true;
            setAudible(false);
            return;
          }
          song.muted = false;
          void song.play().then(() => setAudible(!song.muted)).catch(() => {
            song.muted = true;
            setAudible(false);
            setFailed(Boolean(song.error));
          });
        }}>
        <span ref={bars} aria-hidden className="absolute inset-0 flex items-center justify-between">
          {Array.from({ length: 96 }, (_, i) => (
            <i key={i} className="h-full w-[0.48%] rounded-full bg-lilac-300 transition-transform duration-100"
              style={{ transform: `scaleY(${(0.13 + 0.34 * Math.sin(i * 2.31) ** 2).toFixed(3)})` }} />
          ))}
        </span>
        <span className="sound-label" aria-hidden>
          {audible ? <VolumeUp size={18} /> : <VolumeOff size={18} />}
          {failed ? "Son indisponible" : audible ? "Couper le son" : "Activer le son"}
        </span>
        <span ref={badge} aria-hidden className="arr-volume">
          {audible ? <VolumeUp size={19} /> : <VolumeOff size={19} />}
        </span>
      </button>
    </>
  );
}
