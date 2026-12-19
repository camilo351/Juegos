import React, { useState } from 'react';
import {
  X,
  UserPlus,
  Trophy,
  Users,
  Flame,
  Trash2,
  Play,
  Download,
  Briefcase,
  User,
  CheckCircle2,
  RotateCcw,
  Skull,
  Heart,
  UserCheck,
  UserX,
  Edit2,
  Check,
  Plus,
  Minus,
  Save
} from 'lucide-react';
import { Participant } from '../types';

interface ParticipantsModalProps {
  isOpen: boolean;
  onClose: () => void;
  participants: Participant[];
  activeParticipantId: string | null;
  eliminatedPlayerIds?: string[];
  onSelectParticipant: (id: string) => void;
  onAddParticipant: (name: string, role: string, avatarColor: string) => void;
  onDeleteParticipant: (id: string) => void;
  onToggleEliminateParticipant?: (id: string) => void;
  onResetEliminations?: () => void;
  onResetParticipantStats: (id: string) => void;
  onUpdateParticipantScore?: (id: string, newScore: number) => void;
  onUpdateParticipant?: (id: string, name: string, role: string, avatarColor: string, score?: number) => void;
}

const AVATAR_COLORS = [
  'bg-rose-500',
  'bg-emerald-500',
  'bg-blue-500',
  'bg-amber-500',
  'bg-purple-500',
  'bg-cyan-500',
  'bg-indigo-500',
  'bg-pink-500'
];

const SUGGESTED_ROLES = [
  'Líder de Proyecto',
  'Desarrollador/a',
  'Diseñador/a UI/UX',
  'Analista de Calidad (QA)',
  'Gerente de Producto',
  'Especialista de RRHH',
  'Consultor/a',
  'Estudiante'
];

