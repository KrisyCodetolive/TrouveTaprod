"use client";

import { useEffect, useRef, useState } from "react";
import { VolumeOff, VolumeUp } from "react-iconly";

// Les 16 premières secondes sont déjà retirées du MP3. Le spectre précalculé
// (32 bandes, 20 images/s) évite un AudioContext suspendu sur mobile.
export function LandingSound({ ready, calm }: { ready: boolean; calm: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const song = audio.current!;
    if (!ready) return;
    song.volume = 0.52;
    void song.play().catch(() => {});
    return () => song.pause();
  }, [ready]);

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
      <div ref={bars} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[16%] flex h-[36%] items-center justify-between">
        {Array.from({ length: 96 }, (_, i) => (
          <i key={i} className="h-full w-[0.54%] rounded-full bg-gradient-to-b from-lilac-300/20 via-white/55 to-lilac-300/10 transition-transform duration-100"
            style={{ transform: `scaleY(${(0.13 + 0.34 * Math.sin(i * 2.31) ** 2).toFixed(3)})` }} />
        ))}
      </div>
      <button type="button" disabled={failed} aria-pressed={playing}
        onClick={() => {
          const song = audio.current!;
          if (song.paused) void song.play().catch(() => setFailed(Boolean(song.error)));
          else song.pause();
        }}
        className="absolute right-[8.15rem] top-[max(0.9rem,env(safe-area-inset-top))] z-30 flex min-h-10 items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3 text-xs font-semibold backdrop-blur-md md:right-8 md:top-20">
        {playing ? <VolumeUp size={18} /> : <VolumeOff size={18} />}
        <span className="max-md:sr-only">{failed ? "Son indisponible" : playing ? "Couper le son" : "Activer le son"}</span>
      </button>
    </>
  );
}
