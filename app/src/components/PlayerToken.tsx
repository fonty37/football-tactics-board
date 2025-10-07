import React, { useState } from 'react';
import type { Player, TeamColors } from '../types';

interface PlayerTokenProps {
  player: Player;
  teamColors: TeamColors;
  x: number;
  y: number;
  isSelected: boolean;
  isDragging?: boolean;
}

export const PlayerToken: React.FC<PlayerTokenProps> = ({
  player,
  teamColors,
  x,
  y,
  isSelected,
  isDragging = false
}) => {
  const size = 40;
  const [isHovering, setIsHovering] = useState(false);

  return (
    <div
      className="absolute"
      style={{
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        transition: isDragging ? 'none' : 'opacity 0.15s ease, transform 0.15s ease',
        pointerEvents: 'auto',
        cursor: isDragging ? 'grabbing' : 'grab',
        opacity: isDragging ? 0.85 : 1,
        transform: isDragging ? 'scale(1.1)' : (isHovering ? 'scale(1.05)' : 'scale(1)'),
        zIndex: isDragging ? 1000 : 'auto',
        filter: isHovering && !isDragging ? 'drop-shadow(0 2px 8px rgba(0,0,0,0.3))' : 'none'
      }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <svg width={size} height={size} style={{ pointerEvents: 'none' }}>
        {/* Selection ring */}
        {isSelected && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={size / 2 - 1}
            fill="none"
            stroke="#ffff00"
            strokeWidth="3"
            style={{ pointerEvents: 'none' }}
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
          style={{ pointerEvents: 'none' }}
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
