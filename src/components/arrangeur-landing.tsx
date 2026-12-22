"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { ActionForm } from "@/components/action-form";
import Iridescence from "@/components/Iridescence";
import { joinWaitlist } from "@/app/waitlist-actions";
import { StatusIcon } from "@/components/status-icon";
import { LOGO_DOT, LOGO_LETTERS, LOGO_SHADOW } from "@/components/logo-paths";

type Cutout = { src: string; l: number; b: number; w: number; z: number; d: number; delay: number };

// Affiche : les arrangeurs forment un cercle autour du bouton, placé au centre.
const MOBILE: Cutout[] = [
  { src: "/arrangeurs/a6.webp", l: -4, b: 50, w: 29, z: 1, d: 4, delay: 0.4 },
  { src: "/arrangeurs/a4.webp", l: 16, b: 60, w: 33, z: 1, d: 5, delay: 1.1 },
  { src: "/arrangeurs/a1.webp", l: 56, b: 58, w: 32, z: 1, d: 5, delay: 0.7 },
  { src: "/arrangeurs/a2.webp", l: 1, b: 32, w: 32, z: 2, d: 8, delay: 1.6 },
  { src: "/arrangeurs/a5.webp", l: 69, b: 35, w: 33, z: 2, d: 8, delay: 0.2 },
  { src: "/arrangeurs/a3.webp", l: 32, b: 36, w: 37, z: 3, d: 11, delay: 0.9 },
  { src: "/arrangeurs/a7.webp", l: -9, b: -5, w: 47, z: 4, d: 15, delay: 1.3 },
  { src: "/arrangeurs/a9.webp", l: 57, b: -5, w: 52, z: 4, d: 15, delay: 0.5 },
  { src: "/arrangeurs/a8.webp", l: 26, b: -8, w: 49, z: 5, d: 20, delay: 0 },
];
const DESKTOP: Cutout[] = [
  { src: "/arrangeurs/a6.webp", l: 12, b: 30, w: 14, z: 1, d: 5, delay: 0.4 },
  { src: "/arrangeurs/a4.webp", l: 22, b: 40, w: 17, z: 1, d: 6, delay: 1.1 },
  { src: "/arrangeurs/a2.webp", l: 17, b: 4, w: 16, z: 2, d: 9, delay: 1.6 },
  { src: "/arrangeurs/a7.webp", l: 28, b: -8, w: 22, z: 4, d: 16, delay: 1.3 },
  { src: "/arrangeurs/a3.webp", l: 38, b: 44, w: 20, z: 3, d: 12, delay: 0.9 },
  { src: "/arrangeurs/a8.webp", l: 42, b: -8, w: 21, z: 5, d: 20, delay: 0 },
  { src: "/arrangeurs/a1.webp", l: 53, b: 47, w: 16, z: 1, d: 6, delay: 0.7 },
  { src: "/arrangeurs/a5.webp", l: 64, b: 26, w: 17, z: 2, d: 9, delay: 0.2 },
  { src: "/arrangeurs/a9.webp", l: 56, b: -8, w: 25, z: 4, d: 16, delay: 0.5 },
];

const MESSAGES = [
  "30 secondes pour trouver, convaincre un artiste et vendre ta prod.",
  "Ta prod mérite mieux qu'une discussion WhatsApp.",
  "Les artistes de Côte d'Ivoire t'attendent.",
];
const STEP = 40; // ms entre deux lettres
const HOLD = 2400; // lecture
const FADE = 500; // dissolution dans le flou

/**
 * Texte qui apparaît lettre par lettre avec un flou de mouvement, puis se dissout dans le flou.
 * Le décalage de chaque lettre est géré par le CSS (et non par des minuteurs JavaScript) :
 * le texte reste fluide et visible même sur un téléphone lent.
 */
