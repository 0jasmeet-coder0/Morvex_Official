import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const studios = [
  { title: 'NEXARIS STUDIO', description: 'Focused on cinematic storytelling and immersive worlds.', link: '/studios/nexaris' },
  { title: 'ECLYPSE STUDIO', description: 'Creating innovative multiplayer experiences for the next generation.', link: '/studios/eclypse' },
];

export default function StudioSection() {
  return (
    <section className="relative bg-black py-32 px-6 md:px-12 border-t border-white/10">
      <div className="max-w-6xl mx-auto">
        <Link to="/studios" className="inline-flex items-center gap-6 group">
          <h2 className="chapter-title">STUDIOS</h2>
          <ArrowRight className="w-8 h-8 text-white/50 group-hover:translate-x-2 transition-transform" />
        </Link>
        <div className="mt-12 grid md:grid-cols-2 gap-6">
          {studios.map((studio) => (
            <Link key={studio.title} to={studio.link} className="world-card group block">
              <h3 className="text-2xl font-black tracking-tight">{studio.title}</h3>
              <p className="mt-4 text-white/60 font-light">{studio.description}</p>
              <ArrowRight className="mt-8 w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
