import React, { useEffect, useRef, useState } from 'react';

export const CARD_WIDTH = 1123;
export const CARD_HEIGHT = 794;

/**
 * Mostra o cartão com o tamanho real (1123x794) e reduz visualémente
 * para caber não espaço disponível. Na impressão o CSS remove a escala.
 */
export default function CardScaler({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const update = () => {
      const width = element.clientWidth;
      if (width > 0) setScale(Math.min(1, width / CARD_WIDTH));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div ref={containerRef} className="vc-card-scale" style={{ height: CARD_HEIGHT * scale }}>
      <div
        className="vc-card-scale-inner"
        style={{ width: CARD_WIDTH, height: CARD_HEIGHT, transform: `scale(${scale})`, transformOrigin: 'top left' }}
      >
        {children}
      </div>
    </div>
  );
}
