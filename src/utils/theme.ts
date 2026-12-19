import { CardColorTheme } from '../types';

export interface ThemeConfig {
  name: string;
  badge: string;
  backGradient: string;
  backBorder: string;
  backPatternColor: string;
  glowColor: string;
  frontBorder: string;
  frontBg: string;
  accentBg: string;
  accentText: string;
  tagBg: string;
  cardName: string;
}

export const THEMES: Record<CardColorTheme, ThemeConfig> = {
  ruby: {
    name: 'Rubí Escarlata',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    backGradient: 'from-rose-950 via-red-900 to-rose-950',
    backBorder: 'border-rose-500/50 hover:border-rose-400',
    backPatternColor: 'text-rose-500/20',
    glowColor: 'shadow-rose-500/25 group-hover:shadow-rose-500/40',
    frontBorder: 'border-rose-500/40',
    frontBg: 'bg-slate-900/95',
    accentBg: 'bg-rose-600 hover:bg-rose-500 text-white',
    accentText: 'text-rose-400',
    tagBg: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    cardName: 'Carta 1'
  },
  emerald: {
    name: 'Esmeralda Mística',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    backGradient: 'from-emerald-950 via-teal-900 to-emerald-950',
    backBorder: 'border-emerald-500/50 hover:border-emerald-400',
    backPatternColor: 'text-emerald-500/20',
    glowColor: 'shadow-emerald-500/25 group-hover:shadow-emerald-500/40',
    frontBorder: 'border-emerald-500/40',
    frontBg: 'bg-slate-900/95',
    accentBg: 'bg-emerald-600 hover:bg-emerald-500 text-white',
    accentText: 'text-emerald-400',
    tagBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    cardName: 'Carta 2'
  },
  sapphire: {
    name: 'Zafiro Cósmico',
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    backGradient: 'from-slate-950 via-blue-950 to-indigo-950',
    backBorder: 'border-blue-500/50 hover:border-blue-400',
    backPatternColor: 'text-blue-500/20',
    glowColor: 'shadow-blue-500/25 group-hover:shadow-blue-500/40',
    frontBorder: 'border-blue-500/40',
    frontBg: 'bg-slate-900/95',
    accentBg: 'bg-blue-600 hover:bg-blue-500 text-white',
    accentText: 'text-blue-400',
    tagBg: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    cardName: 'Carta 3'
  },
  amber: {
    name: 'Ámbar Solar',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    backGradient: 'from-amber-950 via-orange-950 to-yellow-950',
    backBorder: 'border-amber-500/50 hover:border-amber-400',
    backPatternColor: 'text-amber-500/20',
    glowColor: 'shadow-amber-500/25 group-hover:shadow-amber-500/40',
    frontBorder: 'border-amber-500/40',
    frontBg: 'bg-slate-900/95',
    accentBg: 'bg-amber-600 hover:bg-amber-500 text-white',
    accentText: 'text-amber-400',
    tagBg: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    cardName: 'Carta 4'
  },
  amethyst: {
    name: 'Amatista Real',
    badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    backGradient: 'from-purple-950 via-fuchsia-950 to-slate-950',
    backBorder: 'border-purple-500/50 hover:border-purple-400',
    backPatternColor: 'text-purple-500/20',
    glowColor: 'shadow-purple-500/25 group-hover:shadow-purple-500/40',
    frontBorder: 'border-purple-500/40',
    frontBg: 'bg-slate-900/95',
    accentBg: 'bg-purple-600 hover:bg-purple-500 text-white',
    accentText: 'text-purple-400',
    tagBg: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    cardName: 'Carta Secreta'
  },
  cyan: {
    name: 'Diamante Cyan',
    badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    backGradient: 'from-cyan-950 via-sky-950 to-slate-950',
    backBorder: 'border-cyan-500/50 hover:border-cyan-400',
    backPatternColor: 'text-cyan-500/20',
    glowColor: 'shadow-cyan-500/25 group-hover:shadow-cyan-500/40',
    frontBorder: 'border-cyan-500/40',
    frontBg: 'bg-slate-900/95',
    accentBg: 'bg-cyan-600 hover:bg-cyan-500 text-white',
    accentText: 'text-cyan-400',
    tagBg: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    cardName: 'Carta Secreta'
  }
};

export const COLOR_THEMES_ORDER: CardColorTheme[] = ['ruby', 'emerald', 'sapphire', 'amber'];
