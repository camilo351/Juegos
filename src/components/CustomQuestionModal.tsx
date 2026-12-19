import React, { useState } from 'react';
import { X, Plus, BookOpen, AlertCircle, FileText, CheckCircle2, RotateCcw } from 'lucide-react';
import { Question } from '../types';

interface CustomQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddQuestion: (question: Question) => void;
  totalQuestions: number;
  categories: string[];
  onOpenWordModal?: () => void;
  onResetToInitialBank?: () => void;
}

export const CustomQuestionModal: React.FC<CustomQuestionModalProps> = ({
  isOpen,
  onClose,
  onAddQuestion,
  totalQuestions,
  categories,
  onOpenWordModal,
  onResetToInitialBank
}) => {
  const [questionType, setQuestionType] = useState<'mc' | 'tf' | 'yn'>('mc');
  const [optionCount, setOptionCount] = useState<2 | 3 | 4>(4);
  const [questionText, setQuestionText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIndex, setCorrectIndex] = useState<number>(0);
  const [category, setCategory] = useState('Ciencia');
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleTypeChange = (type: 'mc' | 'tf' | 'yn') => {
    setQuestionType(type);
    setCorrectIndex(0);
    setError('');
  };

  const handleOptionCountChange = (count: 2 | 3 | 4) => {
    setOptionCount(count);
    if (correctIndex >= count) {
      setCorrectIndex(count - 1);
    }
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) {
      setError('Por favor escribe la pregunta.');
      return;
    }

    let finalOptions: string[] = [];
    if (questionType === 'tf') {
      finalOptions = ['Verdadero', 'Falso'];
    } else if (questionType === 'yn') {
      finalOptions = ['Sí', 'No'];
    } else {
      if (optionCount === 2) {
        if (!optA.trim() || !optB.trim()) {
          setError('Debes completar las 2 opciones (A y B).');
          return;
        }
        finalOptions = [optA.trim(), optB.trim()];
      } else if (optionCount === 3) {
        if (!optA.trim() || !optB.trim() || !optC.trim()) {
          setError('Debes completar las 3 opciones (A, B y C).');
          return;
        }
        finalOptions = [optA.trim(), optB.trim(), optC.trim()];
      } else {
        if (!optA.trim() || !optB.trim() || !optC.trim() || !optD.trim()) {
          setError('Debes completar las 4 opciones (A, B, C y D).');
          return;
        }
        finalOptions = [optA.trim(), optB.trim(), optC.trim(), optD.trim()];
      }
    }

    const safeCorrectIndex = Math.max(0, Math.min(correctIndex, finalOptions.length - 1));
    const correctLetter = ['A', 'B', 'C', 'D'][safeCorrectIndex];
    const defaultExp =
      questionType === 'tf' || questionType === 'yn'
        ? `La respuesta correcta es: ${finalOptions[safeCorrectIndex]}.`
        : `La respuesta correcta es la opción ${correctLetter}: ${finalOptions[safeCorrectIndex]}.`;

    const newQuestion: Question = {
      id: `custom-${Date.now()}`,
      question: questionText.trim(),
      options: finalOptions,
      correctIndex: safeCorrectIndex,
      category,
      explanation: explanation.trim() || defaultExp,
      difficulty: 'Medio'
    };

    onAddQuestion(newQuestion);
    // Reset form
    setQuestionText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setExplanation('');
    setError('');
    onClose();
  };

  const availableCategories = categories.filter((c) => c !== 'Todas');

  return (
    <div
      id="custom-question-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="custom-question-modal-content"
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 text-slate-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white leading-tight">Crear Nueva Pregunta</h2>
              <p className="text-xs text-slate-400">Total en el mazo: {totalQuestions} cartas</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onResetToInitialBank && (
              <button
                id="btn-switch-to-official-bank"
                type="button"
                onClick={() => {
                  if (window.confirm('¿Deseas restaurar las preguntas del Banco Oficial de Medición y Regulación?')) {
                    onResetToInitialBank();
                    onClose();
                  }
                }}
                className="px-2.5 py-1.5 rounded-xl bg-amber-950/70 hover:bg-amber-900 text-amber-300 border border-amber-700/60 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Restaurar las preguntas oficiales de Medición y Regulación"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Banco Oficial</span>
              </button>
            )}
            {onOpenWordModal && (
              <button
                id="btn-switch-to-word-import"
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWordModal();
                }}
                className="px-3 py-1.5 rounded-xl bg-blue-950/80 hover:bg-blue-900 text-blue-300 border border-blue-700/60 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Cargar preguntas desde archivo Word"
              >
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                <span>Importar Word</span>
              </button>
            )}
            <button
              id="btn-close-custom-modal"
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-2xl bg-rose-950/60 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Question Type selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Tipo de pregunta:
            </label>
            <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => handleTypeChange('mc')}
                className={`py-2 px-2 rounded-xl font-bold transition-all ${
                  questionType === 'mc'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Opción múltiple
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('tf')}
                className={`py-2 px-2 rounded-xl font-bold transition-all ${
                  questionType === 'tf'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Verdadero / Falso
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('yn')}
                className={`py-2 px-2 rounded-xl font-bold transition-all ${
                  questionType === 'yn'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sí / No
              </button>
            </div>
          </div>

          {/* Option count selector for Multiple Choice */}
          {questionType === 'mc' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Número de opciones:
              </label>
              <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => handleOptionCountChange(2)}
                  className={`py-1.5 px-2 rounded-xl font-semibold transition-all ${
                    optionCount === 2
                      ? 'bg-slate-800 text-amber-300 border border-amber-500/50 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  2 Opciones (A, B)
                </button>
                <button
                  type="button"
                  onClick={() => handleOptionCountChange(3)}
                  className={`py-1.5 px-2 rounded-xl font-semibold transition-all ${
                    optionCount === 3
                      ? 'bg-slate-800 text-amber-300 border border-amber-500/50 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  3 Opciones (A, B, C)
                </button>
                <button
                  type="button"
                  onClick={() => handleOptionCountChange(4)}
                  className={`py-1.5 px-2 rounded-xl font-semibold transition-all ${
                    optionCount === 4
                      ? 'bg-slate-800 text-amber-300 border border-amber-500/50 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  4 Opciones (A, B, C, D)
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Enunciado de la pregunta:
            </label>
            <textarea
              id="input-custom-question"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder={
                questionType === 'tf'
                  ? 'Ej: El Sol es una estrella enana amarilla.'
                  : questionType === 'yn'
                  ? 'Ej: ¿La ballena azul es el animal más grande del planeta?'
                  : 'Ej: ¿Cuál es el océano más grande del mundo?'
              }
              rows={2}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Categoría:
              </label>
              <select
                id="select-custom-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Respuesta Correcta:
              </label>
              <select
                id="select-custom-correct-index"
                value={correctIndex}
                onChange={(e) => setCorrectIndex(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-emerald-400 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                {questionType === 'tf' ? (
                  <>
                    <option value={0}>A) Verdadero (Correcta)</option>
                    <option value={1}>B) Falso (Correcta)</option>
                  </>
                ) : questionType === 'yn' ? (
                  <>
                    <option value={0}>A) Sí (Correcta)</option>
                    <option value={1}>B) No (Correcta)</option>
                  </>
                ) : (
                  <>
                    <option value={0}>Opción A (Correcta)</option>
                    <option value={1}>Opción B (Correcta)</option>
                    {optionCount >= 3 && <option value={2}>Opción C (Correcta)</option>}
                    {optionCount >= 4 && <option value={3}>Opción D (Correcta)</option>}
                  </>
                )}
              </select>
            </div>
          </div>

          {questionType === 'mc' ? (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                Opciones de respuesta ({['A, B', 'A, B, C', 'A, B, C, D'][optionCount - 2]}):
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Option A */}
                <div className="flex items-center gap-2 bg-slate-950/80 p-2 rounded-2xl border border-slate-800">
                  <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${correctIndex === 0 ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-800 text-slate-300'}`}>
                    A
                  </span>
                  <input
                    id="input-opt-a"
                    type="text"
                    value={optA}
                    onChange={(e) => setOptA(e.target.value)}
                    placeholder="Escribe la Opción A"
                    className="bg-transparent text-xs text-slate-100 w-full focus:outline-none"
                    required
                  />
                </div>

                {/* Option B */}
                <div className="flex items-center gap-2 bg-slate-950/80 p-2 rounded-2xl border border-slate-800">
                  <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${correctIndex === 1 ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-800 text-slate-300'}`}>
                    B
                  </span>
                  <input
                    id="input-opt-b"
                    type="text"
                    value={optB}
                    onChange={(e) => setOptB(e.target.value)}
                    placeholder="Escribe la Opción B"
                    className="bg-transparent text-xs text-slate-100 w-full focus:outline-none"
                    required
                  />
                </div>

                {/* Option C (Shown if 3 or 4 options) */}
                {optionCount >= 3 && (
                  <div className="flex items-center gap-2 bg-slate-950/80 p-2 rounded-2xl border border-slate-800">
                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${correctIndex === 2 ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-800 text-slate-300'}`}>
                      C
                    </span>
                    <input
                      id="input-opt-c"
                      type="text"
                      value={optC}
                      onChange={(e) => setOptC(e.target.value)}
                      placeholder="Escribe la Opción C"
                      className="bg-transparent text-xs text-slate-100 w-full focus:outline-none"
                      required
                    />
                  </div>
                )}

                {/* Option D (Shown only if 4 options) */}
                {optionCount >= 4 && (
                  <div className="flex items-center gap-2 bg-slate-950/80 p-2 rounded-2xl border border-slate-800">
                    <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${correctIndex === 3 ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-800 text-slate-300'}`}>
                      D
                    </span>
                    <input
                      id="input-opt-d"
                      type="text"
                      value={optD}
                      onChange={(e) => setOptD(e.target.value)}
                      placeholder="Escribe la Opción D"
                      className="bg-transparent text-xs text-slate-100 w-full focus:outline-none"
                      required
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-around">
              <div
                onClick={() => setCorrectIndex(0)}
                className={`px-4 py-2 rounded-xl border cursor-pointer flex items-center gap-2 transition-all ${
                  correctIndex === 0
                    ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <span>A) {questionType === 'tf' ? 'Verdadero' : 'Sí'}</span>
                {correctIndex === 0 && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <div
                onClick={() => setCorrectIndex(1)}
                className={`px-4 py-2 rounded-xl border cursor-pointer flex items-center gap-2 transition-all ${
                  correctIndex === 1
                    ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 font-bold'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <span>B) {questionType === 'tf' ? 'Falso' : 'No'}</span>
                {correctIndex === 1 && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Dato curioso o explicación (Opcional):
            </label>
            <input
              id="input-custom-explanation"
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Ej: La ballena azul puede pesar más de 180 toneladas..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              id="btn-cancel-custom"
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              id="btn-submit-custom"
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-500 hover:to-amber-500 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Guardar en la Baraja</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
