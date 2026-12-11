import React from 'react';

export type StarColor =
  | 'pink'
  | 'green'
  | 'blue'
  | 'brown'
  | 'teal'
  | 'magenta'
  | 'orange'
  | 'red'
  | 'yellow'
  | 'navy';

const PALETTE: Record<StarColor, { fill: string; stroke: string; soft: string }> = {
  pink: { fill: '#D94A9B', stroke: '#A32C70', soft: '#F7C6DF' },
  green: { fill: '#3AAA35', stroke: '#23761E', soft: '#C9EBC5' },
  blue: { fill: '#1E73B8', stroke: '#124F84', soft: '#C6E3F7' },
  brown: { fill: '#8A5A2B', stroke: '#5E3A18', soft: '#E8D2B8' },
  teal: { fill: '#1A9AA8', stroke: '#0F6F79', soft: '#C2EBEF' },
  magenta: { fill: '#B03A8C', stroke: '#7E2662', soft: '#EFC4E2' },
  orange: { fill: '#E8621A', stroke: '#A8420C', soft: '#F9D2BC' },
  red: { fill: '#D9261C', stroke: '#9E1710', soft: '#F6C4BE' },
  yellow: { fill: '#F2C318', stroke: '#B8910A', soft: '#FBEDB4' },
  navy: { fill: '#12406E', stroke: '#0A2A4A', soft: '#B9CBDB' },
};

interface StarMascotProps {
  color?: StarColor;
  size?: number;
  className?: string;
  title?: string;
  /** Nome do ficheiro em /public/card/ (sem extensão). Ex.: "bcg", "polio4". */
  image?: string;
}

/**
 * Estrelinha da vacinação de Angola.
 * Usa as imagens reais extraídas do modelo do cartão MINSA.
 */
export default function StarMascot({ color = 'blue', size = 44, className = '', title, image }: StarMascotProps) {
  if (image) {
    return (
      <img
        src={`/card/${image}.png`}
        alt={title || 'Estrelinha da vacinação'}
        width={size}
        height={size}
        className={className}
        style={{ width: size, height: size, objectFit: 'contain' }}
        draggable={false}
      />
    );
  }
  const p = PALETTE[color];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <path
        d="M50 7 L67.6 27.7 L92.8 38.1 L78.5 61.3 L76.5 88.4 L50 82 L23.5 88.4 L21.5 61.3 L7.2 38.1 L32.4 27.7 Z"
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth={4.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <ellipse cx="50" cy="53" rx="20.5" ry="17" fill="#FFFFFF" stroke={p.stroke} strokeWidth="1.4" opacity="0.98" />
      <path d="M50 34.5 v7 M46.5 38 h7" stroke={p.stroke} strokeWidth="2.1" strokeLinecap="round" />
      <ellipse cx="43.2" cy="50.2" rx="2.7" ry="3.1" fill="#16202B" />
      <ellipse cx="56.8" cy="50.2" rx="2.7" ry="3.1" fill="#16202B" />
      <circle cx="44.2" cy="49.1" r="0.9" fill="#FFFFFF" />
      <circle cx="57.8" cy="49.1" r="0.9" fill="#FFFFFF" />
      <path d="M42.5 58.2 Q50 65.2 57.5 58.2" fill="none" stroke="#16202B" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="37.8" cy="57" r="2.4" fill={p.soft} opacity="0.85" />
      <circle cx="62.2" cy="57" r="2.4" fill={p.soft} opacity="0.85" />
    </svg>
  );
}

export { PALETTE as STAR_PALETTE };