export const ParticipantsModal: React.FC<ParticipantsModalProps> = ({
  isOpen,
  onClose,
  participants,
  activeParticipantId,
  eliminatedPlayerIds = [],
  onSelectParticipant,
  onAddParticipant,
  onDeleteParticipant,
  onToggleEliminateParticipant,
  onResetEliminations,
  onResetParticipantStats,
  onUpdateParticipantScore,
  onUpdateParticipant
}) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [error, setError] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'alive' | 'eliminated'>('all');
  const [tab, setTab] = useState<'leaderboard' | 'register'>('leaderboard');

  // Inline Score Editing State
  const [editingScoreId, setEditingScoreId] = useState<string | null>(null);
  const [inlineScoreInput, setInlineScoreInput] = useState<string>('0');

  // Full Participant Editing Modal/Drawer State
  const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editAvatarColor, setEditAvatarColor] = useState(AVATAR_COLORS[0]);
  const [editScore, setEditScore] = useState<number>(0);

  if (!isOpen) return null;

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Por favor ingresa el nombre del participante.');
      return;
    }
    if (!role.trim()) {
      setError('Por favor ingresa el cargo o puesto del participante.');
      return;
    }

    onAddParticipant(name.trim(), role.trim(), avatarColor);
    setName('');
    setRole('');
    setError('');
    setTab('leaderboard');
  };

  const handleStartInlineScoreEdit = (p: Participant) => {
    setEditingScoreId(p.id);
    setInlineScoreInput(p.score.toString());
  };

  const handleSaveInlineScore = (id: string) => {
    const val = Math.max(0, parseInt(inlineScoreInput, 10) || 0);
    if (onUpdateParticipantScore) {
      onUpdateParticipantScore(id, val);
    }
    setEditingScoreId(null);
  };

  const handleQuickAdjustScore = (p: Participant, delta: number) => {
    const newScore = Math.max(0, p.score + delta);
    if (onUpdateParticipantScore) {
      onUpdateParticipantScore(p.id, newScore);
    }
  };

  const handleStartEditParticipant = (p: Participant) => {
    setEditingParticipant(p);
    setEditName(p.name);
    setEditRole(p.role);
    setEditAvatarColor(p.avatarColor || AVATAR_COLORS[0]);
    setEditScore(p.score ?? 0);
  };

  const handleSaveParticipantEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingParticipant) return;
    if (!editName.trim() || !editRole.trim()) return;

    if (onUpdateParticipant) {
      onUpdateParticipant(
        editingParticipant.id,
        editName.trim(),
        editRole.trim(),
        editAvatarColor,
        Math.max(0, editScore)
      );
    } else if (onUpdateParticipantScore) {
      onUpdateParticipantScore(editingParticipant.id, Math.max(0, editScore));
    }
    setEditingParticipant(null);
  };

  const eliminatedCount = participants.filter((p) => eliminatedPlayerIds.includes(p.id)).length;
  const aliveCount = participants.length - eliminatedCount;

  // Sort participants by score descending, then by accuracy
  const sortedParticipants = [...participants].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const accB = b.cardsAnswered > 0 ? b.correctAnswers / b.cardsAnswered : 0;
    const accA = a.cardsAnswered > 0 ? a.correctAnswers / a.cardsAnswered : 0;
    return accB - accA;
  });

  const filteredParticipants = sortedParticipants.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
      p.role.toLowerCase().includes(filterQuery.toLowerCase());

    const isElim = eliminatedPlayerIds.includes(p.id);
    if (!matchesSearch) return false;
    if (statusFilter === 'alive') return !isElim;
    if (statusFilter === 'eliminated') return isElim;
    return true;
  });

  const exportCSV = () => {
    if (participants.length === 0) return;
    const headers =
      'ID,Nombre,Cargo,Estado,Puntos,Aciertos,Preguntas_Respondidas,Precision_Porcentaje,Racha_Actual,Mejor_Racha,Intentos_Jugados\n';
    const rows = sortedParticipants
      .map((p, idx) => {
        const accuracy = p.cardsAnswered > 0 ? Math.round((p.correctAnswers / p.cardsAnswered) * 100) : 0;
        const status = eliminatedPlayerIds.includes(p.id) ? 'Eliminado' : 'Activo';
        return `"${idx + 1}","${p.name.replace(/"/g, '""')}","${p.role.replace(/"/g, '""')}","${status}",${p.score},${p.correctAnswers},${p.cardsAnswered},${accuracy}%,${p.streak},${p.bestStreak},${p.roundsPlayed}`;
      })
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `trivia_participantes_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      id="participants-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="participants-modal-content"
        className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-5 sm:p-6 text-slate-200 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-rose-500/20 to-indigo-500/20 border border-amber-500/30 text-amber-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white leading-tight flex items-center gap-2 flex-wrap">
                Control de Participantes
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                  {participants.length} {participants.length === 1 ? 'jugador' : 'jugadores'}
                </span>
                {eliminatedCount > 0 && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-800 flex items-center gap-1">
                    <Skull className="w-3 h-3 text-rose-400" />
                    <span>{eliminatedCount} eliminados</span>
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                Gestiona el banco de jugadores, estados de eliminación (guardados entre rondas) y tabla de posiciones
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {eliminatedCount > 0 && onResetEliminations && (
              <button
                id="btn-revive-all-participants"
                type="button"
                onClick={() => {
                  if (window.confirm('¿Deseas revivir a todos los participantes eliminados para que puedan volver a jugar?')) {
                    onResetEliminations();
                  }
                }}
                className="hidden sm:flex px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 text-xs font-bold items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                title="Revivir a todos los jugadores eliminados"
              >
                <Heart className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                <span>Revivir a Todos</span>
              </button>
            )}
            <button
              id="btn-close-participants-modal"
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation & Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 my-4 flex-shrink-0">
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 w-full sm:w-auto">
            <button
              id="tab-leaderboard"
              type="button"
              onClick={() => setTab('leaderboard')}
              className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                tab === 'leaderboard'
                  ? 'bg-amber-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Tabla de Posiciones ({participants.length})</span>
            </button>
            <button
              id="tab-register"
              type="button"
              onClick={() => setTab('register')}
              className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                tab === 'register'
                  ? 'bg-amber-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Nuevo Jugador</span>
            </button>
          </div>

          {tab === 'leaderboard' && (
            <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap justify-between">
              {/* Status Filter Tabs */}
              <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    statusFilter === 'all' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Todos ({participants.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('alive')}
                  className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                    statusFilter === 'alive'
                      ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-800/80'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <UserCheck className="w-3 h-3 text-emerald-400" />
                  <span>Activos ({aliveCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('eliminated')}
                  className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                    statusFilter === 'eliminated'
                      ? 'bg-rose-950 text-rose-300 font-bold border border-rose-800/80'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <UserX className="w-3 h-3 text-rose-400" />
                  <span>Eliminados ({eliminatedCount})</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="search-participants"
                  type="text"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Buscar jugador o cargo..."
                  className="w-full sm:w-44 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                {participants.length > 0 && (
                  <button
                    id="btn-export-csv"
                    type="button"
                    onClick={exportCSV}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors flex-shrink-0 cursor-pointer"
                    title="Descargar ranking en formato CSV"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto pr-1">
          {tab === 'register' ? (
            /* Registration Form */
            <form onSubmit={handleRegister} className="space-y-4 max-w-lg mx-auto py-2">
              <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800/80 space-y-4">
                {error && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-300 text-xs">
                    {error}
                  </div>
                )}

                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>Nombre y Apellido:</span>
                  </label>
                  <input
                    id="input-participant-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej: Carlos Mendoza, Andrea Silva..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    autoFocus
                    required
                  />
                </div>

                {/* Role / Cargo */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Cargo o Rol en la Organización:</span>
                  </label>
                  <input
                    id="input-participant-role"
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Ej: Especialista de Innovación, Desarrollador..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    required
                  />

                  {/* Quick role suggestions */}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {SUGGESTED_ROLES.map((sRole) => (
                      <button
                        key={sRole}
                        type="button"
                        onClick={() => setRole(sRole)}
                        className="px-2 py-0.5 rounded-md bg-slate-800/80 hover:bg-slate-700 text-[11px] text-slate-300 border border-slate-700 transition-colors"
                      >
                        {sRole}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Avatar Color */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Color de Ficha / Avatar:
                  </label>
                  <div className="flex items-center gap-2">
                    {AVATAR_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setAvatarColor(c)}
                        className={`w-7 h-7 rounded-full ${c} transition-all transform ${
                          avatarColor === c ? 'ring-2 ring-white scale-110 shadow-md' : 'opacity-70 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  id="btn-cancel-register"
                  type="button"
                  onClick={() => setTab('leaderboard')}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  id="btn-submit-register"
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-xs font-bold text-white shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Registrar Participante</span>
                </button>
              </div>
            </form>
          ) : (
            /* Leaderboard / List */
            <div>
              {participants.length === 0 ? (
                <div className="text-center py-10 px-4 bg-slate-950/50 rounded-2xl border border-slate-800/60">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-400 mx-auto flex items-center justify-center mb-3">
                    <Users className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-200">No hay participantes registrados todavía</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    Agrega los nombres y cargos de las personas que van a jugar para llevar el puntaje individual de cada uno.
                  </p>
                  <button
                    id="btn-first-register"
                    type="button"
                    onClick={() => setTab('register')}
                    className="mt-4 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white inline-flex items-center gap-1.5 shadow-md transition-all"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Agregar Primer Participante</span>
                  </button>
                </div>
              ) : filteredParticipants.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No se encontraron participantes con los filtros seleccionados.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredParticipants.map((p, index) => {
                    const isCurrent = p.id === activeParticipantId;
                    const isEliminated = eliminatedPlayerIds.includes(p.id);
                    const accuracy = p.cardsAnswered > 0 ? Math.round((p.correctAnswers / p.cardsAnswered) * 100) : 0;

                    let rankBadge = (
                      <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 text-xs font-mono font-bold flex items-center justify-center">
                        #{index + 1}
                      </span>
                    );
                    if (index === 0 && p.score > 0) {
                      rankBadge = (
                        <span className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs font-bold flex items-center justify-center" title="1er Lugar">
                          🥇
                        </span>
                      );
                    } else if (index === 1 && p.score > 0) {
                      rankBadge = (
                        <span className="w-6 h-6 rounded-full bg-slate-300/20 border border-slate-300/50 text-slate-200 text-xs font-bold flex items-center justify-center" title="2do Lugar">
                          🥈
                        </span>
                      );
                    } else if (index === 2 && p.score > 0) {
                      rankBadge = (
                        <span className="w-6 h-6 rounded-full bg-amber-700/20 border border-amber-700/50 text-amber-500 text-xs font-bold flex items-center justify-center" title="3er Lugar">
                          🥉
                        </span>
                      );
                    }

                    return (
                      <div
                        key={p.id}
                        id={`participant-card-${p.id}`}
                        className={`p-3 sm:p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                          isEliminated
                            ? 'bg-rose-950/20 border-rose-900/50 opacity-90'
                            : isCurrent
                            ? 'bg-amber-950/30 border-amber-500/60 ring-1 ring-amber-500/40 shadow-lg shadow-amber-500/10'
                            : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                        }`}
                      >
                        {/* Player info & Avatar */}
                        <div className="flex items-center gap-3 min-w-0">
                          {rankBadge}
                          <div className={`relative w-9 h-9 rounded-xl ${p.avatarColor || 'bg-indigo-500'} flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0`}>
                            {p.name.charAt(0).toUpperCase()}
                            {isEliminated && (
                              <span className="absolute -bottom-1 -right-1 text-xs bg-slate-950 rounded-full border border-rose-500/50 p-0.5 leading-none" title="Eliminado">
                                💀
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className={`text-sm font-bold truncate ${isEliminated ? 'text-rose-200 line-through' : 'text-white'}`}>
                                {p.name}
                              </h4>
                              {isEliminated && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-950/90 text-rose-300 border border-rose-800">
                                  💀 Eliminado
                                </span>
                              )}
                              {isCurrent && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                                  Turno Actual
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 truncate flex items-center gap-1">
                              <Briefcase className="w-3 h-3 text-slate-500" />
                              <span>{p.role}</span>
                            </p>
                          </div>
                        </div>

                        {/* Player Metrics & Actions */}
                        <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
                          {/* Score with Interactive Edit */}
                          <div className="text-left sm:text-right bg-slate-900/90 px-2.5 py-1.5 rounded-xl border border-slate-800">
                            <span className="text-[10px] text-slate-400 uppercase font-semibold block leading-none mb-1">Puntos</span>
                            
                            {editingScoreId === p.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setInlineScoreInput((prev) => Math.max(0, (parseInt(prev, 10) || 0) - 10).toString())}
                                  className="px-1 py-0.5 rounded bg-slate-800 text-rose-300 text-[10px] font-bold hover:bg-slate-700"
                                  title="Restar 10"
                                >
                                  -10
                                </button>
                                <input
                                  type="number"
                                  min="0"
                                  value={inlineScoreInput}
                                  onChange={(e) => setInlineScoreInput(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveInlineScore(p.id);
                                    if (e.key === 'Escape') setEditingScoreId(null);
                                  }}
                                  className="w-14 px-1 py-0.5 rounded bg-slate-950 border border-amber-500 text-xs font-bold text-amber-400 text-center font-mono focus:outline-none"
                                  autoFocus
                                />
                                <button
                                  type="button"
                                  onClick={() => setInlineScoreInput((prev) => ((parseInt(prev, 10) || 0) + 10).toString())}
                                  className="px-1 py-0.5 rounded bg-slate-800 text-emerald-300 text-[10px] font-bold hover:bg-slate-700"
                                  title="Sumar 10"
                                >
                                  +10
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveInlineScore(p.id)}
                                  className="p-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white"
                                  title="Guardar puntos"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingScoreId(null)}
                                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400"
                                  title="Cancelar"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdjustScore(p, -10)}
                                  className="w-5 h-5 rounded bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 text-[10px] font-bold flex items-center justify-center border border-slate-700/60 transition-colors"
                                  title="Restar 10 puntos"
                                >
                                  -10
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleStartInlineScoreEdit(p)}
                                  className="group/score flex items-center gap-1 px-1.5 py-0.5 rounded-lg hover:bg-slate-800 transition-colors"
                                  title="Clic para editar puntos numéricamente"
                                >
                                  <span className="text-sm font-extrabold text-amber-400 font-mono leading-tight group-hover/score:underline">
                                    {p.score}
                                  </span>
                                  <Edit2 className="w-2.5 h-2.5 text-slate-500 group-hover/score:text-amber-400 opacity-60 group-hover/score:opacity-100" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleQuickAdjustScore(p, 10)}
                                  className="w-5 h-5 rounded bg-slate-800 hover:bg-emerald-950 text-slate-400 hover:text-emerald-300 text-[10px] font-bold flex items-center justify-center border border-slate-700/60 transition-colors"
                                  title="Sumar 10 puntos"
                                >
                                  +10
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Accuracy */}
                          <div className="text-left sm:text-right">
                            <span className="text-[10px] text-slate-400 uppercase font-semibold block leading-none">Aciertos</span>
                            <span className="text-xs font-semibold text-slate-200 font-mono leading-tight">
                              {p.correctAnswers}/{p.cardsAnswered} <span className="text-[10px] text-slate-400">({accuracy}%)</span>
                            </span>
                          </div>

                          {/* Streak */}
                          <div className="text-left sm:text-right">
                            <span className="text-[10px] text-slate-400 uppercase font-semibold block leading-none">Mejor Racha</span>
                            <span className="text-xs font-semibold text-orange-400 font-mono leading-tight flex items-center sm:justify-end gap-0.5">
                              <Flame className="w-3 h-3" /> {p.bestStreak}
                            </span>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1 ml-1 flex-shrink-0">
                            {/* Edit Participant Button */}
                            <button
                              id={`btn-edit-participant-${p.id}`}
                              type="button"
                              onClick={() => handleStartEditParticipant(p)}
                              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-indigo-300 transition-colors cursor-pointer"
                              title="Editar datos y puntos del participante"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Toggle Elimination / Revive */}
                            {onToggleEliminateParticipant && (
                              <button
                                id={`btn-toggle-elim-${p.id}`}
                                type="button"
                                onClick={() => onToggleEliminateParticipant(p.id)}
                                className={`px-2 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-all cursor-pointer ${
                                  isEliminated
                                    ? 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border-emerald-700/60'
                                    : 'bg-rose-950/40 hover:bg-rose-950 text-rose-300 border-rose-800/60'
                                }`}
                                title={isEliminated ? 'Revivir jugador (habilitar para rondas)' : 'Marcar como eliminado (bloquear de rondas)'}
                              >
                                {isEliminated ? (
                                  <>
                                    <Heart className="w-3 h-3 text-emerald-400 fill-emerald-400" />
                                    <span className="hidden md:inline">Revivir</span>
                                  </>
                                ) : (
                                  <>
                                    <Skull className="w-3 h-3 text-rose-400" />
                                    <span className="hidden md:inline">Eliminar</span>
                                  </>
                                )}
                              </button>
                            )}

                            {!isCurrent && !isEliminated ? (
                              <button
                                id={`btn-play-as-${p.id}`}
                                type="button"
                                onClick={() => {
                                  onSelectParticipant(p.id);
                                  onClose();
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                                title="Seleccionar para jugar el siguiente turno"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                <span>Jugar</span>
                              </button>
                            ) : isCurrent ? (
                              <span className="p-1.5 text-amber-400 text-xs font-semibold flex items-center gap-1" title="Turno activo">
                                <CheckCircle2 className="w-4 h-4" />
                              </span>
                            ) : null}

                            <button
                              id={`btn-reset-stats-${p.id}`}
                              type="button"
                              onClick={() => {
                                if (window.confirm(`¿Reiniciar puntuación de ${p.name}?`)) {
                                  onResetParticipantStats(p.id);
                                }
                              }}
                              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-amber-400 transition-colors cursor-pointer"
                              title="Reiniciar puntos del participante"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>

                            <button
                              id={`btn-delete-${p.id}`}
                              type="button"
                              onClick={() => {
                                if (window.confirm(`¿Eliminar definitivamente a ${p.name} (${p.role}) del banco de jugadores?`)) {
                                  onDeleteParticipant(p.id);
                                }
                              }}
                              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Borrar jugador definitivamente"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Full Participant & Points Edit Modal */}
      {editingParticipant && (
        <div
          id="modal-edit-participant-sub"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setEditingParticipant(null)}
        >
          <div
            className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-amber-400" />
                <span>Editar Participante y Puntos</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingParticipant(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveParticipantEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Cargo / Rol</label>
                <input
                  type="text"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              {/* Edit Score Field */}
              <div className="p-3 bg-slate-950 rounded-xl border border-amber-500/40">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-amber-400">Puntuación (Puntos)</label>
                  <span className="text-[10px] text-slate-400">Puntaje actual en torneo</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditScore((s) => Math.max(0, s - 10))}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-rose-300 text-xs font-bold border border-slate-700"
                  >
                    -10
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={editScore}
                    onChange={(e) => setEditScore(Math.max(0, parseInt(e.target.value, 10) || 0))}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm font-extrabold text-amber-400 font-mono text-center focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setEditScore((s) => s + 10)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-950 text-emerald-300 text-xs font-bold border border-slate-700"
                  >
                    +10
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Color de Avatar</label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setEditAvatarColor(c)}
                      className={`w-7 h-7 rounded-xl ${c} transition-all ${
                        editAvatarColor === c ? 'ring-2 ring-white scale-110 shadow-lg' : 'opacity-60 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingParticipant(null)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-600/30"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Guardar Cambios</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
