import React from 'react';

export const WaveDivider = ({
  topColor = 'var(--primary-dark)',
  bottomColor = 'var(--bg-cream)',
  variant = 1,
}) => {
  const paths = {
    1: 'M0,38 C240,92 520,0 820,44 C1080,82 1280,18 1440,52 L1440,100 L0,100 Z',
    2: 'M0,62 C320,8 680,96 1060,36 C1260,6 1380,48 1440,34 L1440,100 L0,100 Z',
    3: 'M0,28 C360,92 740,14 1140,68 C1300,88 1390,46 1440,40 L1440,100 L0,100 Z',
  };

  return (
    <div
      className="wave-divider"
      style={{ backgroundColor: topColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={paths[variant] || paths[1]} fill={bottomColor} />
      </svg>
    </div>
  );
};

export default WaveDivider;
