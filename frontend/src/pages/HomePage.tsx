import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';

export function HomePage() {
  function followCursor(e: MouseEvent<HTMLElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 100;
    const y = ((e.clientY - box.top) / box.height) * 100;
    e.currentTarget.style.setProperty('--origin', `${x}% ${y}%`);
  }

  return (
    <main onMouseMove={followCursor} className="group relative h-[calc(100vh-4rem)] overflow-hidden bg-neutral-900">
      <video
        autoPlay muted loop playsInline
        poster="/images/hero.jpg"
        className="h-full w-full origin-[var(--origin,center)] object-cover transition-transform duration-700 motion-safe:group-hover:scale-110"
      >
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 to-transparent p-6 text-white sm:p-16">
        <h1 className="max-w-2xl text-5xl font-bold tracking-tight sm:text-7xl">
          Polos de algodón peruano
        </h1>
        <Link to="/catalogo" className="mt-6 w-fit rounded-lg bg-white px-8 py-3 text-sm font-semibold text-neutral-900 hover:bg-neutral-200">
          Ver catálogo
        </Link>
      </div>
    </main>
  );
}