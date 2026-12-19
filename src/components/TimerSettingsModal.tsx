import React, { useState } from 'react';
import { Timer, Zap, Check, RotateCcw, X, Clock, Play, AlertCircle } from 'lucide-react';

interface TimerSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  timerDuration: number; // in seconds
  onSaveTimerDuration: (seconds: number) => void;
  isTimerEnabled: boolean;
  onToggleTimerEnabled: (enabled: boolean) => void;
}

const PRESETS = [
  { label: '15 seg', value: 15, tag: 'Relámpago', icon: '⚡' },
  { label: '30 seg', value: 30, tag: 'Rápido', icon: '⏱️' },
  { label: '45 seg', value: 45, tag: 'Dinámico', icon: '🎯' },
  { label: '1 min (60s)', value: 60, tag: 'Predeterminado', icon: '⭐' },
  { label: '1.5 min (90s)', value: 90, tag: 'Tranquilo', icon: '⏳' },
  { label: '2 min (120s)', value: 120, tag: 'Extendido', icon: '🧘' },
  { label: '3 min (180s)', value: 180, tag: 'Sin Prisa', icon: '📖' }
];

export const TimerSettingsModal: React.FC<TimerSettingsModalProps> = ({
  isOpen,
  onClose,
  timerDuration,
  onSaveTimerDuration,
  isTimerEnabled,
  onToggleTimerEnabled
}) => {
  const [selectedDuration, setSelectedDuration] = useState<number>(timerDuration);
  const [customMinutes, setCustomMinutes] = useState<string>(
    Math.floor(timerDuration / 60).toString()
  );
  const [customSeconds, setCustomSeconds] = useState<string>(
    (timerDuration % 60).toString()
  );
  const [enabled, setEnabled] = useState<boolean>(isTimerEnabled);

  // Sync state when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSelectedDuration(timerDuration);
      setCustomMinutes(Math.floor(timerDuration / 60).toString());
      setCustomSeconds((timerDuration % 60).toString());
      setEnabled(isTimerEnabled);
    }
  }, [isOpen, timerDuration, isTimerEnabled]);

  if (!isOpen) return null;

  const handleSelectPreset = (seconds: number) => {
    setSelectedDuration(seconds);
    setCustomMinutes(Math.floor(seconds / 60).toString());
    setCustomSeconds((seconds % 60).toString());
  };

  const handleCustomChange = (mins: string, secs: string) => {
    setCustomMinutes(mins);
    setCustomSeconds(secs);
    const m = parseInt(mins, 10) || 0;
    const s = parseInt(secs, 10) || 0;
    const total = Math.max(5, Math.min(900, m * 60 + s));
    setSelectedDuration(total);
  };

  const handleSave = () => {
    onToggleTimerEnabled(enabled);
    onSaveTimerDuration(selectedDuration);
    onClose();
  };

  const formatDisplayTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    if (mins > 0 && secs > 0) {
      return `${mins} min ${secs} seg (${totalSeconds}s)`;
    }
    if (mins > 0) {
      return `${mins} ${mins === 1 ? 'minuto' : 'minutos'} (${totalSeconds}s)`;
    }
    return `${secs} segundos`;
  };

  return (
    <div
      id="timer-settings-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="timer-settings-modal-content"
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl shadow-black/60 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow Header Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-500" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                Tiempo por Pregunta
              </h2>
              <p className="text-xs text-slate-400">
                Ajusta el límite de tiempo que tendrá cada participante para responder
              </p>
            </div>
          </div>
          <button
            id="btn-close-timer-modal"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-5">
          {/* Active Switch */}
          <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-500'}`}>
                <Timer className="w-4 h-4" />
              </div>
              <div>
                <span className="text-sm font-semibold text-slate-200 block leading-tight">
                  Temporizador Activo
                </span>
                <span className="text-xs text-slate-400">
                  {enabled ? 'La cuenta regresiva inicia al abrir cada carta' : 'Sin límite de tiempo para responder'}
                </span>
              </div>
            </div>

            <button
              id="btn-toggle-timer-active"
              type="button"
              onClick={() => setEnabled(!enabled)}
              className={`w-12 h-6.5 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                enabled ? 'bg-amber-500 justify-end' : 'bg-slate-700 justify-start'
              }`}
            >
              <div className="bg-white w-4.5 h-4.5 rounded-full shadow-md" />
            </button>
          </div>

          {enabled && (
            <>
              {/* Current Duration Highlight */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-transparent border border-amber-500/20 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Tiempo Seleccionado:
                </span>
                <span className="text-base font-extrabold text-amber-300 font-mono flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                  {formatDisplayTime(selectedDuration)}
                </span>
              </div>

              {/* Preset Buttons Grid */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  Selección Rápida
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRESETS.map((preset) => {
                    const isSelected = selectedDuration === preset.value;
                    return (
                      <button
                        key={preset.value}
                        id={`btn-preset-timer-${preset.value}`}
                        type="button"
                        onClick={() => handleSelectPreset(preset.value)}
                        className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-400 text-white shadow-md shadow-amber-500/10 ring-1 ring-amber-400'
                            : 'bg-slate-950/60 hover:bg-slate-800 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs font-bold text-white flex items-center gap-1">
                            <span>{preset.icon}</span>
                            <span>{preset.label}</span>
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium mt-1">
                          {preset.tag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Time Controls */}
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
                  O define un tiempo personalizado
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <span className="text-[11px] text-slate-400 block mb-1">Minutos</span>
                    <input
                      id="input-custom-minutes"
                      type="number"
                      min="0"
                      max="15"
                      value={customMinutes}
                      onChange={(e) => handleCustomChange(e.target.value, customSeconds)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono text-center focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <span className="text-slate-500 font-bold text-lg mt-5">:</span>
                  <div className="flex-1">
                    <span className="text-[11px] text-slate-400 block mb-1">Segundos</span>
                    <input
                      id="input-custom-seconds"
                      type="number"
                      min="0"
                      max="59"
                      value={customSeconds}
                      onChange={(e) => handleCustomChange(customMinutes, e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono text-center focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div className="pt-5">
                    <button
                      id="btn-reset-default-timer"
                      type="button"
                      onClick={() => handleSelectPreset(60)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 flex items-center gap-1 border border-slate-700 transition-colors"
                      title="Restablecer a 1 minuto (60 segundos)"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>1 Min</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Hint Note */}
              <div className="flex items-start gap-2 text-[11px] text-slate-400 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/60">
                <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p>
                  Cuando falten 10 segundos para terminar, el temporizador emitirá pulsos y avisos sonoros para alertar al jugador. Si el tiempo llega a cero, se marcará automáticamente como respuesta incorrecta.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800">
          <button
            id="btn-cancel-timer-settings"
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            id="btn-save-timer-settings"
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-bold text-xs shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Guardar Configuración</span>
          </button>
        </div>
      </div>
    </div>
  );
};
