import React from 'react';
import { TIMELINE_YEARS } from '../types';

interface TimelineProps {
  currentYear: number;
  onChange: (year: number) => void;
}

export const Timeline: React.FC<TimelineProps> = ({ currentYear, onChange }) => {
  // We want a smooth slider but snapping to specific points visually
  // We'll use a standard range input for interaction, but overlay custom visuals
  
  const min = TIMELINE_YEARS[0];
  const max = TIMELINE_YEARS[TIMELINE_YEARS.length - 1];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(Number(e.target.value));
  };

  return (
    <div className="w-full max-w-5xl mx-auto relative px-8 py-6">
      {/* Visual Track */}
      <div className="absolute top-1/2 left-0 w-full h-px bg-white/20 -translate-y-1/2 pointer-events-none" />
      
      {/* Ticks */}
      <div className="relative w-full flex justify-between items-center pointer-events-none text-xs font-mono text-gray-500">
        {TIMELINE_YEARS.map((year) => {
          const isActive = Math.abs(currentYear - year) < 5;
          return (
            <div key={year} className="flex flex-col items-center gap-4 transition-all duration-300">
              <div 
                className={`w-1 h-1 rounded-full bg-white transition-all duration-300 ${isActive ? 'scale-[3] bg-accent-orange shadow-[0_0_10px_#FF6B00]' : 'opacity-40'}`}
              />
              <span className={`${isActive ? 'text-white opacity-100' : 'opacity-40'}`}>
                {year === 2025 ? 'NOW' : year}
              </span>
            </div>
          );
        })}
      </div>

      {/* Actual Input - styled to be invisible but clickable */}
      <input
        type="range"
        min={min}
        max={max}
        value={currentYear}
        onChange={handleChange}
        className="absolute top-0 left-0 w-full h-full opacity-0 cursor-ew-resize z-20"
        step={1}
      />
      
      {/* Glowing cursor indicator that follows the thumb */}
      <div 
        className="absolute top-1/2 w-6 h-6 -ml-3 pointer-events-none z-10 flex items-center justify-center transition-all duration-75 ease-out"
        style={{ 
          left: `${((currentYear - min) / (max - min)) * 100}%`,
          transform: 'translateY(-50%)'
        }}
      >
        <div className="w-2 h-2 bg-white rounded-full animate-ping absolute" />
        <div className="w-4 h-4 border border-white rounded-full" />
      </div>
    </div>
  );
};