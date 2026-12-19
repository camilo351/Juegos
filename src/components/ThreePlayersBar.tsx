import React, { useState } from 'react';
import {
  Users,
  Briefcase,
  Trophy,
  Flame,
  ArrowRight,
  RotateCcw,
  Swords,
  Sparkles,
  CheckCircle,
  Clock,
  Shuffle,
  Volume2,
  UserPlus,
  Skull,
  AlertTriangle,
  Edit2,
  Check,
  X,
  Plus,
  Minus
} from 'lucide-react';
import { Participant } from '../types';

interface ThreePlayersBarProps {
  matchPlayers: Participant[];
  totalRosterCount: number;
  currentTurnIndex: number;
  roundNumber: number;
  isTransitioning: boolean;
  transitionTimeLeft: number;
  eliminatedPlayerIds?: string[];
  lastAnswerResult: {
    playerName: string;
    isCorrect: boolean;
    points: number;
    completedHand?: boolean;
  } | null;
  onAdvanceTurnNow: () => void;
  onOpenSelectMatchPlayersModal: () => void;
  onOpenNextRoundModal: () => void;
  onResetSession: () => void;
  onOpenLeaderboard: () => void;
  onCallPlayerVoice?: (playerName?: string) => void;
  onUpdateParticipantScore?: (id: string, newScore: number) => void;
}

