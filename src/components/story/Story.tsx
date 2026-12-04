import { lazy, Suspense, useCallback, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { deviceTier } from '../../lib/device';
import { roadmap, vision, worlds } from '../../data/story';

const SceneCanvas = lazy(() => import('../three/SceneCanvas'));

function Chapter({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="min-h-screen flex items-center px-6 md:px-12 py-28">
      <motion.div
        className="w-full max-w-6xl mx-auto"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="text-xs tracking-[0.4em] uppercase text-indigo-300">{label}</span>
        {children}
      </motion.div>
    </section>
  );
}

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--mx', `${x * 100}%`);
  el.style.setProperty('--my', `${y * 100}%`);
  el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 8}deg)`;
}

function untilt(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.transform = '';
}

function WorldCard({ world }: { world: (typeof worlds)[number] }) {
  const body = (
    <div className="world-card" onPointerMove={tilt} onPointerLeave={untilt}>
      <p className="text-xs tracking-[0.3em] uppercase text-white/50">{world.tag}</p>
      <h3 className="mt-16 text-4xl md:text-5xl font-black tracking-tighter break-words">{world.name}</h3>
      <p className="mt-4 text-white/70 font-light">{world.text}</p>
      <p className="mt-8 text-xs tracking-[0.3em] uppercase text-indigo-300">{world.status}</p>
    </div>
  );
  return world.to ? <Link to={world.to} className="block">{body}</Link> : body;
}

export default function Story() {
  const track = useRef<HTMLDivElement>(null);
  const [tier] = useState(deviceTier);
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  const show3d = tier !== 'none' && !failed;

  return (
    <div ref={track} className="relative bg-black">
      <div className="sticky top-0 h-screen overflow-hidden pointer-events-none">
        <div className="story-glow" />
        {show3d && (
          <Suspense fallback={null}>
            <SceneCanvas
              track={track}
              count={tier === 'high' ? 14000 : 4500}
              maxDpr={tier === 'high' ? 1.75 : 1.25}
              onFail={onFail}
            />
          </Suspense>
        )}
        <div className="absolute inset-0 bg-black/30" />
      </div>

      <div className="relative -mt-[100vh]">
        <section className="relative h-screen flex flex-col items-center justify-center text-center px-6">
          <h1 className="hero-title">MORVEX</h1>
          <p className="mt-6 text-xs md:text-base tracking-[0.45em] uppercase text-white/70">We build worlds</p>
          <ChevronDown className="absolute bottom-10 w-8 h-8 text-white/60 animate-bounce" />
        </section>

        <Chapter label="Chapter 01 / Vision">
          <h2 className="chapter-title max-w-3xl">{vision.title}</h2>
          <p className="mt-8 max-w-xl text-lg font-light text-white/70">{vision.body}</p>
          <ul className="mt-8 space-y-3">
            {vision.points.map((point) => (
              <li key={point} className="border-l border-indigo-300/60 pl-4 text-sm tracking-widest uppercase">{point}</li>
            ))}
          </ul>
        </Chapter>

        <Chapter label="Chapter 02 / Games and Worlds">
          <h2 className="chapter-title">OUR WORLDS</h2>
          <div className="mt-12 grid md:grid-cols-2 gap-6">
            {worlds.map((world) => <WorldCard key={world.name} world={world} />)}
          </div>
        </Chapter>

        <Chapter label="Chapter 03 / Studio Roadmap">
          <h2 className="chapter-title">THE ROAD AHEAD</h2>
          <p className="mt-4 text-sm text-amber-200">Placeholder roadmap. Milestones are not final.</p>
          <ol className="mt-12 grid md:grid-cols-3 gap-6">
            {roadmap.map((item) => (
              <li key={item.phase} className="world-card">
                <p className="text-xs tracking-[0.3em] uppercase text-indigo-300">{item.phase}</p>
                <p className="mt-6 text-xl font-light">{item.title}</p>
              </li>
            ))}
          </ol>
        </Chapter>
      </div>
    </div>
  );
}