function Typewriter({ still }: { still: boolean }) {
  const [i, setI] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const msg = MESSAGES[i];

  useEffect(() => {
    if (still) return;
    const end = msg.length * STEP + 500 + HOLD;
    const a = setTimeout(() => setLeaving(true), end);
    const b = setTimeout(() => { setLeaving(false); setI((x) => (x + 1) % MESSAGES.length); }, end + FADE);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [i, still, msg]);

  const hot = msg.startsWith("30 secondes") ? "30 secondes".length : 0;
  let k = 0;
  const message = still ? MESSAGES[0] : msg;
  return (
    <p aria-hidden key={i} className={`mx-auto max-w-3xl text-balance text-[26px] font-extrabold leading-[1.12] tracking-tight transition-[filter,opacity] duration-500 md:text-4xl lg:text-5xl ${leaving ? "opacity-0 blur-lg" : "opacity-100"}`}>
      {message.split(" ").map((w, wi, all) => (
        <Fragment key={wi}>
          <span className="inline-block whitespace-nowrap">
            {[...w].map((ch) => {
              const idx = k++;
              return (
                <span key={idx} className={`inline-block ${idx < hot ? "text-lilac-300" : ""} ${still ? "" : "blur-in"}`} style={still ? undefined : { animationDelay: `${idx * STEP}ms` }}>{ch}</span>
              );
            })}
          </span>
          {wi < all.length - 1 && (k++, " ")}
        </Fragment>
      ))}
    </p>
  );
}

/** Écran de chargement : la carte du logo apparaît, l'ombre se déploie, les lettres semblent sortir de l'écran puis passent devant. */
const CARD_VIEWBOX = "-46.5 -103.5 560 250";
function Splash({ exiting }: { exiting: boolean }) {
  return (
    <div aria-hidden={exiting} role="status" aria-label="Chargement" className={`fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-night-950 ${exiting ? "ld-exit pointer-events-none" : ""}`}>
      <div className="absolute size-[70vmin] rounded-full bg-violet-500/30 blur-3xl" aria-hidden />
      <div className="absolute inset-0" aria-hidden><div className="fx-grain h-full w-full" /></div>
      <div className="ld-wrap relative aspect-[560/250] w-[min(78vw,440px)]">
        <div className="ld-card squircle absolute inset-0 overflow-hidden bg-mist-100 [--sq-r:2rem]">
          <svg viewBox={CARD_VIEWBOX} className="absolute inset-0 block h-full w-full" aria-hidden>
            <path className="ld-shadow" d={LOGO_SHADOW} fill="#190b2e" />
          </svg>
        </div>
        <svg viewBox={CARD_VIEWBOX} className="ld-letters-svg absolute inset-0 block h-full w-full overflow-visible" role="img" aria-label="trouvetaprod">
          <g className="ld-letters" fill="#8b4ae3">
            {LOGO_LETTERS.map((l) => <path key={l.transform} transform={l.transform} d={l.d} />)}
            <circle cx={LOGO_DOT.cx} cy={LOGO_DOT.cy} r={LOGO_DOT.r} />
          </g>
        </svg>
      </div>
    </div>
  );
}

const ALL_IMAGES = [...new Set([...MOBILE, ...DESKTOP].map((c) => c.src))];
const MIN_SPLASH = 2200; // le temps de voir l'animation du logo
const MAX_SPLASH = 6000; // on n'attend jamais plus, même si une image traîne

/** Page d'accueil des arrangeurs : un seul écran, sans défilement, façon affiche. */
export function ArrangeurLanding(_props: { loggedIn: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const [calm, setCalm] = useState(false);
  const [wide, setWide] = useState(false);
  const [popped, setPopped] = useState<number | null>(null);
  const [join, setJoin] = useState(false);
  const [phase, setPhase] = useState<"loading" | "exit" | "done">("loading");

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wd = window.matchMedia("(min-width: 768px) and (orientation: landscape)");
    const set = () => { setCalm(rm.matches); setWide(wd.matches); };
    set();
    rm.addEventListener("change", set);
    wd.addEventListener("change", set);
    return () => { rm.removeEventListener("change", set); wd.removeEventListener("change", set); };
  }, []);

  // Le logo sert de loader : on attend que les photos soient chargées (au moins MIN_SPLASH), puis il passe au premier plan.
  useEffect(() => {
    const t0 = performance.now();
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const loads = ALL_IMAGES.map((src) => new Promise<void>((ok) => {
      const img = new Image();
      img.onload = img.onerror = () => ok();
      img.src = src;
    }));
    const cap = new Promise<void>((ok) => timers.push(setTimeout(ok, MAX_SPLASH)));
    Promise.race([Promise.all(loads), cap]).then(() => {
      if (!alive) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const wait = Math.max(0, (reduced ? 300 : MIN_SPLASH) - (performance.now() - t0));
      timers.push(setTimeout(() => {
        setPhase("exit");
        timers.push(setTimeout(() => setPhase("done"), reduced ? 300 : 1000));
      }, wait));
    });
    return () => { alive = false; timers.forEach(clearTimeout); };
  }, []);

  // Parallaxe : chaque personnage se décale selon sa profondeur quand le doigt ou la souris bouge.
  function move(e: React.PointerEvent) {
    if (calm || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    stage.current.style.setProperty("--px", String(((e.clientX - r.left) / r.width - 0.5) * 2));
    stage.current.style.setProperty("--py", String(((e.clientY - r.top) / r.height - 0.5) * 2));
  }

  const cutouts = wide ? DESKTOP : MOBILE;
  const on = phase !== "loading"; // la page apparaît quand le logo passe au premier plan
  return (
    <div data-on={on} className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-night-950 text-mist-100" onPointerMove={move}>
      {/* Fond animé (Iridescence, React Bits), monté seulement une fois le chargement fini pour ne pas ralentir le logo */}
      <div aria-hidden className="fx-mesh-horizon absolute inset-0" />
      {on && (
        <div aria-hidden className="rise absolute inset-0 opacity-90">
          <Iridescence color="#7a3df0" speed={0.55} amplitude={0.16} brightness={0.85} contrast={1.15} saturation={0.9}
            stir={0.7} sheen={0.35} grain={0.08} fade={0.15} paused={calm} resolution={wide ? 0.6 : 0.4} detail={wide ? 8 : 5} />
        </div>
      )}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-night-950/75 via-night-950/10 to-night-950/85" />
      <div aria-hidden className="absolute inset-0"><div className="fx-grain h-full w-full" /></div>

      <header className="rise relative z-10 flex items-start justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-8 md:pt-6">
        <span className="squircle block overflow-hidden bg-mist-100 [--sq-r:1.6rem]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-c-empile.svg" alt="trouvetaprod" className="block h-[4.5rem] w-auto md:h-24" />
        </span>
        <Link href="/connexion?next=/devenir-arrangeur" className="flex min-h-11 items-center px-2 text-sm font-semibold text-mist-100/90 md:text-base">
          Se connecter
        </Link>
      </header>

      <div className="relative z-10 min-h-[8.6rem] px-5 pt-3 text-center md:min-h-[9.2rem] md:pt-0">
        <p className="t-micro rise mb-2 flex items-center justify-center gap-2" style={{ animationDelay: "0.15s" }}>
          <span aria-hidden className="flex h-3 w-5 overflow-hidden rounded-[2px]">
            <i className="flex-1 bg-[#f77f00]" /><i className="flex-1 bg-white" /><i className="flex-1 bg-[#009e60]" />
          </span>
          Arrangeurs de Côte d&apos;Ivoire
        </p>
        <h1 className="sr-only">Tu as 30 secondes pour trouver un artiste pour ta prod et la vendre.</h1>
        {on && <Typewriter still={calm} />}
      </div>

      {/* Affiche : les arrangeurs */}
      <div className="relative z-10 flex min-h-0 flex-1 justify-center overflow-hidden">
        <div ref={stage} className="relative h-full max-w-full" style={{ aspectRatio: wide ? "16 / 9" : "3 / 4", ["--px" as string]: 0, ["--py" as string]: 0 }}>
          <div aria-hidden className="absolute inset-x-[10%] inset-y-[18%] rounded-full bg-violet-500/35 blur-3xl" />
          {cutouts.map((c, i) => (
            <div key={c.src} className="absolute" style={{
              left: `${c.l}%`, bottom: `${c.b}%`, width: `${c.w}%`, zIndex: c.z,
              transform: `translate3d(calc(var(--px) * ${c.d}px * -1), calc(var(--py) * ${c.d * 0.6}px * -1), 0)`,
              transition: "transform 0.25s ease-out",
            }}>
              <div className="pop-in" style={{ animationDelay: `${0.15 + i * 0.09}s` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.src} alt="" draggable={false} onPointerDown={() => { setPopped(i); setTimeout(() => setPopped(null), 350); }}
                  className={`cutout block h-auto w-full select-none ${calm ? "" : "motion-safe:animate-[float_6s_ease-in-out_infinite]"} ${popped === i ? "scale-105" : "scale-100"} transition-transform duration-300`}
                  style={{ animationDelay: `${c.delay}s` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <footer className="rise relative z-10 mx-auto w-full max-w-md space-y-2 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 text-center" style={{ animationDelay: "0.9s" }}>
        <button type="button" onClick={() => setJoin(true)}
          className="squircle flex h-12 w-full items-center justify-center bg-lilac-300 [--sq-r:1.4rem] text-[16px] font-extrabold text-night-950 transition-transform active:scale-[0.98] md:h-14 md:text-lg">
          Réserver ma place
        </button>
        <p className="text-[13px] text-mist-100/70 md:text-sm">
          Tu cherches des instrus ? <Link href="/" className="underline">Écouter les prods</Link>
        </p>
      </footer>

      {join && <JoinSheet onClose={() => setJoin(false)} />}

      {phase !== "done" && <Splash exiting={phase === "exit"} />}
    </div>
  );
}

/** Fenêtre d'inscription à la liste d'attente (nom + e-mail). */
function JoinSheet({ onClose }: { onClose: () => void }) {
  const [done, setDone] = useState<string | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const field = "squircle h-12 w-full bg-white/10 px-4 text-[16px] text-mist-100 outline-none placeholder:text-mist-100/40 focus:ring-2 focus:ring-lilac-300 [--sq-r:1rem]";
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm md:items-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Liste d'attente">
      <div className="squircle pop-in w-full max-w-md bg-night-950 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-mist-100 [--sq-r:1.75rem]" onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div className="space-y-4 py-4 text-center">
            <div className="flex justify-center"><StatusIcon kind="ok" size={48} /></div>
            <p className="text-2xl font-extrabold">C&apos;est noté</p>
            <p className="text-[15px] text-mist-100/80">{done}</p>
            <button type="button" onClick={onClose} className="squircle h-12 w-full bg-lilac-300 [--sq-r:1.4rem] font-extrabold text-night-950">Fermer</button>
          </div>
        ) : (
          <>
            <p className="text-2xl font-extrabold leading-tight">Rejoins les premiers arrangeurs</p>
            <p className="mb-4 mt-1 text-[14px] text-mist-100/70">Laisse ton nom et ton e-mail. Certains inscrits seront invités à tester en avant-première.</p>
            <ActionForm
              action={async (s, f) => { const r = await joinWaitlist(s, f); if (r.ok) setDone(r.ok); return r; }}
              submit="Réserver ma place"
              className="space-y-3"
            >
              <input name="name" required minLength={2} maxLength={60} autoComplete="name" placeholder="Ton nom" className={field} />
              <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="Ton e-mail" className={field} />
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              <label className="flex items-start gap-2 text-[13px] text-mist-100/70">
                <input type="checkbox" name="consent" required className="mt-0.5 size-4 accent-[#C9B3F5]" />
                J&apos;accepte d&apos;être recontacté(e) par e-mail à propos de TrouveTaprod.
              </label>
            </ActionForm>
          </>
        )}
      </div>
    </div>
  );
}
