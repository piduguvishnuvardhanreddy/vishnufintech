import React from 'react';

const Particles = () => (
  <div aria-hidden="true" style={{ pointerEvents: 'none', position: 'fixed', inset: 0, overflow: 'hidden', zIndex: 0 }}>
    {[...Array(18)].map((_, i) => (
      <div key={i} className="particle" style={{
        left: `${Math.random() * 100}%`,
        animationDuration: `${8 + Math.random() * 12}s`,
        animationDelay: `${Math.random() * 10}s`,
        width: `${1 + Math.random() * 2}px`,
        height: `${1 + Math.random() * 2}px`,
        opacity: 0.3 + Math.random() * 0.4,
        background: i % 3 === 0
          ? 'rgba(6,182,212,0.5)'
          : i % 3 === 1
          ? 'rgba(124,58,237,0.5)'
          : 'rgba(79,70,229,0.5)',
      }} />
    ))}
  </div>
);

export default Particles;
