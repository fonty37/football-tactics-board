import React from 'react';
import type { Player, TeamColors } from '../types';

interface PlayerTokenProps {
  player: Player;
  teamColors: TeamColors;
  x: number;
  y: number;
  isSelected: boolean;
}

export const PlayerToken: React.FC<PlayerTokenProps> = ({
  player,
  teamColors,
  x,
  y,
  isSelected
}) => {
  const size = 40;

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size
      }}
    >
      <svg width={size} height={size} className="pointer-events-auto cursor-move">
        {/* Selection ring */}
        {isSelected && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={size / 2 - 1}
            fill="none"
            stroke="#ffff00"
            strokeWidth="3"
          />
        )}

        {/* Player circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 4}
          fill={teamColors.fill}
          stroke={teamColors.stroke}
          strokeWidth="2"
        />

        {/* Jersey number */}
        <text
          x={size / 2}
          y={size / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={teamColors.text}
          fontSize="16"
          fontWeight="bold"
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {player.number}
        </text>
      </svg>

      {/* Player label */}
      <div
        className="absolute text-xs font-semibold text-white bg-black bg-opacity-60 px-1 rounded whitespace-nowrap"
        style={{
          top: size + 2,
          left: '50%',
          transform: 'translateX(-50%)',
          pointerEvents: 'none'
        }}
      >
        {player.label}
      </div>
    </div>
  );
};
