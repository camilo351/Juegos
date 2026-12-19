import React, { useState, useMemo } from 'react';
import {
  X,
  Swords,
  CheckCircle2,
  Skull,
  ArrowRight,
  Shuffle,
  Users,
  Briefcase,
  Plus,
  Sparkles,
  Trophy,
  RefreshCw,
  Search,
  UserCheck,
  AlertTriangle
} from 'lucide-react';
import { Participant } from '../types';

interface NextRoundSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRound: number;
  participants: Participant[];
  previousMatchPlayers: Participant[];
  eliminatedPlayerIds: string[];
  onStartNextRound: (newPlayerIds: [string, string, string]) => void;
  onAddNewParticipant: (name: string, role: string, avatarColor: string) => string;
}

export const NextRoundSelectModal: React.FC<NextRoundSelectModalProps> = ({
  isOpen,
  onClose,
  currentRound,
  participants,
  previousMatchPlayers,
  eliminatedPlayerIds,
  onStartNextRound,
  onAddNewParticipant
}) => {
  // Candidate 3 players for next round
  const [selectedIds, setSelectedIds] = useState<[string, string, string]>(() => {
    const p1 = previousMatchPlayers[0]?.id || participants[0]?.id || '';
    const p2 = previousMatchPlayers[1]?.id || participants[1]?.id || '';
    const p3 = previousMatchPlayers[2]?.id || participants[2]?.id || '';
    return [p1, p2, p3];
  });

  // Active slot being changed (0, 1, 2 or null)
  const [activeSlotToChange, setActiveSlotToChange] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerRole, setNewPlayerRole] = useState('Participante');

  // Synchronize when modal opens
  React.useEffect(() => {
    if (isOpen) {
      // If some previous players were eliminated, auto-suggest replacements if available
      const initial: [string, string, string] = [
        previousMatchPlayers[0]?.id || '',
        previousMatchPlayers[1]?.id || '',
        previousMatchPlayers[2]?.id || ''
      ];

      // Replace eliminated or empty players with available non-eliminated candidates from roster
      const availableBench = participants.filter(
        (p) => !eliminatedPlayerIds.includes(p.id)
      );

      const usedIds = new Set<string>();

      for (let i = 0; i < 3; i++) {
        const currentId = initial[i];
        if (currentId && !eliminatedPlayerIds.includes(currentId) && !usedIds.has(currentId)) {
          usedIds.add(currentId);
        } else {
          // Find next available non-eliminated candidate
          const replacement = availableBench.find((p) => !usedIds.has(p.id));
          if (replacement) {
            initial[i] = replacement.id;
            usedIds.add(replacement.id);
          } else {
            // If bench is smaller than 3, fallback to first available
            initial[i] = availableBench[0]?.id || '';
          }
        }
      }

      setSelectedIds(initial);
      setActiveSlotToChange(null);
      setSearchQuery('');
      setShowQuickAdd(false);
    }
  }, [isOpen, previousMatchPlayers, eliminatedPlayerIds, participants]);

  // Selected player objects
  const selectedPlayers = useMemo(() => {
    return selectedIds.map((id, index) => {
      return (
        participants.find((p) => p.id === id) ||
        participants[index] || {
          id: `fallback-${index}`,
          name: `Jugador ${index + 1}`,
          role: 'Participante',
          score: 0,
          roundsPlayed: 0,
          cardsAnswered: 0,
          correctAnswers: 0,
          streak: 0,
          bestStreak: 0,
          avatarColor: 'bg-indigo-600',
          createdAt: Date.now()
        }
      );
    });
  }, [participants, selectedIds]);

  // Filtered bench list for modal picker
  const filteredParticipants = useMemo(() => {
    let list = participants;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
      );
    }
    return list;
  }, [participants, searchQuery]);

  // Available alive players count
  const aliveParticipants = useMemo(() => {
    return participants.filter((p) => !eliminatedPlayerIds.includes(p.id));
  }, [participants, eliminatedPlayerIds]);

  // Auto-replace eliminated players with fresh participants from roster
  const handleAutoReplaceEliminated = () => {
    const used = new Set<string>();
    const next: [string, string, string] = ['', '', ''];

    // First keep survivors from previous match (ONLY if they are NOT eliminated)
    previousMatchPlayers.forEach((prevP, idx) => {
      if (prevP && !eliminatedPlayerIds.includes(prevP.id)) {
        next[idx] = prevP.id;
        used.add(prevP.id);
      }
    });

    // Find replacements from bench for eliminated slots
    const available = participants.filter((p) => !used.has(p.id) && !eliminatedPlayerIds.includes(p.id));
    let availIdx = 0;

    for (let i = 0; i < 3; i++) {
      if (!next[i]) {
        if (availIdx < available.length) {
          next[i] = available[availIdx].id;
          used.add(available[availIdx].id);
          availIdx++;
        } else {
          // Fallback to any remaining non-eliminated player
          const fallback = participants.find((p) => !eliminatedPlayerIds.includes(p.id) && !used.has(p.id));
          if (fallback) {
            next[i] = fallback.id;
            used.add(fallback.id);
          }
        }
      }
    }

    setSelectedIds([
      next[0] || selectedIds[0],
      next[1] || selectedIds[1],
      next[2] || selectedIds[2]
    ]);
  };

  // Random 3 players - strictly from non-eliminated participants!
  const handleRandomize3 = () => {
    const eligible = participants.filter((p) => !eliminatedPlayerIds.includes(p.id));
    if (eligible.length < 3) {
      if (eligible.length > 0) {
        const shuffled = [...eligible].sort(() => 0.5 - Math.random());
        const next: [string, string, string] = [
          shuffled[0]?.id || selectedIds[0],
          shuffled[1]?.id || selectedIds[1] || shuffled[0]?.id,
          shuffled[2]?.id || selectedIds[2] || shuffled[0]?.id
        ];
        setSelectedIds(next);
      }
      return;
    }
    const shuffled = [...eligible].sort(() => 0.5 - Math.random());
    setSelectedIds([shuffled[0].id, shuffled[1].id, shuffled[2].id]);
  };

  // Select a player for the currently active slot (Block eliminated players!)
  const handleSelectPlayerForSlot = (playerId: string) => {
    if (activeSlotToChange === null) return;
    if (eliminatedPlayerIds.includes(playerId)) {
      return; // Forbidden: player is eliminated!
    }
    const next = [...selectedIds] as [string, string, string];
    next[activeSlotToChange] = playerId;
    setSelectedIds(next);
    setActiveSlotToChange(null);
  };

  // Quick add player and assign to active slot
  const handleCreateQuickPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayerName.trim()) return;

    const colors = ['bg-indigo-600', 'bg-amber-600', 'bg-emerald-600', 'bg-rose-600', 'bg-cyan-600', 'bg-purple-600'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const newId = onAddNewParticipant(newPlayerName.trim(), newPlayerRole.trim() || 'Participante', randomColor);

    if (activeSlotToChange !== null) {
      const next = [...selectedIds] as [string, string, string];
      next[activeSlotToChange] = newId;
      setSelectedIds(next);
      setActiveSlotToChange(null);
    }

    setNewPlayerName('');
    setShowQuickAdd(false);
  };

  // Has duplicate players chosen
  const hasDuplicates = useMemo(() => {
    return new Set(selectedIds).size < 3;
  }, [selectedIds]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div
        id="next-round-select-modal"
        className="relative w-full max-w-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950/90 border border-indigo-500/40 rounded-3xl shadow-2xl overflow-hidden my-auto"
      >
        {/* Header Bar */}
        <div className="relative p-5 sm:p-6 bg-gradient-to-r from-indigo-900/90 via-purple-900/70 to-amber-900/50 border-b border-indigo-500/30">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 flex-shrink-0">
              <Swords className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  🏁 Fin del Intento / Ronda #{currentRound}
                </span>
                <span className="text-xs font-bold text-indigo-300">
                  Preparación para la Ronda #{currentRound + 1}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                ¿Quiénes van a participar en la Siguiente Ronda?
              </h2>
              <p className="text-xs sm:text-sm text-indigo-200/90 mt-0.5">
                Los jugadores que respondieron mal quedaron eliminados automáticamente. Selecciona o rota a los 3 participantes para el próximo desafío.
              </p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Section 1: Previous Round Summary */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Resumen de la Ronda Recién Finalizada (#{currentRound})</span>
              </h3>
              <span className="text-[11px] text-slate-400">
                {eliminatedPlayerIds.length} eliminado(s) de {previousMatchPlayers.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {previousMatchPlayers.map((player, idx) => {
                const isEliminated = eliminatedPlayerIds.includes(player.id);
                return (
                  <div
                    key={player.id || idx}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 transition-all ${
                      isEliminated
                        ? 'bg-rose-950/40 border-rose-800/60 text-rose-200'
                        : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg ${
                          player.avatarColor || 'bg-indigo-600'
                        } flex items-center justify-center text-white font-bold text-xs flex-shrink-0 relative`}
                      >
                        {player.name ? player.name.charAt(0).toUpperCase() : `J${idx + 1}`}
                        {isEliminated && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center text-[9px] font-black">
                            💀
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{player.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{player.role}</div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      {isEliminated ? (
                        <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1">
                          <Skull className="w-2.5 h-2.5" />
                          <span>Eliminado</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>Avanza</span>
                        </span>
                      )}
                      <div className="text-[10px] font-mono text-amber-400 mt-0.5">
                        {player.score} pts
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: 3 Next Round Slots */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" />
                  <span>Alineación de 3 Jugadores para la Ronda #{currentRound + 1}</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Haz clic en cualquier jugador para cambiarlo por otro del banco.
                </p>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2 flex-wrap">
                {eliminatedPlayerIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAutoReplaceEliminated}
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/40 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Mantiene a los sobrevivientes y cambia los eliminados por gente fresca del banco"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Auto-Reemplazar Eliminados</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleRandomize3}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Elegir 3 participantes al azar del banco"
                >
                  <Shuffle className="w-3.5 h-3.5 text-indigo-400" />
                  <span>3 Aleatorios</span>
                </button>
              </div>
            </div>

            {/* The 3 Slots Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {selectedPlayers.map((player, slotIndex) => {
                const slotNum = slotIndex + 1;
                const isChangingThis = activeSlotToChange === slotIndex;
                const isEliminated = eliminatedPlayerIds.includes(player.id);
                const wasInPrevious = previousMatchPlayers.some((p) => p.id === player.id);

                return (
                  <div
                    key={slotIndex}
                    onClick={() => setActiveSlotToChange(isChangingThis ? null : slotIndex)}
                    className={`relative p-4 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                      isEliminated
                        ? 'bg-rose-950/40 border-rose-500 shadow-lg shadow-rose-950/40'
                        : isChangingThis
                        ? 'bg-indigo-950 border-amber-400 shadow-xl shadow-indigo-950 ring-2 ring-amber-400/50 scale-[1.02]'
                        : 'bg-slate-900/90 border-indigo-500/30 hover:border-indigo-400 hover:bg-slate-800/90'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        Jugador {slotNum}
                      </span>
                      <span className={`text-[10px] font-semibold flex items-center gap-1 ${isEliminated ? 'text-rose-400' : 'text-amber-400'}`}>
                        <RefreshCw className="w-2.5 h-2.5" />
                        <span>{isChangingThis ? 'Seleccionando...' : isEliminated ? '¡Reemplazar!' : 'Cambiar'}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl ${
                          player.avatarColor || 'bg-indigo-600'
                        } flex items-center justify-center text-white font-extrabold text-base shadow-md flex-shrink-0 relative`}
                      >
                        {player.name ? player.name.charAt(0).toUpperCase() : `J${slotNum}`}
                        {isEliminated && (
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-rose-600 border border-white text-white flex items-center justify-center text-[10px]">
                            💀
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h4 className={`text-sm font-black truncate ${isEliminated ? 'text-rose-300 line-through' : 'text-white'}`}>
                          {player.name}
                        </h4>
                        <p className="text-xs text-indigo-300/90 truncate flex items-center gap-1 mt-0.5">
                          <Briefcase className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{player.role}</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-mono">{player.score} pts acum.</span>
                      {isEliminated ? (
                        <span className="text-rose-400 font-extrabold flex items-center gap-1">
                          <Skull className="w-3 h-3" /> Eliminado (Bloqueado)
                        </span>
                      ) : wasInPrevious ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Sobreviviente
                        </span>
                      ) : (
                        <span className="text-indigo-300 font-bold flex items-center gap-1">
                          <UserCheck className="w-3 h-3" /> Nuevo Ingreso
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Error notifications */}
            {selectedPlayers.some((p) => eliminatedPlayerIds.includes(p.id)) && (
              <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-600 text-rose-200 text-xs flex items-center gap-2">
                <Skull className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>
                  <strong>Jugador(es) eliminados en la alineación:</strong> Quienes respondieron mal quedan eliminados del torneo y no pueden volver a seleccionarse. Haz clic en su tarjeta para sustituirlos por participantes disponibles.
                </span>
              </div>
            )}

            {hasDuplicates && (
              <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-700/60 text-amber-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>
                  Hay jugadores repetidos en los 3 puestos. Por favor elige 3 personas diferentes.
                </span>
              </div>
            )}

            {aliveParticipants.length < 3 && (
              <div className="p-3 rounded-xl bg-indigo-950/80 border border-indigo-500/50 text-indigo-200 text-xs flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>
                    Quedan {aliveParticipants.length} participante(s) activos sin eliminar. Agrega nuevos jugadores al banco para completar los 3 cupos.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSlotToChange(0);
                    setShowQuickAdd(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>+ Crear Jugador</span>
                </button>
              </div>
            )}
          </div>

          {/* Section 3: Player Selection Drawer / Quick Add when a slot is clicked */}
          {activeSlotToChange !== null && (
            <div className="p-4 rounded-2xl bg-indigo-950/60 border border-indigo-500/50 space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-amber-400" />
                    <span>Seleccionar quién ocupará el puesto de «Jugador {activeSlotToChange + 1}»</span>
                  </h4>
                  <p className="text-[11px] text-indigo-200">
                    Elige un participante activo del banco (los eliminados están bloqueados) o registra uno nuevo.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQuickAdd(!showQuickAdd)}
                  className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>{showQuickAdd ? 'Ver Lista' : 'Crear Jugador'}</span>
                </button>
              </div>

              {showQuickAdd ? (
                /* Quick Add Player Form */
                <form
                  onSubmit={handleCreateQuickPlayer}
                  className="p-3.5 rounded-xl bg-slate-900 border border-indigo-500/40 space-y-3"
                >
                  <h5 className="text-xs font-bold text-white">
                    Agregar nuevo jugador y asignar a Jugador {activeSlotToChange + 1}
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-300 mb-1">
                        Nombre Completo *
                      </label>
                      <input
                        type="text"
                        value={newPlayerName}
                        onChange={(e) => setNewPlayerName(e.target.value)}
                        placeholder="Ej: Laura Martínez"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-400"
                        autoFocus
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-300 mb-1">
                        Cargo / Puesto
                      </label>
                      <input
                        type="text"
                        value={newPlayerRole}
                        onChange={(e) => setNewPlayerRole(e.target.value)}
                        placeholder="Ej: Especialista de TI"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-400"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowQuickAdd(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={!newPlayerName.trim()}
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold"
                    >
                      Guardar y Asignar
                    </button>
                  </div>
                </form>
              ) : (
                /* Filter and Bench Selection List */
                <div className="space-y-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar jugador por nombre o cargo..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
                    {filteredParticipants.map((p) => {
                      const isAlreadySelected = selectedIds.includes(p.id);
                      const isCurrentSlot = selectedIds[activeSlotToChange] === p.id;
                      const isEliminated = eliminatedPlayerIds.includes(p.id);

                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={isEliminated}
                          onClick={() => !isEliminated && handleSelectPlayerForSlot(p.id)}
                          className={`p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                            isEliminated
                              ? 'bg-rose-950/25 border-rose-900/40 text-rose-400/70 opacity-50 cursor-not-allowed'
                              : isCurrentSlot
                              ? 'bg-amber-500/20 border-amber-400 text-white cursor-pointer'
                              : isAlreadySelected
                              ? 'bg-slate-900/40 border-slate-800 text-slate-500 opacity-60 cursor-pointer'
                              : 'bg-slate-900/90 border-slate-800 hover:border-indigo-400 hover:bg-slate-800 text-slate-200 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-lg ${
                                p.avatarColor || 'bg-indigo-600'
                              } flex items-center justify-center text-white font-bold text-xs flex-shrink-0 relative`}
                            >
                              {p.name ? p.name.charAt(0).toUpperCase() : 'J'}
                              {isEliminated && (
                                <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-600 text-white flex items-center justify-center text-[8px]">
                                  💀
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className={`text-xs font-bold truncate ${isEliminated ? 'line-through text-slate-400' : ''}`}>
                                {p.name}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">{p.role}</div>
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0">
                            {isEliminated ? (
                              <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-rose-950/80 border border-rose-800/60 text-rose-300 flex items-center gap-0.5">
                                <Skull className="w-2.5 h-2.5" /> Eliminado
                              </span>
                            ) : isCurrentSlot ? (
                              <span className="text-[10px] text-amber-400 font-extrabold">Elegido</span>
                            ) : isAlreadySelected ? (
                              <span className="text-[10px] text-slate-500">En otro slot</span>
                            ) : (
                              <span className="text-[10px] text-indigo-400 font-bold hover:text-indigo-300">Asignar</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-950/90 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-400 text-center sm:text-left">
            🎯 Se repartirán <strong>3 cartas secretas nuevas</strong> y comenzará el Jugador 1 por voz.
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer flex-1 sm:flex-initial"
            >
              Cancelar
            </button>

            <button
              id="btn-start-next-round-confirmed"
              type="button"
              disabled={
                hasDuplicates ||
                selectedPlayers.some((p) => eliminatedPlayerIds.includes(p.id)) ||
                selectedIds.some((id) => !id)
              }
              onClick={() => {
                onStartNextRound(selectedIds);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-indigo-600 to-amber-600 hover:from-emerald-500 hover:via-indigo-500 hover:to-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-black shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer flex-1 sm:flex-initial"
            >
              <Swords className="w-4 h-4" />
              <span>¡Iniciar Ronda #{currentRound + 1} con estos Jugadores!</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
