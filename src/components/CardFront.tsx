import React from 'react';
import { Check, X, RotateCcw, Clock, Pause, Play, Settings } from 'lucide-react';
import { Question, CardColorTheme } from '../types';
import { THEMES } from '../utils/theme';

interface CardFrontProps {
  question: Question;
  colorTheme: CardColorTheme;
  cardNumber: number;
  selectedOptionIndex: number | null;
  isAnswered: boolean;
  isCorrect: boolean | null;
  onSelectOption: (optionIndex: number) => void;
  onFlipBack?: () => void;
  timeLeft?: number;
  timerTotal?: number;
  isTimerEnabled?: boolean;
  isTimerPaused?: boolean;
  onTogglePauseTimer?: () => void;
  onOpenTimerModal?: () => void;
}

export const CardFront: React.FC<CardFrontProps> = ({
  question,
  colorTheme,
  cardNumber,
  selectedOptionIndex,
  isAnswered,
  isCorrect,
  onSelectOption,
  onFlipBack,
  timeLeft = 60,
  timerTotal = 60,
  isTimerEnabled = true,
  isTimerPaused = false,
  onTogglePauseTimer,
  onOpenTimerModal
}) => {
  const theme = THEMES[colorTheme];
  const optionLetters = ['A', 'B', 'C', 'D'];
  const isTwoOptions = question.options.length === 2;

  // Card background styling based on answered status and correctness
  let containerBgStyles = `${theme.frontBg} ${theme.frontBorder}`;
  if (isAnswered) {
    if (isCorrect) {
      containerBgStyles = 'bg-emerald-950 border-emerald-500 shadow-xl shadow-emerald-950/80 ring-2 ring-emerald-500/60';
    } else {
      containerBgStyles = 'bg-rose-950 border-rose-500 shadow-xl shadow-rose-950/80 ring-2 ring-rose-500/60';
    }
  }

  // Timer percentage and color scheme
  const percentRemaining = timerTotal > 0 ? Math.max(0, Math.min(100, (timeLeft / timerTotal) * 100)) : 100;
  const isUrgent = timeLeft <= 10 && !isAnswered && isTimerEnabled;
  const isWarning = timeLeft > 10 && timeLeft <= 25 && !isAnswered && isTimerEnabled;

  let timerColorClass = 'text-emerald-300 bg-emerald-950/80 border-emerald-500/50';
  let progressColorClass = 'bg-emerald-500';
  if (isUrgent) {
    timerColorClass = 'text-rose-300 bg-rose-950 border-rose-500 ring-2 ring-rose-500/80 animate-pulse';
    progressColorClass = 'bg-rose-500';
  } else if (isWarning) {
    timerColorClass = 'text-amber-300 bg-amber-950/80 border-amber-500/60';
    progressColorClass = 'bg-amber-500';
  }

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const isTimeOut = isAnswered && isCorrect === false && selectedOptionIndex === null;

  return (
    <div
      id={`card-front-${cardNumber}`}
      className={`relative w-full h-full rounded-2xl border-2 p-4 sm:p-5 flex flex-col justify-between text-left select-none overflow-y-auto shadow-2xl ${containerBgStyles} backdrop-blur-xl transition-all duration-300`}
      onClick={(e) => e.stopPropagation()} // Prevent card container toggle when interacting with options
    >
      {/* Top Timer Progress Bar (Only visible while answering) */}
      {isTimerEnabled && !isAnswered && (
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-800/80 overflow-hidden rounded-t-2xl">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${progressColorClass}`}
            style={{ width: `${percentRemaining}%` }}
          />
        </div>
      )}

      {/* Header with category and card info */}
      <div className={`flex items-center justify-between gap-2 pb-2 border-b ${isAnswered ? (isCorrect ? 'border-emerald-800/70' : 'border-rose-800/70') : 'border-slate-700/60'}`}>
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border ${isAnswered ? (isCorrect ? 'bg-emerald-900/60 text-emerald-200 border-emerald-700' : 'bg-rose-900/60 text-rose-200 border-rose-700') : theme.tagBg}`}>
            {question.category}
          </span>
          {isTwoOptions && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950/90 text-indigo-300 border border-indigo-700 font-semibold">
              {question.options.some((o) => /verdadero|falso/i.test(o))
                ? 'V / F'
                : question.options.some((o) => /^s[ií]|no$/i.test(o))
                ? 'Sí / No'
                : '2 Opciones'}
            </span>
          )}
          {question.difficulty && !isTwoOptions && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700">
              {question.difficulty}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span className={`text-xs font-mono font-medium ${isAnswered ? (isCorrect ? 'text-emerald-300' : 'text-rose-300') : 'text-slate-400'}`}>
            Carta #{cardNumber}
          </span>
          {onFlipBack && !isAnswered && (
            <button
              id={`btn-flipback-${cardNumber}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFlipBack();
              }}
              title="Voltear carta de nuevo"
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Timer Bar when question is active */}
      {isTimerEnabled && !isAnswered && (
        <div className="my-1.5 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between gap-2 shadow-inner">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-lg border font-mono font-extrabold text-xs flex items-center gap-1.5 ${timerColorClass}`}>
              <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'animate-spin' : ''}`} />
              <span>{formatSeconds(timeLeft)}</span>
            </span>
            {isUrgent && (
              <span className="text-[11px] font-bold text-rose-400 animate-pulse">
                ¡Últimos segundos!
              </span>
            )}
            {isTimerPaused && (
              <span className="text-[11px] font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-500/30">
                Pausado
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {onTogglePauseTimer && (
              <button
                id={`btn-pause-timer-${cardNumber}`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePauseTimer();
                }}
                className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                title={isTimerPaused ? 'Reanudar tiempo' : 'Pausar tiempo'}
              >
                {isTimerPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            )}
            {onOpenTimerModal && (
              <button
                id={`btn-adjust-timer-${cardNumber}`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenTimerModal();
                }}
                className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                title="Modificar duración del tiempo"
              >
                <Settings className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Question Text */}
      <div className="my-2 py-1">
        <h3 className="text-sm sm:text-base font-semibold text-slate-100 leading-snug break-words whitespace-normal">
          {question.question}
        </h3>
      </div>

      {/* Options Grid / List (Supports 2, 3 or 4 options, full text visible without truncation) */}
      <div className={`space-y-2 sm:space-y-2.5 my-auto ${isTwoOptions ? 'py-1' : ''}`}>
        {question.options.map((option, idx) => {
          const letter = optionLetters[idx] || `${idx + 1}`;
          const isSelected = selectedOptionIndex === idx;

          let btnStyles = 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-500';
          let letterStyles = 'bg-slate-700 text-slate-300 border-slate-600';

          if (isAnswered) {
            if (isSelected) {
              if (isCorrect) {
                // Correct option selected -> Green
                btnStyles = 'bg-emerald-900/90 border-emerald-400 text-white ring-2 ring-emerald-400 font-semibold';
                letterStyles = 'bg-emerald-500 text-white border-emerald-300';
              } else {
                // Incorrect option selected -> Red (DO NOT reveal what the correct one was!)
                btnStyles = 'bg-rose-900/90 border-rose-400 text-white ring-2 ring-rose-400 font-semibold';
                letterStyles = 'bg-rose-500 text-white border-rose-300';
              }
            } else {
              // Other unselected options -> dimmed neutrally without giving away the answer
              btnStyles = 'bg-slate-900/50 border-slate-800/80 text-slate-500 opacity-50 cursor-not-allowed';
              letterStyles = 'bg-slate-800/80 text-slate-500 border-slate-700';
            }
          } else {
            // Hover styling according to theme
            btnStyles = 'bg-slate-800/90 hover:bg-slate-700/80 border-slate-700 text-slate-100 hover:border-slate-500 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer';
          }

          return (
            <button
              id={`card-${cardNumber}-option-${letter}`}
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={(e) => {
                e.stopPropagation();
                if (!isAnswered) {
                  onSelectOption(idx);
                }
              }}
              className={`w-full ${
                isTwoOptions ? 'p-3 text-sm md:text-base' : 'p-2.5 sm:p-3 text-xs sm:text-sm'
              } rounded-xl border flex items-start justify-between text-left font-medium transition-all ${btnStyles}`}
            >
              <div className="flex items-start gap-2.5 min-w-0 pr-1 w-full">
                <span
                  className={`flex-shrink-0 ${
                    isTwoOptions ? 'w-7 h-7 text-xs' : 'w-6 h-6 text-xs'
                  } rounded-lg flex items-center justify-center font-bold border ${letterStyles} mt-0.5`}
                >
                  {letter}
                </span>
                <span className="leading-snug break-words whitespace-normal py-0.5 flex-1 select-text">
                  {option}
                </span>
              </div>

              {isAnswered && isSelected && (
                <div className="flex-shrink-0 ml-1.5 mt-0.5">
                  {isCorrect ? (
                    <Check className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <X className="w-4 h-4 text-rose-300" />
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Answer feedback - strictly only indicates Correct or Incorrect without saying the right answer */}
      {isAnswered && (
        <div className={`mt-3 pt-2.5 border-t ${isCorrect ? 'border-emerald-800/60' : 'border-rose-800/60'} animate-fadeIn`}>
          <div className="flex items-center justify-between gap-2">
            {isCorrect ? (
              <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-400" /> ¡Respuesta Correcta!
              </span>
            ) : isTimeOut ? (
              <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-rose-400" /> ¡Tiempo Agotado! (0 pts)
              </span>
            ) : (
              <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                <X className="w-4 h-4 text-rose-400" /> Respuesta Incorrecta
              </span>
            )}

            <span
              className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold border ${
                isCorrect
                  ? 'bg-emerald-900/60 text-emerald-300 border-emerald-700'
                  : 'bg-rose-900/60 text-rose-300 border-rose-700'
              }`}
            >
              {isCorrect ? '+10 pts' : '0 pts'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

