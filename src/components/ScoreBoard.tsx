import React from 'react';
import { Trophy, Volume2, VolumeX, Sparkles, PlusCircle, RotateCw, Users, FileText, Target, Clock, Timer } from 'lucide-react';
import { GameStats, GameMode, Participant } from '../types';

interface ScoreBoardProps {
  stats: GameStats;
  activeParticipant: Participant | null;
  participantsCount: number;
  onOpenParticipantsModal: () => void;
  onOpenWordModal: () => void;
  gameMode: GameMode;
  onToggleGameMode: (mode: GameMode) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  selectedCategory: string;
  categories: string[];
  onSelectCategory: (category: string) => void;
  onDealNewHand: () => void;
  onOpenCustomQuestionModal: () => void;
  isHandComplete: boolean;
  timerDuration: number;
  isTimerEnabled: boolean;
  activeTimeLeft: number | null;
  onOpenTimerModal: () => void;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  stats,
  activeParticipant,
  participantsCount,
  onOpenParticipantsModal,
  onOpenWordModal,
  gameMode,
  onToggleGameMode,
  soundEnabled,
  onToggleSound,
  selectedCategory,
  categories,
  onSelectCategory,
  onDealNewHand,
  onOpenCustomQuestionModal,
  isHandComplete,
  timerDuration,
  isTimerEnabled,
  activeTimeLeft,
  onOpenTimerModal
}) => {
  // Use active participant's stats if available, otherwise global stats
  const currentScore = activeParticipant ? activeParticipant.score : stats.score;
  const currentAnswered = activeParticipant ? activeParticipant.cardsAnswered : stats.cardsAnswered;
  const currentCorrect = activeParticipant ? activeParticipant.correctAnswers : stats.correctAnswers;
  const currentRounds = activeParticipant ? activeParticipant.roundsPlayed : stats.roundsPlayed;

  const accuracy = currentAnswered > 0
    ? Math.round((currentCorrect / currentAnswered) * 100)
    : 0;

  const formatTimerLabel = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    if (mins > 0 && s === 0) return `${mins}m`;
    if (mins > 0) return `${mins}m ${s}s`;
    return `${s}s`;
  };

  return (
    <header className="w-full bg-slate-900/90 backdrop-blur-xl border-b border-slate-800/80 sticky top-0 z-30 px-3.5 sm:px-6 py-2.5 shadow-xl shadow-black/20">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3">
        {/* Left: Brand / Title */}
        <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 p-[1px] shadow-md shadow-amber-500/10 flex-shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[15px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold text-white tracking-wide leading-none uppercase">
                  DESAFIA TÚ CONOCIMIENTO
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold tracking-wide uppercase">
                  3 Cartas
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                Mesa interactiva de preguntas y respuestas
              </p>
            </div>
          </div>

          {/* Quick Action Icons on Mobile */}
          <div className="flex items-center gap-1.5 lg:hidden">
            {/* Timer button mobile */}
            <button
              id="btn-timer-mobile"
              type="button"
              onClick={onOpenTimerModal}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all border ${
                isTimerEnabled
                  ? activeTimeLeft !== null && activeTimeLeft <= 10
                    ? 'bg-rose-950 text-rose-300 border-rose-600 animate-pulse'
                    : 'bg-amber-950/80 text-amber-300 border-amber-700/70'
                  : 'bg-slate-800 text-slate-500 border-slate-700'
              }`}
              title="Ajustar tiempo por pregunta"
            >
              <Clock className="w-3.5 h-3.5" />
              <span className="font-mono text-[11px]">
                {isTimerEnabled
                  ? activeTimeLeft !== null
                    ? `${activeTimeLeft}s`
                    : formatTimerLabel(timerDuration)
                  : 'OFF'}
              </span>
            </button>
            <button
              id="btn-word-import-mobile"
              type="button"
              onClick={onOpenWordModal}
              className="p-2 rounded-xl bg-blue-950/80 text-blue-300 border border-blue-700/60 text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all"
              title="Importar preguntas desde Word (.docx)"
            >
              <FileText className="w-4 h-4 text-blue-400" />
            </button>
            <button
              id="btn-participants-mobile"
              type="button"
              onClick={onOpenParticipantsModal}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-amber-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all"
              title="Ver participantes y ranking"
            >
              <Users className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono">{participantsCount}</span>
            </button>
            <button
              id="btn-sound-toggle-mobile"
              type="button"
              onClick={onToggleSound}
              className="p-2 rounded-xl bg-slate-800/90 text-slate-300 hover:text-white border border-slate-700 active:scale-95 transition-all"
              title={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
            <button
              id="btn-new-hand-mobile"
              type="button"
              onClick={onDealNewHand}
              className={`p-2 rounded-xl font-medium text-xs flex items-center gap-1.5 border transition-all active:scale-95 ${
                isHandComplete
                  ? 'bg-gradient-to-r from-amber-500 to-rose-600 text-white border-amber-400/80 shadow-md animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
              title="Repartir 3 cartas nuevas"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Aesthetic Metrics Bar (Clean, no streak/racha button) */}
        <div className="flex items-center gap-2 sm:gap-3 w-full lg:w-auto justify-center flex-wrap">
          {/* Active Player / Score */}
          <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner">
            <div className="p-1 rounded-lg bg-amber-500/10 text-amber-400">
              <Trophy className="w-3.5 h-3.5" />
            </div>
            <div className="text-left">
              <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider block leading-none">
                {activeParticipant ? activeParticipant.name.split(' ')[0] : 'Puntuación'}
              </span>
              <span className="text-sm font-extrabold text-amber-300 font-mono leading-tight flex items-baseline gap-1">
                {currentScore} <span className="text-[10px] text-slate-500 font-normal">pts</span>
              </span>
            </div>
          </div>

          {/* Precision / Accuracy */}
          <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner">
            <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Target className="w-3.5 h-3.5" />
            </div>
            <div className="text-left">
              <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider block leading-none">
                Aciertos
              </span>
              <span className="text-sm font-bold text-slate-200 font-mono leading-tight">
                {currentCorrect}/{currentAnswered}{' '}
                <span className="text-[10px] font-semibold text-emerald-400">({accuracy}%)</span>
              </span>
            </div>
          </div>

          {/* Intento / Round */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner">
            <div className="text-left">
              <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider block leading-none">
                Intento
              </span>
              <span className="text-xs font-bold text-indigo-300 font-mono leading-tight">
                #{currentRounds + 1}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Actions, Word Import, Timer Settings, Participants, Categories & Controls */}
        <div className="hidden lg:flex items-center gap-2">
          {/* Timer Settings Button */}
          <button
            id="btn-timer-header"
            type="button"
            onClick={onOpenTimerModal}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border shadow-sm flex items-center gap-1.5 transition-all cursor-pointer ${
              isTimerEnabled
                ? activeTimeLeft !== null && activeTimeLeft <= 10
                  ? 'bg-rose-950 text-rose-200 border-rose-500 animate-pulse ring-1 ring-rose-500'
                  : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 hover:text-white border-amber-500/40 hover:border-amber-400'
                : 'bg-slate-800/70 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="Ajustar tiempo por pregunta (1 min predeterminado, personalizable)"
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {isTimerEnabled
                ? activeTimeLeft !== null
                  ? `Tiempo: ${activeTimeLeft}s`
                  : `Tiempo: ${formatTimerLabel(timerDuration)}`
                : 'Tiempo: Desactivado'}
            </span>
          </button>

          {/* Word (.docx) Import Button */}
          <button
            id="btn-word-import-header"
            type="button"
            onClick={onOpenWordModal}
            className="px-3.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 hover:text-white text-xs font-bold border border-blue-500/40 shadow-sm flex items-center gap-1.5 transition-all cursor-pointer hover:border-blue-400"
            title="Cargar archivo Word (.docx) con preguntas y respuestas"
          >
            <FileText className="w-3.5 h-3.5 text-blue-400" />
            <span>Cargar Word (.docx)</span>
          </button>

          {/* Participants button */}
          <button
            id="btn-participants-header"
            type="button"
            onClick={onOpenParticipantsModal}
            className="px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 hover:text-white text-xs font-semibold border border-slate-700/80 flex items-center gap-1.5 transition-all cursor-pointer"
            title="Ver lista de participantes y ranking"
          >
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span>Participantes ({participantsCount})</span>
          </button>

          {/* Category filter */}
          <select
            id="select-category"
            value={selectedCategory}
            onChange={(e) => onSelectCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700/80 text-xs font-medium text-slate-200 focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'Todas' ? 'Todas las Categorías' : cat}
              </option>
            ))}
          </select>

          {/* Mode Selector */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-xl border border-slate-800 text-xs">
            <button
              id="btn-mode-single"
              type="button"
              onClick={() => onToggleGameMode('single')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                gameMode === 'single'
                  ? 'bg-amber-600 text-white font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Escoge 1 carta secreta por intento"
            >
              1 Carta
            </button>
            <button
              id="btn-mode-all4"
              type="button"
              onClick={() => onToggleGameMode('all4')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                gameMode === 'all4'
                  ? 'bg-amber-600 text-white font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Responde las 3 cartas de la mesa"
            >
              3 Cartas
            </button>
          </div>

          {/* Add custom question button */}
          <button
            id="btn-add-custom-question"
            type="button"
            onClick={onOpenCustomQuestionModal}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-indigo-300 hover:text-white border border-slate-700/80 transition-colors cursor-pointer"
            title="Añadir pregunta manual"
          >
            <PlusCircle className="w-4 h-4" />
          </button>

          {/* Sound Toggle */}
          <button
            id="btn-sound-toggle-desktop"
            type="button"
            onClick={onToggleSound}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-slate-300 hover:text-white border border-slate-700/80 transition-colors cursor-pointer"
            title={soundEnabled ? 'Silenciar sonidos y voz' : 'Activar sonidos y voz'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Deal New Hand */}
          <button
            id="btn-deal-new-hand"
            type="button"
            onClick={onDealNewHand}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 border transition-all cursor-pointer ${
              isHandComplete
                ? 'bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white border-amber-400 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/90 hover:bg-slate-700 text-slate-200 border-slate-700/80'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Nuevas 3 Cartas</span>
          </button>
        </div>
      </div>
    </header>
  );
};
