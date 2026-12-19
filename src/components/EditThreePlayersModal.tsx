import React, { useState } from 'react';
import { X, Users, Check, Briefcase, User, Sparkles } from 'lucide-react';
import { Participant } from '../types';

interface EditThreePlayersModalProps {
  isOpen: boolean;
  onClose: () => void;
  players: Participant[];
  onSavePlayers: (updated: { name: string; role: string; avatarColor: string }[]) => void;
}

const AVATAR_COLOR_OPTIONS = [
  'bg-indigo-600',
  'bg-amber-600',
  'bg-emerald-600',
  'bg-rose-600',
  'bg-purple-600',
  'bg-cyan-600',
  'bg-blue-600',
  'bg-teal-600'
];

export const EditThreePlayersModal: React.FC<EditThreePlayersModalProps> = ({
  isOpen,
  onClose,
  players,
  onSavePlayers
}) => {
  const [p1, setP1] = useState({
    name: players[0]?.name || 'Jugador 1',
    role: players[0]?.role || 'Líder de Equipo',
    avatarColor: players[0]?.avatarColor || 'bg-indigo-600'
  });

  const [p2, setP2] = useState({
    name: players[1]?.name || 'Jugador 2',
    role: players[1]?.role || 'Especialista',
    avatarColor: players[1]?.avatarColor || 'bg-amber-600'
  });

  const [p3, setP3] = useState({
    name: players[2]?.name || 'Jugador 3',
    role: players[2]?.role || 'Coordinador/a',
    avatarColor: players[2]?.avatarColor || 'bg-emerald-600'
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePlayers([
      {
        name: p1.name.trim() || 'Jugador 1',
        role: p1.role.trim() || 'Participante',
        avatarColor: p1.avatarColor
      },
      {
        name: p2.name.trim() || 'Jugador 2',
        role: p2.role.trim() || 'Participante',
        avatarColor: p2.avatarColor
      },
      {
        name: p3.name.trim() || 'Jugador 3',
        role: p3.role.trim() || 'Participante',
        avatarColor: p3.avatarColor
      }
    ]);
    onClose();
  };

  return (
    <div
      id="edit-three-players-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl relative text-left text-slate-100 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Configurar 3 Jugadores de la Sesión
              </h3>
              <p className="text-xs text-slate-400">
                Personaliza el nombre y cargo de cada participante para esta partida.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Player 1 */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Jugador 1
              </span>
              <div className="flex items-center gap-1">
                {AVATAR_COLOR_OPTIONS.slice(0, 4).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setP1((prev) => ({ ...prev, avatarColor: c }))}
                    className={`w-5 h-5 rounded-full ${c} transition-transform ${
                      p1.avatarColor === c ? 'ring-2 ring-white scale-110' : 'opacity-60'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  value={p1.name}
                  onChange={(e) => setP1((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej. Ana Gómez"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Cargo / Puesto
                </label>
                <input
                  type="text"
                  value={p1.role}
                  onChange={(e) => setP1((prev) => ({ ...prev, role: e.target.value }))}
                  placeholder="Ej. Gerente de Proyecto"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Player 2 */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Jugador 2
              </span>
              <div className="flex items-center gap-1">
                {AVATAR_COLOR_OPTIONS.slice(1, 5).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setP2((prev) => ({ ...prev, avatarColor: c }))}
                    className={`w-5 h-5 rounded-full ${c} transition-transform ${
                      p2.avatarColor === c ? 'ring-2 ring-white scale-110' : 'opacity-60'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  value={p2.name}
                  onChange={(e) => setP2((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej. Carlos Pérez"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Cargo / Puesto
                </label>
                <input
                  type="text"
                  value={p2.role}
                  onChange={(e) => setP2((prev) => ({ ...prev, role: e.target.value }))}
                  placeholder="Ej. Diseñador UI/UX"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Player 3 */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Jugador 3
              </span>
              <div className="flex items-center gap-1">
                {AVATAR_COLOR_OPTIONS.slice(2, 6).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setP3((prev) => ({ ...prev, avatarColor: c }))}
                    className={`w-5 h-5 rounded-full ${c} transition-transform ${
                      p3.avatarColor === c ? 'ring-2 ring-white scale-110' : 'opacity-60'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  value={p3.name}
                  onChange={(e) => setP3((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej. Laura Morales"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Cargo / Puesto
                </label>
                <input
                  type="text"
                  value={p3.role}
                  onChange={(e) => setP3((prev) => ({ ...prev, role: e.target.value }))}
                  placeholder="Ej. Desarrolladora Frontend"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-500 hover:to-amber-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Guardar los 3 Jugadores</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
