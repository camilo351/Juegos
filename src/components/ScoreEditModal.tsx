import React, { useState, useEffect } from 'react';
import { X, Trophy, Plus, Minus, Check, RotateCcw, Sparkles } from 'lucide-react';
import { Participant } from '../types';

interface ScoreEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  participant: Participant | null;
  onSaveScore: (participantId: string, newScore: number) => void;
}

export const ScoreEditModal: React.FC<ScoreEditModalProps> = ({
  isOpen,
  onClose,
  participant,
  onSaveScore
}) => {
  const [score, setScore] = useState<number>(0);

  useEffect(() => {
    if (participant) {
      setScore(participant.score ?? 0);
    }
  }, [participant, isOpen]);

  if (!isOpen || !participant) return null;

  const handleAdjust = (delta: number) => {
    setScore((prev) => Math.max(0, prev + delta));
  };

  const handleReset = () => {
    setScore(0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = Math.max(0, isNaN(score) ? 0 : score);
    onSaveScore(participant.id, valid);
    onClose();
  };

  return (
    <div
      id="score-edit-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="score-edit-modal-content"
        className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 text-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                Modificar Puntos
              </h2>
              <p className="text-xs text-slate-400">
                Ajusta la puntuación acumulada del jugador
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Profile Preview */}
        <div className="my-5 p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl ${
              participant.avatarColor || 'bg-indigo-600'
            } flex items-center justify-center text-white font-extrabold text-lg shadow-md flex-shrink-0`}
          >
            {participant.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-white truncate">{participant.name}</h3>
            <p className="text-xs text-slate-400 truncate">{participant.role}</p>
            <div className="text-[11px] text-indigo-300 font-mono mt-0.5">
              {participant.correctAnswers}/{participant.cardsAnswered} aciertos registrados
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-500 uppercase font-semibold block">Actual</span>
            <span className="text-base font-extrabold text-slate-300 font-mono">
              {participant.score ?? 0} pts
            </span>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Big Score Display and Input */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-amber-500/30 text-center">
            <label className="block text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">
              Nueva Puntuación
            </label>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleAdjust(-10)}
                className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-400 font-extrabold text-sm border border-slate-700 flex items-center justify-center transition-all cursor-pointer"
                title="Restar 10 puntos"
              >
                -10
              </button>
              <button
                type="button"
                onClick={() => handleAdjust(-1)}
                className="w-8 h-8 rounded-lg bg-slate-850 hover:bg-slate-700 text-slate-300 font-bold text-xs border border-slate-700 flex items-center justify-center transition-all cursor-pointer"
                title="Restar 1 punto"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>

              <input
                id="input-edit-participant-score"
                type="number"
                min="0"
                max="99999"
                value={score}
                onChange={(e) => setScore(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-28 text-center text-3xl font-black font-mono bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl py-1 text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                autoFocus
              />

              <button
                type="button"
                onClick={() => handleAdjust(1)}
                className="w-8 h-8 rounded-lg bg-slate-850 hover:bg-slate-700 text-slate-300 font-bold text-xs border border-slate-700 flex items-center justify-center transition-all cursor-pointer"
                title="Sumar 1 punto"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleAdjust(10)}
                className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-extrabold text-sm border border-slate-700 flex items-center justify-center transition-all cursor-pointer"
                title="Sumar 10 puntos"
              >
                +10
              </button>
            </div>
          </div>

          {/* Quick Adjustment Shortcuts */}
          <div>
            <span className="block text-[11px] font-semibold text-slate-400 mb-2">
              Ajustes Rápidos de Puntos:
            </span>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleAdjust(10)}
                className="px-2 py-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-700/50 text-xs font-bold transition-colors cursor-pointer"
              >
                +10 pts
              </button>
              <button
                type="button"
                onClick={() => handleAdjust(20)}
                className="px-2 py-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-700/50 text-xs font-bold transition-colors cursor-pointer"
              >
                +20 pts
              </button>
              <button
                type="button"
                onClick={() => handleAdjust(50)}
                className="px-2 py-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-700/50 text-xs font-bold transition-colors cursor-pointer"
              >
                +50 pts
              </button>
              <button
                type="button"
                onClick={() => handleAdjust(-10)}
                className="px-2 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/50 text-xs font-bold transition-colors cursor-pointer"
              >
                -10 pts
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Restablecer puntos a 0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Poner en 0</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                id="btn-save-score-submit"
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-400 hover:to-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/30 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Guardar Puntos</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
