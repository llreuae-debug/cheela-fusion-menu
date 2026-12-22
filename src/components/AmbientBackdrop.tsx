import React from 'react';

export const AmbientBackdrop: React.FC = () => (
  <div
    className="ambient-canvas pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#fffdf5] print:hidden"
    aria-hidden="true"
  >
    {/* Subtle Turmeric Yellow Wash — Top Left */}
    <div
      className="ambient-orb ambient-orb-vermilion"
      style={{
        background:
          'radial-gradient(circle, rgba(255, 212, 0, 0.28) 0%, rgba(255, 212, 0, 0.08) 46%, transparent 72%)',
      }}
    />

    {/* Subtle Electric Sky Blue Wash — Top Right */}
    <div
      className="ambient-orb ambient-orb-amber"
      style={{
        background:
          'radial-gradient(circle, rgba(90, 169, 230, 0.26) 0%, rgba(90, 169, 230, 0.07) 46%, transparent 74%)',
      }}
    />

    {/* Soft Cream-Yellow Accent — Bottom Left */}
    <div
      className="ambient-orb ambient-orb-emerald"
      style={{
        background:
          'radial-gradient(circle, rgba(255, 212, 0, 0.16) 0%, rgba(255, 212, 0, 0.04) 50%, transparent 74%)',
      }}
    />

    {/* Soft Sky Blue Accent — Bottom Right */}
    <div
      className="ambient-orb ambient-orb-cobalt"
      style={{
        background:
          'radial-gradient(circle, rgba(90, 169, 230, 0.18) 0%, rgba(90, 169, 230, 0.04) 48%, transparent 72%)',
      }}
    />
  </div>
);
