import React from 'react';
import { Sparkles, HelpCircle, Eye, Lock } from 'lucide-react';
import { CardColorTheme } from '../types';
import { THEMES } from '../utils/theme';

interface CardBackProps {
  colorTheme: CardColorTheme;
  cardNumber: number;
  disabled?: boolean;
}

export const CardBack: React.FC<CardBackProps> = ({
  colorTheme,
  cardNumber,
  disabled = false
}) => {
  const theme = THEMES[colorTheme];

  return (
    <div
      id={`card-back-${cardNumber}`}
      className={`relative w-full h-full rounded-2xl border-2 p-5 flex flex-col justify-between items-center text-center select-none overflow-hidden transition-all duration-300 shadow-xl ${theme.backGradient} bg-gradient-to-b ${theme.backBorder} ${theme.glowColor} ${disabled ? 'opacity-40 filter grayscale-[30%] cursor-not-allowed scale-[0.98]' : 'cursor-pointer'}`}
    >
      {/* Background patterned overlay */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={`pattern-${colorTheme}-${cardNumber}`} width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 0 14 L 14 0 L 28 14 L 14 28 Z" fill="none" stroke="currentColor" strokeWidth="1" />
              <circle cx="14" cy="14" r="2.5" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#pattern-${colorTheme}-${cardNumber})`} className={theme.backPatternColor} />
        </svg>
      </div>

      {/* Outer corner flourishes */}
      <div className="absolute top-2 left-2 text-xs font-mono font-bold opacity-60 text-white/80">#{cardNumber}</div>
      <div className="absolute top-2 right-2 text-xs font-mono font-bold opacity-60 text-white/80">#{cardNumber}</div>
      <div className="absolute bottom-2 left-2 text-xs font-mono font-bold opacity-60 text-white/80">#{cardNumber}</div>
      <div className="absolute bottom-2 right-2 text-xs font-mono font-bold opacity-60 text-white/80">#{cardNumber}</div>

      {/* Decorative top badge */}
      <div className="relative z-10 w-full flex items-center justify-between">
        <div className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border ${theme.badge}`}>
          Carta {cardNumber}
        </div>
        <div className="flex items-center gap-1 text-white/60 text-xs">
          {disabled ? <Lock className="w-3.5 h-3.5 text-slate-300" /> : <Sparkles className="w-3.5 h-3.5" />}
          <span>{disabled ? 'Bloqueada' : 'Secreta'}</span>
        </div>
      </div>

      {/* Center mysterious emblem */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center w-20 h-20 rounded-full border border-white/20 bg-black/30 backdrop-blur-sm shadow-inner group-hover:scale-105 transition-transform duration-300">
          <div className="absolute inset-1.5 rounded-full border border-dashed border-white/30 animate-spin-slow" />
          {disabled ? (
            <Lock className="w-9 h-9 text-slate-300 filter drop-shadow-md" />
          ) : (
            <HelpCircle className={`w-10 h-10 ${theme.accentText} filter drop-shadow-md animate-pulse`} />
          )}
        </div>
        
        <h3 className="mt-4 text-base font-bold tracking-widest text-white/90 uppercase font-sans">
          {disabled ? 'BLOQUEADA' : 'MISTERIO'}
        </h3>
        <p className="text-xs text-white/60 mt-0.5">
          {disabled ? 'Hay otra carta en juego' : 'Pregunta Oculta'}
        </p>
      </div>

      {/* Bottom action indicator */}
      <div className="relative z-10 w-full">
        <div className={`inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl border text-xs font-medium tracking-wide transition-colors ${
          disabled
            ? 'bg-slate-900/60 border-slate-700/50 text-slate-400'
            : 'bg-white/10 hover:bg-white/20 border-white/15 text-white/90'
        }`}>
          {disabled ? (
            <>
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>No disponible</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>Toca para voltear</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
