"use client";

import { useEffect, useRef, useState } from "react";
import { VolumeOff, VolumeUp } from "react-iconly";

// Les 16 premières secondes sont déjà retirées du MP3. Le spectre précalculé
// (32 bandes, 20 images/s) évite un AudioContext suspendu sur mobile.
export function LandingSound({ calm }: { calm: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const bars = useRef<HTMLSpanElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (calm) return;
    const song = audio.current!;
    const nodes = Array.from(bars.current!.children) as HTMLElement[];
    const controller = new AbortController();
    let data: Uint8Array | undefined;
    fetch("/arrangeurs/j-haine.bin", { signal: controller.signal })
      .then(res => res.ok ? res.arrayBuffer() : Promise.reject())
      .then(buffer => { data = new Uint8Array(buffer); })
      .catch(() => {});
    const timer = window.setInterval(() => {
      if (song.paused || !data || document.hidden) return;
      const start = Math.floor(song.currentTime * 20) * 32;
      nodes.forEach((bar, i) => {
        const magnitude = data![start + Math.floor(Math.abs(i - 47.5) * 32 / 48)] ?? 0;
        bar.style.transform = `scaleY(${0.08 + magnitude / 280})`;
      });
    }, 50);
    return () => { clearInterval(timer); controller.abort(); };
  }, [calm]);

  return (
    <>
      <audio ref={audio} loop preload="metadata" src="/arrangeurs/j-haine.mp3"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
      <button type="button" className="arr-wave" disabled={failed} aria-pressed={playing}
        aria-label={failed ? "Son indisponible" : playing ? "Couper le son" : "Activer le son"}
        onPointerMove={event => {
          if (event.pointerType !== "mouse" || !badge.current) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const x = event.clientX - bounds.left;
          badge.current.style.left = `${x + (x > bounds.width - 66 ? -48 : 16)}px`;
          badge.current.style.top = `${event.clientY - bounds.top + 8}px`;
        }}
        onClick={() => {
          const song = audio.current!;
          if (!song.paused) return song.pause();
          song.volume = 0.52;
          void song.play().catch(() => setFailed(Boolean(song.error)));
        }}>
        <span ref={bars} aria-hidden className="absolute inset-0 flex items-center justify-between">
          {Array.from({ length: 96 }, (_, i) => (
            <i key={i} className="h-full w-[0.54%] rounded-full bg-gradient-to-b from-lilac-300/20 via-white/55 to-lilac-300/10 transition-transform duration-100"
              style={{ transform: `scaleY(${(0.13 + 0.34 * Math.sin(i * 2.31) ** 2).toFixed(3)})` }} />
          ))}
        </span>
        <span ref={badge} aria-hidden className="arr-volume">
          {playing ? <VolumeUp size={19} /> : <VolumeOff size={19} />}
        </span>
      </button>
    </>
  );
}
