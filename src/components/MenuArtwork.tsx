'use client';

import React from 'react';
import { ProductCategory } from '@/lib/types';

interface MenuArtworkProps {
  imageUrl?: string;
  artworkKey?: string;
  category: ProductCategory;
  name: string;
  className?: string;
}

const PALETTES: Record<
  string,
  { bg: string; accent: string; secondary: string; cup: string }
> = {
  'aren-latte': { bg: '#F4E7D7', accent: '#6F3E1D', secondary: '#C68B59', cup: '#FFFDF9' },
  butterscotch: { bg: '#F9EBD9', accent: '#9B581E', secondary: '#E3A75B', cup: '#FFFDF8' },
  'choco-coffee': { bg: '#EFE3DC', accent: '#522C1D', secondary: '#A56F52', cup: '#FFFBF8' },
  caramel: { bg: '#F7E6D4', accent: '#A85D24', secondary: '#E2A86B', cup: '#FFFDF9' },
  vanilla: { bg: '#F7EFE2', accent: '#7D5432', secondary: '#D9BE98', cup: '#FFFFFF' },
  latte: { bg: '#F3E9DF', accent: '#8B5A2B', secondary: '#D9B99B', cup: '#FFFFFF' },
  americano: { bg: '#ECE4DC', accent: '#2D1B12', secondary: '#5C3A28', cup: '#FFF9F3' },
  'americano-fruit': { bg: '#F5E3DF', accent: '#7D2929', secondary: '#D6706E', cup: '#FFF9F8' },
  montblanc: { bg: '#FBF0DD', accent: '#B85D19', secondary: '#F2A950', cup: '#FFFDF9' },
  'dirty-latte': { bg: '#EFE7DC', accent: '#4A2C1D', secondary: '#C7A987', cup: '#FFFDF8' },
  coldbrew: { bg: '#E7E0DA', accent: '#2A1911', secondary: '#6E4A35', cup: '#FAF6F2' },
  v60: { bg: '#EFE7DE', accent: '#4B2E1E', secondary: '#B07D52', cup: '#FFFFFF' },
  matcha: { bg: '#E6EFE3', accent: '#487643', secondary: '#9BBF8D', cup: '#FAFCF9' },
  chocolate: { bg: '#EDE2DC', accent: '#4E2A1E', secondary: '#9E6B55', cup: '#FFFBF8' },
  redvelvet: { bg: '#F8E3E6', accent: '#8E2438', secondary: '#D66B7D', cup: '#FFF9FA' },
  osmanthus: { bg: '#FBF3DC', accent: '#B37A1E', secondary: '#ECC35B', cup: '#FFFDF7' },
  lychee: { bg: '#FBEAE2', accent: '#C86D44', secondary: '#F2B880', cup: '#FFFDFB' },
  lemon: { bg: '#FBF6DB', accent: '#9E8219', secondary: '#EBD35B', cup: '#FFFDF6' },
  tea: { bg: '#F2EAD9', accent: '#6B4823', secondary: '#C2935B', cup: '#FFFDF8' },
  rempah: { bg: '#F5E6D6', accent: '#7E3C1E', secondary: '#C97B4B', cup: '#FFFBF7' },
  senja: { bg: '#F7E1E6', accent: '#912948', secondary: '#D86C88', cup: '#FFF9FB' },
  citrus: { bg: '#FBF0DC', accent: '#BA5C1C', secondary: '#F0A64B', cup: '#FFFDF8' },
  strawberry: { bg: '#FBE4E8', accent: '#B8324F', secondary: '#EC8298', cup: '#FFF9FA' },
  macchiato: { bg: '#F7E6D4', accent: '#A85D24', secondary: '#E2A86B', cup: '#FFFDF9' },
  croissant: { bg: '#F9EBDA', accent: '#B8722B', secondary: '#E3A857', cup: '#FFF8EE' },
  'pain-choco': { bg: '#F4E5D8', accent: '#6B3B22', secondary: '#C88547', cup: '#FFF9F2' },
  cheesecake: { bg: '#F7E7D5', accent: '#7A4322', secondary: '#EBC27A', cup: '#FFFDF7' },
  pasta: { bg: '#F6EADF', accent: '#9E5E24', secondary: '#E2B46D', cup: '#FFFFFF' },
  'rice-bowl': { bg: '#F8E6DC', accent: '#B34D29', secondary: '#E8955A', cup: '#FFFFFF' },
  sandwich: { bg: '#F5E9DA', accent: '#8C4E22', secondary: '#D8A25E', cup: '#FFFDF9' },
};

