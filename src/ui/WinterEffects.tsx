import { useCallback, useEffect, useRef, useState } from 'react';

type Flake = { x: number; y: number; radius: number; speed: number; drift: number; phase: number; alpha: number; blur: number };
const SNOW_CYCLE = 30_000;
const RESET_AT = 18_000;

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
    let cycle = 0, landingBaseline = landedFlakes.current, reset = false;
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const nextCycle = Math.floor(elapsed / SNOW_CYCLE);
      if (nextCycle !== cycle) { cycle = nextCycle; landingBaseline = landedFlakes.current; reset = false; }
      const timeInCycle = elapsed % SNOW_CYCLE;
      if (timeInCycle >= RESET_AT && !reset) { landingBaseline = landedFlakes.current; reset = true; }
      setCycleTime(timeInCycle);
      setCycleLandings(landedFlakes.current - landingBaseline);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [reduced]);

  const snowDepth = reduced ? 22 : cycleTime >= RESET_AT && cycleTime < RESET_AT + 1000 ? 0 : 10 + Math.min(64, cycleLandings * .26);

  return <div className={`winter-effects ${reduced ? 'reduced-motion' : ''}`} aria-hidden="true">
    <Snowfall onFlakeLand={onFlakeLand} />
    <div className="winter-snowbank" style={{ height: `${snowDepth}px` }} />
  </div>;
}
