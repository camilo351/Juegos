import React from 'react';
import {
  User,
  Briefcase,
  Users,
  ChevronRight,
  UserPlus,
  Trophy,
  Flame,
  ArrowRightLeft,
  CheckCircle2
} from 'lucide-react';
import { Participant } from '../types';

interface ActiveParticipantBarProps {
  activeParticipant: Participant | null;
  participants: Participant[];
  onOpenParticipantsModal: () => void;
  onSelectNextParticipant: () => void;
  onQuickSelectParticipant: (id: string) => void;
  autoRotateTurns: boolean;
  onToggleAutoRotate: () => void;
}

export const ActiveParticipantBar: React.FC<ActiveParticipantBarProps> = ({
  activeParticipant,
  participants,
  onOpenParticipantsModal,
  onSelectNextParticipant,
  onQuickSelectParticipant,
  autoRotateTurns,
  onToggleAutoRotate
}) => {
  if (participants.length === 0) {
    return (
      <div
        id="no-participant-banner"
        className="w-full mb-4 p-3 rounded-2xl bg-gradient-to-r from-indigo-950/80 via-slate-900/90 to-amber-950/60 border border-indigo-500/40 backdrop-blur-md shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
            <UserPlus className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white leading-tight">
              Control de Participantes Activo
            </h3>
            <p className="text-xs text-slate-300">
              Registra el <strong>nombre</strong> y <strong>cargo</strong> de quien va a responder para llevar su puntaje.
            </p>
          </div>
        </div>

        <button
          id="btn-register-first-participant"
          type="button"
          onClick={onOpenParticipantsModal}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white text-xs font-bold shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition-all w-full sm:w-auto justify-center cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Agregar Participante</span>
        </button>
      </div>
    );
  }

  return (
    <div
      id="active-participant-banner"
      className="w-full mb-4 p-3 rounded-2xl bg-slate-900/90 border border-slate-800 backdrop-blur-md shadow-lg flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3"
    >
      {/* Current Turn Info */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-11 h-11 rounded-2xl ${
            activeParticipant?.avatarColor || 'bg-amber-600'
          } flex items-center justify-center text-white font-bold text-base shadow-md flex-shrink-0 ring-2 ring-white/20`}
        >
          {activeParticipant ? activeParticipant.name.charAt(0).toUpperCase() : '?'}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping inline-block" />
              Turno de:
            </span>
            <h2 className="text-sm sm:text-base font-extrabold text-white truncate">
              {activeParticipant?.name || 'Selecciona un participante'}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-300 truncate mt-0.5">
            <span className="flex items-center gap-1 font-medium text-indigo-300">
              <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
              <span>{activeParticipant?.role || 'Sin cargo asignado'}</span>
            </span>
            <span className="text-slate-600">•</span>
            <span className="font-mono text-amber-300 font-semibold">
              {activeParticipant?.score || 0} pts
            </span>
            {activeParticipant && activeParticipant.streak > 0 && (
              <span className="font-mono text-orange-400 font-semibold flex items-center gap-0.5">
                <Flame className="w-3 h-3" /> {activeParticipant.streak}🔥
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Participant Switch & Controls */}
      <div className="flex items-center gap-2 flex-wrap justify-end border-t md:border-t-0 pt-2 md:pt-0 border-slate-800">
        {/* Quick select dropdown */}
        <select
          id="select-active-participant"
          value={activeParticipant?.id || ''}
          onChange={(e) => onQuickSelectParticipant(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
        >
          {participants.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.role}) - {p.score} pts
            </option>
          ))}
        </select>

        {/* Next player turn button (if more than 1 participant) */}
        {participants.length > 1 && (
          <button
            id="btn-next-turn"
            type="button"
            onClick={onSelectNextParticipant}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1 transition-all"
            title="Pasar el turno al siguiente participante registrado"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" />
            <span>Siguiente Jugador</span>
          </button>
        )}

        {/* Turn auto-rotation toggle */}
        {participants.length > 1 && (
          <button
            id="btn-toggle-auto-rotate"
            type="button"
            onClick={onToggleAutoRotate}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
              autoRotateTurns
                ? 'bg-indigo-950/80 border-indigo-500 text-indigo-200 ring-1 ring-indigo-500/50'
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Alternar automáticamente el turno al terminar cada intento"
          >
            <CheckCircle2 className={`w-3.5 h-3.5 ${autoRotateTurns ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span>Rotar turnos auto</span>
          </button>
        )}

        {/* Manage & Leaderboard modal button */}
        <button
          id="btn-open-participants-manager"
          type="button"
          onClick={onOpenParticipantsModal}
          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white text-xs font-bold shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition-all"
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>Ranking ({participants.length})</span>
        </button>
      </div>
    </div>
  );
};
