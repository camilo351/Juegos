import React, { useState, useRef } from 'react';
import {
  X,
  FileText,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  Plus,
  RefreshCw,
  Trash2,
  Layers,
  Sparkles,
  Edit3,
  CheckSquare,
  HelpCircle as QuestionIcon
} from 'lucide-react';
import { Question } from '../types';
import { parseDocxFile, parseQuestionsFromText } from '../utils/wordParser';
import { downloadWordTemplate } from '../utils/wordTemplateGenerator';

interface WordImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportQuestions: (questions: Question[], mode: 'append' | 'replace') => void;
  currentDeckCount: number;
}

export const WordImportModal: React.FC<WordImportModalProps> = ({
  isOpen,
  onClose,
  onImportQuestions,
  currentDeckCount
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste' | 'template'>('upload');
  const [isParsing, setIsParsing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedQuestions, setParsedQuestions] = useState<Question[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [rawPastedText, setRawPastedText] = useState('');
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileProcess = async (file: File) => {
    if (!file) return;
    setFileName(file.name);
    setIsParsing(true);
    setErrors([]);
    setWarnings([]);

    try {
      let result;
      if (file.name.endsWith('.docx') || file.type.includes('wordprocessingml')) {
        result = await parseDocxFile(file);
      } else {
        // Plain text file or similar
        const text = await file.text();
        result = parseQuestionsFromText(text);
      }

      setParsedQuestions(result.questions);
      setErrors(result.errors);
      setWarnings(result.warnings);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrors([`Error al procesar el archivo: ${msg}`]);
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
  };

  const handleParsePastedText = () => {
    if (!rawPastedText.trim()) return;
    setIsParsing(true);
    setErrors([]);
    setWarnings([]);

    const result = parseQuestionsFromText(rawPastedText);
    setParsedQuestions(result.questions);
    setErrors(result.errors);
    setWarnings(result.warnings);
    setFileName('Texto pegado');
    setIsParsing(false);
  };

  const handleRemoveParsedQuestion = (id: string) => {
    setParsedQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleUpdateCorrectIndex = (qId: string, correctIndex: number) => {
    setParsedQuestions((prev) =>
      prev.map((q) => (q.id === qId ? { ...q, correctIndex } : q))
    );
  };

  const handleFinalImport = () => {
    if (parsedQuestions.length === 0) return;
    onImportQuestions(parsedQuestions, importMode);
    onClose();
    // Reset local state
    setParsedQuestions([]);
    setFileName(null);
    setErrors([]);
    setWarnings([]);
  };

  return (
    <div
      id="word-import-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        id="word-import-modal-content"
        className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-5 sm:p-6 text-slate-200 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-blue-600/30 via-indigo-600/30 to-violet-600/30 border border-blue-500/40 text-blue-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white leading-tight flex items-center gap-2">
                Importar Preguntas desde Word
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800 font-mono">
                  .docx / txt
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Soporta preguntas de <strong>Opción Múltiple (A, B, C, D)</strong>, <strong>Verdadero / Falso</strong> y <strong>Sí / No</strong>
              </p>
            </div>
          </div>

          <button
            id="btn-close-word-modal"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Controls & Template Download */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 my-3 flex-shrink-0">
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 w-full sm:w-auto">
            <button
              id="tab-upload-word"
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'upload'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Subir Archivo (.docx)</span>
            </button>
            <button
              id="tab-paste-text"
              type="button"
              onClick={() => setActiveTab('paste')}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'paste'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Pegar Texto</span>
            </button>
            <button
              id="tab-template-info"
              type="button"
              onClick={() => setActiveTab('template')}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'template'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Formatos & Guía</span>
            </button>
          </div>

          {/* Quick download template button */}
          <button
            id="btn-download-word-template"
            type="button"
            onClick={downloadWordTemplate}
            className="w-full sm:w-auto px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white border border-indigo-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
            title="Descargar documento de Word con preguntas de ejemplo (Opción Múltiple, V/F, Sí/No)"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Descargar Plantilla Word (.docx)</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          {activeTab === 'upload' && (
            <div>
              {/* Dropzone */}
              <div
                id="word-dropzone"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                  isDragOver
                    ? 'border-blue-400 bg-blue-950/40 scale-[0.99]'
                    : 'border-slate-700 hover:border-blue-500/70 bg-slate-950/60 hover:bg-slate-950/90'
                }`}
              >
                <input
                  ref={fileInputRef}
                  id="input-file-word"
                  type="file"
                  accept=".docx,.doc,.txt"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 mx-auto flex items-center justify-center mb-3">
                  <Upload className="w-6 h-6" />
                </div>

                <h3 className="text-sm font-bold text-white mb-1">
                  Arrastra y suelta tu archivo Word (.docx) aquí
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto mb-3">
                  El sistema detecta automáticamente preguntas de <strong>Opción múltiple (A, B, C, D)</strong>, <strong>Verdadero / Falso</strong> y <strong>Sí / No</strong>.
                </p>

                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300 font-medium border border-slate-700">
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                  <span>Formatos soportados: .docx (Word), .txt</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'paste' && (
            <div className="space-y-3">
              <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Pega el texto con tus preguntas:</span>
                  <span className="text-[11px] text-emerald-400 font-medium">✨ Detecta (Correcta), [x], *, ✓ al lado de cada opción</span>
                </label>
                <textarea
                  id="textarea-pasted-questions"
                  rows={7}
                  value={rawPastedText}
                  onChange={(e) => setRawPastedText(e.target.value)}
                  placeholder={`Pregunta 1: ¿Cuál es el río más largo del mundo?\nA) Nilo\nB) Amazonas (Correcta)\nC) Misisipi\nD) Yangtsé\nCategoría: Geografía\n\nPregunta 2: El Sol es una estrella enana amarilla.\nA) Verdadero (Correcta)\nB) Falso\n\nPregunta 3: ¿Los pingüinos pueden volar en el aire?\nA) Sí\nB) No [x]\n\nPregunta 4: ¿En qué año llegó el hombre a la Luna?\nA) 1965\nB) 1969 ✓\nC) 1972\nD) 1959`}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 font-mono text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
                <div className="flex justify-end mt-2">
                  <button
                    id="btn-process-pasted-text"
                    type="button"
                    onClick={handleParsePastedText}
                    disabled={!rawPastedText.trim()}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Procesar Preguntas</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'template' && (
            <div className="space-y-4 bg-slate-950/70 p-4 rounded-2xl border border-slate-800 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-blue-400" />
                    Formatos aceptados en Word (.docx) y Texto
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    El sistema detecta automáticamente la respuesta correcta marcada <strong>al lado de la opción</strong> o en una línea independiente.
                  </p>
                </div>
                <button
                  id="btn-download-template-guide"
                  type="button"
                  onClick={downloadWordTemplate}
                  className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Plantilla .docx</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[11px]">
                {/* Format 1: Inline marks */}
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-xs font-bold text-emerald-400 block font-sans mb-1">
                    1. Marcada al lado (Recomendado):
                  </span>
                  <p className="text-slate-300 font-bold">1. ¿Planeta más caliente?</p>
                  <p className="text-slate-400">A) Mercurio</p>
                  <p className="text-emerald-400 font-bold">B) Venus (Correcta)</p>
                  <p className="text-slate-400">C) Marte</p>
                  <p className="text-slate-400">D) Júpiter</p>
                  <p className="text-indigo-300">Categoría: Ciencia</p>
                  <span className="text-[10px] text-slate-400 block font-sans mt-1">
                    También soporta: <code className="text-emerald-300">[x]</code>, <code className="text-emerald-300">*</code>, <code className="text-emerald-300">✓</code>, <code className="text-emerald-300">- Correcta</code>, texto en <strong>Negrita</strong>.
                  </span>
                </div>

                {/* Format 2: Verdadero / Falso */}
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-xs font-bold text-amber-400 block font-sans mb-1">
                    2. Verdadero / Falso:
                  </span>
                  <p className="text-slate-300 font-bold">2. El Sol es una estrella enana.</p>
                  <p className="text-emerald-400 font-bold">A) Verdadero (Correcta)</p>
                  <p className="text-slate-400">B) Falso</p>
                  <p className="text-indigo-300">Categoría: Astronomía</p>
                  <span className="text-[10px] text-slate-400 block font-sans mt-1">
                    O con línea de respuesta: <code className="text-emerald-300">Respuesta: Verdadero</code>
                  </span>
                </div>

                {/* Format 3: Sí / No */}
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-xs font-bold text-blue-400 block font-sans mb-1">
                    3. Sí / No:
                  </span>
                  <p className="text-slate-300 font-bold">3. ¿La ballena azul es un pez?</p>
                  <p className="text-slate-400">A) Sí</p>
                  <p className="text-emerald-400 font-bold">B) No (Correcta)</p>
                  <p className="text-indigo-300">Categoría: Biología</p>
                  <span className="text-[10px] text-slate-400 block font-sans mt-1">
                    O con línea de respuesta: <code className="text-emerald-300">Respuesta: No</code>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Parsing status & Messages */}
          {isParsing && (
            <div className="p-4 rounded-2xl bg-blue-950/40 border border-blue-500/40 text-blue-200 text-xs flex items-center justify-center gap-2 animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />
              <span>Leyendo y analizando preguntas del archivo Word...</span>
            </div>
          )}

          {errors.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-rose-300">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>Atención:</span>
              </div>
              {errors.map((err, i) => (
                <p key={i} className="pl-5">• {err}</p>
              ))}
            </div>
          )}

          {warnings.length > 0 && (
            <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Avisos ({warnings.length}):</span>
              </div>
              {warnings.slice(0, 3).map((w, i) => (
                <p key={i} className="pl-5 text-slate-300">• {w}</p>
              ))}
              {warnings.length > 3 && (
                <p className="pl-5 text-slate-400 italic">... y {warnings.length - 3} avisos más.</p>
              )}
            </div>
          )}

          {/* Parsed Questions Preview */}
          {parsedQuestions.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-950/80 p-3 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-white">
                      {parsedQuestions.length} {parsedQuestions.length === 1 ? 'pregunta detectada' : 'preguntas detectadas'}
                      {fileName && <span className="text-slate-400 font-normal text-xs ml-1.5">({fileName})</span>}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Revisa la lista antes de añadirla a la baraja de juego
                    </p>
                  </div>
                </div>

                {/* Import Mode Selector */}
                <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-700 text-xs">
                  <button
                    id="btn-import-mode-append"
                    type="button"
                    onClick={() => setImportMode('append')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      importMode === 'append'
                        ? 'bg-emerald-600 text-white font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="Mantiene las preguntas actuales y suma las de Word"
                  >
                    + Sumar ({currentDeckCount} + {parsedQuestions.length})
                  </button>
                  <button
                    id="btn-import-mode-replace"
                    type="button"
                    onClick={() => setImportMode('replace')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      importMode === 'replace'
                        ? 'bg-amber-600 text-white font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title="Reemplaza todo el mazo actual con las preguntas de este Word"
                  >
                    Reemplazar mazo ({parsedQuestions.length})
                  </button>
                </div>
              </div>

              {/* Questions List */}
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {parsedQuestions.map((q, qIndex) => {
                  const isTF = q.options.some((o) => /verdadero|falso/i.test(o));
                  const isYN = q.options.some((o) => /^s[ií]|no$/i.test(o));
                  return (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/90 hover:border-slate-700 transition-all space-y-2.5"
                    >
                      {/* Header line of question */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="w-5 h-5 rounded-lg bg-blue-500/20 border border-blue-500/40 text-blue-300 text-xs font-mono font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                            {qIndex + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                              {q.question}
                            </p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] font-semibold text-indigo-300 border border-slate-700">
                                {q.category}
                              </span>
                              {isTF && (
                                <span className="px-2 py-0.5 rounded-md bg-amber-950/80 text-[10px] font-semibold text-amber-300 border border-amber-800">
                                  Verdadero / Falso
                                </span>
                              )}
                              {isYN && (
                                <span className="px-2 py-0.5 rounded-md bg-emerald-950/80 text-[10px] font-semibold text-emerald-300 border border-emerald-800">
                                  Sí / No
                                </span>
                              )}
                              {q.explanation && (
                                <span className="text-[11px] text-slate-400 italic truncate max-w-xs">
                                  💡 {q.explanation}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveParsedQuestion(q.id)}
                          className="p-1 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-rose-400 transition-colors"
                          title="Descartar esta pregunta"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Options Grid */}
                      <div className={`grid ${q.options.length === 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'} gap-1.5 pt-1`}>
                        {q.options.map((optText, optIdx) => {
                          const isCorrect = q.correctIndex === optIdx;
                          const letter = ['A', 'B', 'C', 'D'][optIdx] || `${optIdx + 1}`;
                          return (
                            <div
                              key={optIdx}
                              onClick={() => handleUpdateCorrectIndex(q.id, optIdx)}
                              className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                                isCorrect
                                  ? 'bg-emerald-950/60 border-emerald-500/70 text-emerald-200'
                                  : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                              }`}
                              title={`Clic para marcar ${letter} (${optText}) como la opción correcta`}
                            >
                              <span
                                className={`w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center ${
                                  isCorrect
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {letter}
                              </span>
                              <span className="text-xs truncate flex-1 font-medium">{optText}</span>
                              {isCorrect && (
                                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                                  Correcta
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 flex-shrink-0">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-500" />
            <span>Baraja actual: <strong>{currentDeckCount}</strong> preguntas</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              id="btn-cancel-word-import"
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors"
            >
              Cerrar
            </button>

            <button
              id="btn-confirm-word-import"
              type="button"
              onClick={handleFinalImport}
              disabled={parsedQuestions.length === 0}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-40 text-white text-xs font-bold shadow-lg shadow-blue-500/25 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                {importMode === 'append'
                  ? `Guardar ${parsedQuestions.length} Preguntas en la Baraja`
                  : `Reemplazar Baraja con ${parsedQuestions.length} Preguntas`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