export function MenuArtwork({
  imageUrl,
  artworkKey,
  category,
  name,
  className = 'w-full h-full',
}: MenuArtworkProps) {
  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageUrl}
        alt={name}
        className={`${className} object-cover`}
      />
    );
  }

  const key =
    artworkKey ||
    (category === 'Coffee'
      ? 'latte'
      : category === 'Non-Coffee'
        ? 'matcha'
        : category === 'Snack'
          ? 'croissant'
          : 'pasta');

  const p = PALETTES[key] ?? PALETTES.latte;

  return (
    <svg
      viewBox="0 0 160 110"
      className={className}
      role="img"
      aria-label={name}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="160" height="110" fill={p.bg} />
      <circle cx="132" cy="24" r="28" fill={p.secondary} opacity="0.18" />
      <circle cx="24" cy="94" r="24" fill={p.accent} opacity="0.08" />

      {category === 'Coffee' || category === 'Non-Coffee' ? (
        <g transform="translate(50, 16)">
          {/* Iced or layered drink glass */}
          <path
            d="M12 20 L48 20 L43 74 C42.5 77 39.5 79 36 79 L24 79 C20.5 79 17.5 77 17 74 Z"
            fill={p.cup}
            stroke={p.accent}
            strokeWidth="2.5"
          />
          <path
            d="M15 38 L45 38 L42.5 71 C42 74 39.5 76 36 76 L24 76 C20.5 76 18 74 17.5 71 Z"
            fill={p.secondary}
            opacity="0.72"
          />
          <path
            d="M17 55 L43 55 L42 71 C41.5 74 39 76 36 76 L24 76 C21 76 18.5 74 18 71 Z"
            fill={p.accent}
            opacity="0.88"
          />
          {/* Foam / Ice cube accents */}
          <ellipse cx="30" cy="20" rx="18" ry="4" fill={p.cup} stroke={p.accent} strokeWidth="2" />
          <rect
            x="22"
            y="25"
            width="9"
            height="9"
            rx="2"
            transform="rotate(14 26 29)"
            fill="#FFFFFF"
            opacity="0.7"
          />
          <rect
            x="33"
            y="27"
            width="8"
            height="8"
            rx="2"
            transform="rotate(-10 37 31)"
            fill="#FFFFFF"
            opacity="0.65"
          />
          {/* Straw */}
          <path
            d="M36 6 L33 24"
            stroke={p.accent}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Coffee bean or leaf motif */}
          <circle cx="30" cy="59" r="5" fill={p.cup} opacity="0.25" />
        </g>
      ) : category === 'Snack' ? (
        <g transform="translate(36, 26)">
          <ellipse cx="44" cy="54" rx="38" ry="10" fill={p.cup} stroke={p.accent} strokeWidth="2" />
          {/* Croissant / pastry */}
          <path
            d="M14 44 C14 28, 28 18, 44 18 C60 18, 74 28, 74 44 C66 49, 55 47, 44 47 C33 47, 22 49, 14 44 Z"
            fill={p.secondary}
            stroke={p.accent}
            strokeWidth="2.5"
          />
          <path
            d="M30 22 C33 32, 33 40, 31 47 M44 18 C44 30, 44 38, 44 47 M58 22 C55 32, 55 40, 57 47"
            stroke={p.accent}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ) : (
        <g transform="translate(32, 22)">
          {/* Plate */}
          <ellipse cx="48" cy="50" rx="40" ry="20" fill={p.cup} stroke={p.accent} strokeWidth="2.5" />
          <ellipse cx="48" cy="50" rx="30" ry="13" fill={p.bg} opacity="0.7" />
          {/* Food mound */}
          <path
            d="M24 49 C26 32, 70 32, 72 49 Z"
            fill={p.secondary}
            stroke={p.accent}
            strokeWidth="2.2"
          />
          <circle cx="42" cy="40" r="4" fill={p.accent} opacity="0.85" />
          <circle cx="53" cy="42" r="3.5" fill="#4E7A45" opacity="0.85" />
          <path d="M34 45 Q48 39 62 45" stroke={p.cup} strokeWidth="2" fill="none" />
        </g>
      )}
    </svg>
  );
}
