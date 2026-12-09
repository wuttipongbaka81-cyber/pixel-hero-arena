import React from 'react';
import { ElementType, Rarity } from '../types/game';

export const ElementIcon: React.FC<{ element: ElementType; size?: number }> = ({
  element,
  size = 14,
}) => {
  if (element === 'Fire') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12.5 2C12.5 2 18 6.8 18 12.6C18 16.9 15.2 21 11.8 21C8.3 21 6 18.2 6 14.3C6 11.4 7.7 8.8 9.2 7.2C9.2 7.2 9.4 10.1 11.1 10.6C11.1 10.6 10.2 6.1 12.5 2Z"
          fill="#FB7185"
          stroke="#FFE4E6"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M12 12.5C13.6 14 14.3 15.4 14.3 17C14.3 18.6 13.2 19.6 11.9 19.6C10.5 19.6 9.6 18.5 9.6 16.9C9.6 15.3 10.6 13.9 12 12.5Z"
          fill="#FDE047"
        />
      </svg>
    );
  }
  if (element === 'Nature') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M19.5 4.5C11.5 4.5 5.5 8.8 5.5 16.5C5.5 17.8 5.8 18.9 6.2 19.8C13.8 19.8 19.5 14.2 19.5 4.5Z"
          fill="#34D399"
          stroke="#D1FAE5"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 19.5C8.5 15.5 12 12.2 16 9"
          stroke="#ECFDF5"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5C12 2.5 18.5 10.2 18.5 14.6C18.5 18.4 15.6 21.5 12 21.5C8.4 21.5 5.5 18.4 5.5 14.6C5.5 10.2 12 2.5 12 2.5Z"
        fill="#38BDF8"
        stroke="#E0F2FE"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 14.5C9.5 16.4 10.6 17.8 12.3 18.2"
        stroke="#E0F2FE"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

export function getRarityBorderClass(rarity: Rarity): string {
  if (rarity === 'SSR') {
    return 'ssr-border-gradient p-[2px] shadow-[0_0_24px_rgba(251,191,36,0.38)]';
  }
  if (rarity === 'SR') {
    return 'bg-gradient-to-br from-fuchsia-400 via-purple-500 to-indigo-500 p-[2px] shadow-[0_0_16px_rgba(168,85,247,0.3)]';
  }
  return 'bg-gradient-to-br from-sky-400 to-blue-600 p-[2px] shadow-[0_0_10px_rgba(56,189,248,0.2)]';
}

export function getRarityTextClass(rarity: Rarity): string {
  if (rarity === 'SSR') return 'text-amber-300';
  if (rarity === 'SR') return 'text-purple-300';
  return 'text-sky-300';
}
