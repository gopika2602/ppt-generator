import { useCallback, useEffect, useRef, useState } from 'react';

type Flake = { x: number; y: number; radius: number; speed: number; drift: number; phase: number; alpha: number; blur: number };
const CLEAN_CYCLE = 30_000;
const SWEEP_AT = 18_000;

function Snowfall({ onFlakeLand }: { onFlakeLand: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !context) return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motionQuery.matches;
    const flakes: Flake[] = Array.from({ length: reduced ? 18 : 72 }, () => ({
      x: Math.random(), y: Math.random(), radius: .7 + Math.random() * 2.1,
      speed: .00045 + Math.random() * .00105, drift: .00012 + Math.random() * .00032,
      phase: Math.random() * Math.PI * 2, alpha: .22 + Math.random() * .56, blur: Math.random() > .72 ? 1.2 : 0,
    }));
    let width = 0, height = 0, frame = 0, lastDraw = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (now: number) => {
      if (document.visibilityState !== 'visible') return;
      if (now - lastDraw < (reduced ? 1000 : 33)) { frame = window.requestAnimationFrame(draw); return; }
      const delta = Math.min(50, lastDraw ? now - lastDraw : 16); lastDraw = now;
      context.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        if (!reduced) {
          flake.y += flake.speed * delta;
          flake.phase += .0012 * delta;
          flake.x += Math.sin(flake.phase) * flake.drift * delta;
          if (flake.y > 1.02) { flake.y = -.025; flake.x = Math.random(); onFlakeLand(); }
          if (flake.x < -.02) flake.x = 1.02;
          if (flake.x > 1.02) flake.x = -.02;
        }
        const depthScale = .55 + flake.radius / 5;
        context.beginPath(); context.fillStyle = `rgba(244,249,255,${flake.alpha})`;
        context.shadowColor = '#d7eaff'; context.shadowBlur = flake.blur ? 6 : 1;
        context.arc(flake.x * width, flake.y * height, flake.radius * depthScale, 0, Math.PI * 2); context.fill();
      }
      context.shadowBlur = 0;
      frame = window.requestAnimationFrame(draw);
    };
    const onVisibility = () => {
      window.cancelAnimationFrame(frame);
      if (document.visibilityState === 'visible') { lastDraw = 0; frame = window.requestAnimationFrame(draw); }
    };
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      flakes.forEach(flake => { flake.speed = reduced ? 0 : .00045 + Math.random() * .00105; });
    };
    resize(); frame = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    motionQuery.addEventListener('change', onMotionChange);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVisibility); motionQuery.removeEventListener('change', onMotionChange); };
  }, [onFlakeLand]);

  return <canvas className="winter-snowfall" aria-hidden="true" />;
}

function Santa() {
  return <div className="winter-santa" aria-hidden="true">
    <svg viewBox="0 0 150 180" role="presentation">
      <ellipse cx="74" cy="170" rx="39" ry="7" fill="#101a3a" opacity=".35"/>
      <g className="santa-walker">
        <path d="m48 119-7 38h18l12-32m15-5 18 36h18l-17-49" fill="#342644" stroke="#e8d9ff" strokeWidth="3"/>
        <path d="M42 152h23v8q-8 8-27 2Zm43 0h25l12 7q-9 9-29 2Z" fill="#302644" stroke="#e8d9ff" strokeWidth="2"/>
        <path d="m36 76 17-14 34 3 21 14 8 51q-34 23-82 1l-7-35Z" fill="#b52145" stroke="#ffd6dc" strokeWidth="4"/>
        <path d="m51 64 18 25 17-24 12 9-7 62-26 2-24-4-4-61Z" fill="#e62e50"/>
        <path d="m39 77-16 34 12 8 20-26m50-4 18 23-9 11-25-17" fill="#c12749" stroke="#ffe3e7" strokeWidth="9" strokeLinecap="round"/>
        <circle cx="70" cy="101" r="4" fill="#f7d57f"/><circle cx="71" cy="116" r="4" fill="#f7d57f"/>
        <path d="M54 63q-4-26 18-32 27-3 31 29l-13 17-32-2Z" fill="#f4c9ad"/>
        <path d="M52 59q-2-34 32-37 20 5 21 34-27-12-53 3Z" fill="#c9284b" stroke="#ffe9ed" strokeWidth="6"/>
        <path d="M76 20q-2-16 10-15 13 2 8 18" fill="#df304f"/><circle cx="91" cy="10" r="9" fill="#fff5f5"/>
        <path d="M58 62q-2 22 19 27 21-7 25-26-2 38-25 45-22-8-19-46Z" fill="#fff0e8"/>
        <circle cx="67" cy="56" r="2.4" fill="#302234"/><circle cx="88" cy="55" r="2.4" fill="#302234"/>
        <path d="M70 65q8 6 16 0" fill="none" stroke="#815c56" strokeWidth="2" strokeLinecap="round"/>
      </g>
      <g className="santa-broom" transform="translate(116 99) rotate(17)">
        <path d="M0 0 20 62" stroke="#765034" strokeWidth="5" strokeLinecap="round"/>
        <path d="m14 53 27 8-3 24-29-7Z" fill="#c69a58" stroke="#f3d399" strokeWidth="3"/>
        <path d="m13 62 25 7m-25 1 24 7" stroke="#805937" strokeWidth="2"/>
      </g>
    </svg>
  </div>;
}

export default function WinterEffects() {
  const [cycleTime, setCycleTime] = useState(0);
  const [cycleLandings, setCycleLandings] = useState(0);
  const landedFlakes = useRef(0);
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const onFlakeLand = useCallback(() => { landedFlakes.current += 1; }, []);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const start = Date.now();
    let cycle = 0, landingBaseline = landedFlakes.current, cleaned = false;
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const nextCycle = Math.floor(elapsed / CLEAN_CYCLE);
      if (nextCycle !== cycle) { cycle = nextCycle; landingBaseline = landedFlakes.current; cleaned = false; }
      const timeInCycle = elapsed % CLEAN_CYCLE;
      if (timeInCycle >= SWEEP_AT && !cleaned) { landingBaseline = landedFlakes.current; cleaned = true; }
      setCycleTime(timeInCycle);
      setCycleLandings(landedFlakes.current - landingBaseline);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [reduced]);

  const snowDepth = reduced ? 22 : cycleTime >= SWEEP_AT && cycleTime < SWEEP_AT + 1000 ? 0 : 10 + Math.min(64, cycleLandings * .26);

  return <div className={`winter-effects ${reduced ? 'reduced-motion' : ''}`} aria-hidden="true">
    <Snowfall onFlakeLand={onFlakeLand} />
    <div className="winter-snowbank" style={{ height: `${snowDepth}px` }} />
    {!reduced && <Santa />}
  </div>;
}