export const ThreePlayersBar: React.FC<ThreePlayersBarProps> = ({
  matchPlayers,
  totalRosterCount,
  currentTurnIndex,
  roundNumber,
  isTransitioning,
  transitionTimeLeft,
  eliminatedPlayerIds = [],
  lastAnswerResult,
  onAdvanceTurnNow,
  onOpenSelectMatchPlayersModal,
  onOpenNextRoundModal,
  onResetSession,
  onOpenLeaderboard,
  onCallPlayerVoice,
  onUpdateParticipantScore
}) => {
  // Ensure we have 3 match players
  const sessionPlayers = matchPlayers.slice(0, 3);
  const activePlayer = sessionPlayers[currentTurnIndex] || sessionPlayers[0];
  const nextPlayer = sessionPlayers[(currentTurnIndex + 1) % Math.max(sessionPlayers.length, 1)];

  const [editingScorePlayerId, setEditingScorePlayerId] = useState<string | null>(null);
  const [inlineScore, setInlineScore] = useState<string>('0');

  const handleStartScoreEdit = (p: Participant) => {
    setEditingScorePlayerId(p.id);
    setInlineScore((p.score ?? 0).toString());
  };

  const handleSaveScoreEdit = (id: string) => {
    const val = Math.max(0, parseInt(inlineScore, 10) || 0);
    if (onUpdateParticipantScore) {
      onUpdateParticipantScore(id, val);
    }
    setEditingScorePlayerId(null);
  };

  const handleQuickAdjust = (p: Participant, delta: number) => {
    const newScore = Math.max(0, (p.score ?? 0) + delta);
    if (onUpdateParticipantScore) {
      onUpdateParticipantScore(p.id, newScore);
    }
  };

  const eliminatedCount = sessionPlayers.filter((p) => eliminatedPlayerIds.includes(p.id)).length;
  const allEliminated = eliminatedCount === sessionPlayers.length && sessionPlayers.length > 0;

  return (
    <div className="w-full mb-5 space-y-3">
      {/* Session Top Header Bar */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-slate-900/95 via-indigo-950/40 to-slate-900/95 border border-slate-800 backdrop-blur-md shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          {/* Round & Match Details */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 flex-shrink-0">
              <Swords className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  ⚔️ Enfrentamiento de la Ronda
                </span>
                <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  Ronda #{roundNumber}
                </span>
                {eliminatedCount > 0 && (
                  <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/30 flex items-center gap-1">
                    <Skull className="w-3 h-3" />
                    <span>{eliminatedCount} Eliminado(s)</span>
                  </span>
                )}
                <span className="text-[11px] text-slate-400 font-mono">
                  ({totalRosterCount} en banco)
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                <span className="text-rose-300 font-semibold">Regla:</span> Quien responde mal queda <span className="underline decoration-rose-500 font-bold">eliminado automáticamente</span>. Al acabar el intento se eligen los participantes de la siguiente ronda.
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto justify-end">
            {onCallPlayerVoice && (
              <button
                id="btn-voice-call-session"
                type="button"
                onClick={() => onCallPlayerVoice(activePlayer?.name)}
                className="px-3 py-1.5 rounded-xl bg-indigo-950/90 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/60 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                title="Llamar por voz al jugador en turno"
              >
                <Volume2 className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                <span>Llamar a {activePlayer?.name?.split(' ')[0] || 'Jugador'}</span>
              </button>
            )}

            {/* Next Round / Player Chooser Button */}
            <button
              id="btn-open-next-round-chooser"
              type="button"
              onClick={onOpenNextRoundModal}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all cursor-pointer ring-1 ring-white/10"
              title="Configurar qué jugadores van a participar en la siguiente ronda"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Siguiente Ronda / Participantes</span>
            </button>

            <button
              id="btn-choose-3-fighters"
              type="button"
              onClick={onOpenSelectMatchPlayersModal}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 text-xs font-semibold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
              title="Ver banco de jugadores o importar de Excel"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Banco & Excel</span>
            </button>

            <button
              id="btn-reset-session-scores"
              type="button"
              onClick={onResetSession}
              className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
              title="Reiniciar partida a Ronda 1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>

            <button
              id="btn-open-leaderboard-top"
              type="button"
              onClick={onOpenLeaderboard}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Ranking</span>
            </button>
          </div>
        </div>

        {/* The 3 Players Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
          {sessionPlayers.map((player, idx) => {
            const isTurn = idx === currentTurnIndex;
            const playerNum = idx + 1;
            const isEliminated = eliminatedPlayerIds.includes(player?.id);

            return (
              <div
                key={player?.id || idx}
                id={`session-player-card-${playerNum}`}
                className={`relative p-3 rounded-xl border transition-all duration-300 ${
                  isEliminated
                    ? 'bg-rose-950/30 border-rose-800/60 opacity-80'
                    : isTurn
                    ? 'bg-gradient-to-br from-indigo-950/90 to-slate-900 border-indigo-400/80 shadow-lg shadow-indigo-950/80 ring-2 ring-indigo-500/50 scale-[1.02]'
                    : 'bg-slate-950/60 border-slate-800/80 opacity-85 hover:opacity-100'
                }`}
              >
                {/* Active Player / Eliminated Glow Pill */}
                {isEliminated ? (
                  <div className="absolute -top-2.5 left-3 px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black uppercase tracking-widest shadow-md flex items-center gap-1">
                    <Skull className="w-3 h-3" />
                    <span>💀 ELIMINADO</span>
                  </div>
                ) : isTurn ? (
                  <div className="absolute -top-2.5 left-3 px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-extrabold uppercase tracking-widest shadow-md flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    <span>🎯 Turno Activo</span>
                  </div>
                ) : null}

                <div className="flex items-start justify-between gap-2 mt-1">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl ${
                        isEliminated ? 'bg-slate-800' : player?.avatarColor || 'bg-indigo-600'
                      } flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0 ring-2 relative ${
                        isEliminated ? 'ring-rose-600 grayscale' : isTurn ? 'ring-indigo-300' : 'ring-slate-700'
                      }`}
                    >
                      {isEliminated ? '💀' : player?.name ? player.name.charAt(0).toUpperCase() : `J${playerNum}`}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-slate-400">
                          Jugador {playerNum}
                        </span>
                        {isTurn && !isEliminated && onCallPlayerVoice && (
                          <button
                            type="button"
                            onClick={() => onCallPlayerVoice(player?.name)}
                            title="Llamar con voz"
                            className="text-indigo-400 hover:text-indigo-200 transition-colors"
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <h4
                        className={`text-sm font-bold truncate ${
                          isEliminated ? 'text-rose-300 line-through' : 'text-white'
                        }`}
                      >
                        {player?.name || `Jugador ${playerNum}`}
                      </h4>
                      <p className="text-[11px] text-indigo-300/90 truncate flex items-center gap-1">
                        <Briefcase className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{player?.role || 'Participante'}</span>
                      </p>
                    </div>
                  </div>

                  {/* Score & Edit Controls */}
                  <div className="text-right flex-shrink-0">
                    {player && editingScorePlayerId === player.id ? (
                      <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-amber-500 shadow-lg">
                        <button
                          type="button"
                          onClick={() => setInlineScore((prev) => Math.max(0, (parseInt(prev, 10) || 0) - 10).toString())}
                          className="px-1 py-0.5 rounded bg-slate-800 text-rose-300 text-[10px] font-bold hover:bg-slate-700"
                          title="Restar 10"
                        >
                          -10
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={inlineScore}
                          onChange={(e) => setInlineScore(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveScoreEdit(player.id);
                            if (e.key === 'Escape') setEditingScorePlayerId(null);
                          }}
                          className="w-12 px-1 py-0.5 rounded bg-slate-900 border border-amber-500/70 text-xs font-bold text-amber-400 text-center font-mono focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => setInlineScore((prev) => ((parseInt(prev, 10) || 0) + 10).toString())}
                          className="px-1 py-0.5 rounded bg-slate-800 text-emerald-300 text-[10px] font-bold hover:bg-slate-700"
                          title="Sumar 10"
                        >
                          +10
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveScoreEdit(player.id)}
                          className="p-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white"
                          title="Guardar"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingScorePlayerId(null)}
                          className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400"
                          title="Cancelar"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : player ? (
                      <div className="space-y-0.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleQuickAdjust(player, -10)}
                            className="w-4 h-4 rounded bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 text-[9px] font-bold flex items-center justify-center border border-slate-700/60"
                            title="Restar 10 puntos"
                          >
                            -10
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStartScoreEdit(player)}
                            className="group/score flex items-center gap-1 hover:bg-slate-800/80 px-1 py-0.5 rounded-lg transition-colors"
                            title="Clic para editar puntos"
                          >
                            <span className="text-sm font-extrabold font-mono text-amber-400 group-hover/score:underline">
                              {player.score ?? 0} pts
                            </span>
                            <Edit2 className="w-2.5 h-2.5 text-slate-500 group-hover/score:text-amber-400 opacity-60 group-hover/score:opacity-100" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleQuickAdjust(player, 10)}
                            className="w-4 h-4 rounded bg-slate-800 hover:bg-emerald-950 text-slate-400 hover:text-emerald-300 text-[9px] font-bold flex items-center justify-center border border-slate-700/60"
                            title="Sumar 10 puntos"
                          >
                            +10
                          </button>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {player.correctAnswers ?? 0}/{player.cardsAnswered ?? 0} aciertos
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="text-sm font-extrabold font-mono text-amber-400">0 pts</div>
                        <div className="text-[10px] text-slate-400">0/0 aciertos</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* All Eliminated Alert Banner */}
      {allEliminated && !isTransitioning && (
        <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/60 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center gap-3 text-rose-200">
            <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center text-white text-lg font-black flex-shrink-0 shadow-lg shadow-rose-900/50">
              💀
            </div>
            <div>
              <h4 className="text-sm font-black text-white">¡Todos los jugadores de la ronda quedaron eliminados!</h4>
              <p className="text-xs text-rose-300">
                Se acabó el intento. Haz clic para elegir los 3 nuevos participantes del banco para la Siguiente Ronda.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenNextRoundModal}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white text-xs font-black shadow-lg flex items-center gap-2 transition-all cursor-pointer flex-shrink-0"
          >
            <Users className="w-4 h-4" />
            <span>Elegir Participantes Siguiente Ronda</span>
          </button>
        </div>
      )}

      {/* Turn Transition Notification / Countdown Banner when all 3 cards completed */}
      {isTransitioning && lastAnswerResult && (
        <div
          id="transition-banner"
          className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border border-indigo-500/60 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn"
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${
                lastAnswerResult.isCorrect ? 'bg-emerald-600 shadow-emerald-900/50' : 'bg-rose-600 shadow-rose-900/50'
              }`}
            >
              {lastAnswerResult.isCorrect ? '✓' : '💀'}
            </div>

            <div>
              <p className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                <span>{lastAnswerResult.playerName}:</span>
                <span className={lastAnswerResult.isCorrect ? 'text-emerald-400' : 'text-rose-400 font-bold'}>
                  {lastAnswerResult.isCorrect
                    ? `¡Respuesta Correcta! (+${lastAnswerResult.points} pts)`
                    : '¡Respuesta Incorrecta - ELIMINADO AUTOMÁTICAMENTE!'}
                </span>
              </p>
              <p className="text-xs text-indigo-200 mt-0.5 flex items-center gap-1">
                <Shuffle className="w-3 h-3 text-amber-400 animate-spin" />
                <span>
                  Fin del intento de ronda. Abriendo selector de participantes para la Siguiente Ronda...
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-choose-next-round-fast"
              type="button"
              onClick={onOpenNextRoundModal}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Elegir Participantes</span>
            </button>

            <button
              id="btn-advance-turn-now"
              type="button"
              onClick={onAdvanceTurnNow}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Repartir 3 Cartas Ahora</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};


