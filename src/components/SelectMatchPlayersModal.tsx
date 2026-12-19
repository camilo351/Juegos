import React, { useState, useMemo, useRef } from 'react';
import {
  X,
  Users,
  Swords,
  UserPlus,
  Check,
  Briefcase,
  User,
  Shuffle,
  Sparkles,
  Search,
  CheckCircle2,
  Trash2,
  RotateCcw,
  Edit2,
  AlertCircle,
  Trophy,
  ArrowRight,
  FileSpreadsheet,
  UploadCloud,
  Download,
  ClipboardPaste,
  HelpCircle,
  Play
} from 'lucide-react';
import { Participant } from '../types';
import {
  parseExcelPlayerFile,
  parsePastedTextToPlayers,
  generateSampleExcelWorkbook,
  convertParsedRowsToParticipants,
  ParsedPlayerRow
} from '../utils/excelPlayerParser';

interface SelectMatchPlayersModalProps {
  isOpen: boolean;
  onClose: () => void;
  allParticipants?: Participant[];
  participants?: Participant[];
  selectedPlayerIds: [string, string, string];
  eliminatedPlayerIds?: string[];
  onResetEliminations?: () => void;
  onSaveSelectedPlayers: (playerIds: [string, string, string]) => void;
  onAddNewParticipant: (name: string, role: string, avatarColor: string, autoSlot?: 1 | 2 | 3) => string;
  onImportExcelPlayers?: (
    players: Participant[],
    mode: 'append' | 'replace',
    startingMatchIds?: [string, string, string]
  ) => void;
  onUpdateParticipant: (id: string, name: string, role: string, avatarColor: string, score?: number) => void;
  onDeleteParticipant: (id: string) => void;
  onResetParticipantStats?: (id: string) => void;
  onUpdateParticipantScore?: (id: string, newScore: number) => void;
}

const AVATAR_COLOR_PALETTE = [
  { class: 'bg-indigo-600', name: 'Índigo' },
  { class: 'bg-amber-600', name: 'Ámbar' },
  { class: 'bg-emerald-600', name: 'Esmeralda' },
  { class: 'bg-rose-600', name: 'Rosa' },
  { class: 'bg-purple-600', name: 'Púrpura' },
  { class: 'bg-cyan-600', name: 'Cian' },
  { class: 'bg-blue-600', name: 'Azul' },
  { class: 'bg-teal-600', name: 'Turquesa' }
];

const SUGGESTED_ROLES = [
  'Líder de Proyecto',
  'Desarrollador/a',
  'Diseñador/a UI/UX',
  'Analista QA',
  'Product Manager',
  'Consultor/a',
  'Especialista de RRHH',
  'Coordinador/a'
];

export const SelectMatchPlayersModal: React.FC<SelectMatchPlayersModalProps> = ({
  isOpen,
  onClose,
  allParticipants,
  participants: legacyParticipants,
  selectedPlayerIds,
  eliminatedPlayerIds = [],
  onResetEliminations,
  onSaveSelectedPlayers,
  onAddNewParticipant,
  onImportExcelPlayers,
  onUpdateParticipant,
  onDeleteParticipant,
  onResetParticipantStats,
  onUpdateParticipantScore
}) => {
  const participantsList = useMemo(() => {
    return allParticipants || legacyParticipants || [];
  }, [allParticipants, legacyParticipants]);

  const [activeTab, setActiveTab] = useState<'match' | 'excel_import' | 'new_player' | 'roster'>('match');
  const [showQuickAddForm, setShowQuickAddForm] = useState<boolean>(false);

  // Slot selections
  const [slot1Id, setSlot1Id] = useState<string>(selectedPlayerIds[0]);
  const [slot2Id, setSlot2Id] = useState<string>(selectedPlayerIds[1]);
  const [slot3Id, setSlot3Id] = useState<string>(selectedPlayerIds[2]);

  // New Player Form State
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newAvatarColor, setNewAvatarColor] = useState(AVATAR_COLOR_PALETTE[0].class);
  const [autoAssignSlot, setAutoAssignSlot] = useState<0 | 1 | 2 | 3>(0);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Edit Player State
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editAvatarColor, setEditAvatarColor] = useState('');
  const [editScore, setEditScore] = useState<number>(0);

  // Search in roster
  const [searchQuery, setSearchQuery] = useState('');

  // ----------------------------------------------------
  // Excel Import States
  // ----------------------------------------------------
  const [excelInputMode, setExcelInputMode] = useState<'file' | 'paste'>('file');
  const [pastedText, setPastedText] = useState('');
  const [isProcessingExcel, setIsProcessingExcel] = useState(false);
  const [parsedExcelRows, setParsedExcelRows] = useState<ParsedPlayerRow[]>([]);
  const [excelFileName, setExcelFileName] = useState<string | null>(null);
  const [detectedCols, setDetectedCols] = useState<{ name: string; role: string }>({ name: '', role: '' });
  const [excelImportMode, setExcelImportMode] = useState<'append' | 'replace'>('append');
  const [excelSlot1Idx, setExcelSlot1Idx] = useState<number>(0);
  const [excelSlot2Idx, setExcelSlot2Idx] = useState<number>(1);
  const [excelSlot3Idx, setExcelSlot3Idx] = useState<number>(2);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Alive and eliminated counts
  const aliveParticipants = useMemo(() => {
    return participantsList.filter((p) => !eliminatedPlayerIds.includes(p.id));
  }, [participantsList, eliminatedPlayerIds]);

  // Sync state if initial props change
  React.useEffect(() => {
    if (isOpen) {
      setSlot1Id(selectedPlayerIds[0] || participantsList[0]?.id || '');
      setSlot2Id(selectedPlayerIds[1] || participantsList[1]?.id || '');
      setSlot3Id(selectedPlayerIds[2] || participantsList[2]?.id || '');
      setFormError('');
      setSuccessMessage(null);
    }
  }, [isOpen, selectedPlayerIds, participantsList]);

  // Current slot participants
  const player1 = useMemo(() => participantsList.find((p) => p.id === slot1Id) || participantsList[0], [participantsList, slot1Id]);
  const player2 = useMemo(() => participantsList.find((p) => p.id === slot2Id) || participantsList[1], [participantsList, slot2Id]);
  const player3 = useMemo(() => participantsList.find((p) => p.id === slot3Id) || participantsList[2], [participantsList, slot3Id]);

  // Filtered roster
  const filteredRoster = useMemo(() => {
    if (!searchQuery.trim()) return participantsList;
    const q = searchQuery.toLowerCase();
    return participantsList.filter(
      (p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q)
    );
  }, [participantsList, searchQuery]);

  if (!isOpen) return null;

  // Validation: Slots must be distinct
  const hasDuplicates = slot1Id === slot2Id || slot1Id === slot3Id || slot2Id === slot3Id;

  // Check if any slot has an eliminated player
  const hasEliminatedSelected = [slot1Id, slot2Id, slot3Id].some((id) => eliminatedPlayerIds.includes(id));

  // Quick Random Selection - only picks non-eliminated players
  const handleRandomPick = () => {
    const eligible = participantsList.filter((p) => !eliminatedPlayerIds.includes(p.id));
    if (eligible.length < 3) {
      setFormError(`Solo hay ${eligible.length} participante(s) activos sin eliminar. Se necesitan al menos 3.`);
      return;
    }
    const shuffled = [...eligible].sort(() => 0.5 - Math.random());
    setSlot1Id(shuffled[0].id);
    setSlot2Id(shuffled[1].id);
    setSlot3Id(shuffled[2].id);
    setSuccessMessage('🎲 3 jugadores activos seleccionados al azar.');
    setTimeout(() => setSuccessMessage(null), 2500);
  };

  // Save selection
  const handleConfirmMatch = () => {
    if (hasDuplicates) {
      setFormError('Los 3 jugadores del enfrentamiento deben ser personas diferentes.');
      return;
    }

    if (!slot1Id || !slot2Id || !slot3Id) {
      setFormError('Debes seleccionar a los 3 jugadores.');
      return;
    }

    if (hasEliminatedSelected) {
      setFormError('Uno o más jugadores seleccionados fueron eliminados en rondas anteriores y no pueden volver a jugar.');
      return;
    }

    onSaveSelectedPlayers([slot1Id, slot2Id, slot3Id]);
    onClose();
  };

  // Submit new player form
  const handleCreatePlayer = (e?: React.FormEvent, customSlot?: 1 | 2 | 3) => {
    if (e) e.preventDefault();
    if (!newName.trim()) {
      setFormError('Ingresa el nombre del participante.');
      return;
    }
    if (!newRole.trim()) {
      setFormError('Ingresa el cargo o rol del participante.');
      return;
    }

    const targetSlot = customSlot || (autoAssignSlot !== 0 ? (autoAssignSlot as 1 | 2 | 3) : undefined);

    const createdId = onAddNewParticipant(
      newName.trim(),
      newRole.trim(),
      newAvatarColor,
      targetSlot
    );

    // If auto assigned, update slot state
    if (targetSlot === 1) setSlot1Id(createdId);
    if (targetSlot === 2) setSlot2Id(createdId);
    if (targetSlot === 3) setSlot3Id(createdId);

    const createdName = newName.trim();
    setNewName('');
    setNewRole('');
    setFormError('');
    setShowQuickAddForm(false);
    setSuccessMessage(`✅ Participante "${createdName}" guardado en el banco.`);
    setTimeout(() => {
      setSuccessMessage(null);
      if (activeTab === 'new_player') {
        setActiveTab('match');
      }
    }, 1500);
  };

  // Start editing a player
  const handleStartEdit = (p: Participant) => {
    setEditingPlayerId(p.id);
    setEditName(p.name);
    setEditRole(p.role);
    setEditAvatarColor(p.avatarColor);
    setEditScore(p.score ?? 0);
  };

  // Save player edit
  const handleSaveEdit = (id: string) => {
    if (!editName.trim() || !editRole.trim()) return;
    onUpdateParticipant(id, editName.trim(), editRole.trim(), editAvatarColor, Math.max(0, editScore));
    setEditingPlayerId(null);
    setSuccessMessage('✅ Jugador actualizado.');
    setTimeout(() => setSuccessMessage(null), 2000);
  };

  // Assign player to slot (Block eliminated players!)
  const handleAssignToSlot = (playerId: string, slotNumber: 1 | 2 | 3) => {
    if (eliminatedPlayerIds.includes(playerId)) {
      setFormError('Este participante está eliminado y no puede volver a seleccionarse.');
      return;
    }
    setFormError('');
    if (slotNumber === 1) {
      if (slot2Id === playerId) setSlot2Id(slot1Id);
      if (slot3Id === playerId) setSlot3Id(slot1Id);
      setSlot1Id(playerId);
    } else if (slotNumber === 2) {
      if (slot1Id === playerId) setSlot1Id(slot2Id);
      if (slot3Id === playerId) setSlot3Id(slot2Id);
      setSlot2Id(playerId);
    } else {
      if (slot1Id === playerId) setSlot1Id(slot3Id);
      if (slot2Id === playerId) setSlot2Id(slot3Id);
      setSlot3Id(playerId);
    }
  };

  // ----------------------------------------------------
  // Excel File Upload & Parsing Handlers
  // ----------------------------------------------------
  const handleFileUpload = async (file: File) => {
    setIsProcessingExcel(true);
    setFormError('');
    setSuccessMessage(null);
    setExcelFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      const result = await parseExcelPlayerFile(buffer);

      if (result.errors.length > 0 && result.players.length === 0) {
        setFormError(result.errors[0]);
        setIsProcessingExcel(false);
        return;
      }

      setParsedExcelRows(result.players);
      setDetectedCols({
        name: result.detectedColumns.nameColumn,
        role: result.detectedColumns.roleColumn
      });

      // Default slot picks
      setExcelSlot1Idx(0);
      setExcelSlot2Idx(result.players.length > 1 ? 1 : 0);
      setExcelSlot3Idx(result.players.length > 2 ? 2 : 0);

      setSuccessMessage(`📊 Se extrajeron ${result.validCount} jugadores del archivo Excel.`);
    } catch (err: any) {
      setFormError(`No se pudo leer el archivo Excel: ${err?.message || 'Error desconocido'}`);
    } finally {
      setIsProcessingExcel(false);
    }
  };

  const handlePastedTextProcess = () => {
    if (!pastedText.trim()) {
      setFormError('Pega primero el texto o tabla de Excel en el cuadro.');
      return;
    }

    setIsProcessingExcel(true);
    setFormError('');
    try {
      const result = parsePastedTextToPlayers(pastedText);
      if (result.errors.length > 0 && result.players.length === 0) {
        setFormError(result.errors[0]);
        setIsProcessingExcel(false);
        return;
      }

      setParsedExcelRows(result.players);
      setExcelFileName('Tabla pegada');
      setDetectedCols({
        name: result.detectedColumns.nameColumn,
        role: result.detectedColumns.roleColumn
      });

      setExcelSlot1Idx(0);
      setExcelSlot2Idx(result.players.length > 1 ? 1 : 0);
      setExcelSlot3Idx(result.players.length > 2 ? 2 : 0);

      setSuccessMessage(`📋 Se extrajeron ${result.validCount} jugadores del texto pegado.`);
    } catch (err: any) {
      setFormError(`Error al procesar el texto: ${err?.message}`);
    } finally {
      setIsProcessingExcel(false);
    }
  };

  // Download sample Excel template
  const handleDownloadSampleExcel = () => {
    try {
      const buffer = generateSampleExcelWorkbook();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Plantilla_Jugadores_Trivia.xlsx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert('No se pudo generar la plantilla.');
    }
  };

  // Confirm Excel Import into Game
  const handleConfirmExcelImport = () => {
    const validRows = parsedExcelRows.filter((r) => r.isValid && r.name.trim().length > 0);
    if (validRows.length < 3 && excelImportMode === 'replace') {
      setFormError('Se requieren mínimo 3 jugadores válidos para reemplazar el banco completo.');
      return;
    }
    if (validRows.length === 0) {
      setFormError('No hay jugadores válidos para guardar.');
      return;
    }

    const converted = convertParsedRowsToParticipants(validRows);

    // Starting 3 match players
    let startingMatchIds: [string, string, string] | undefined = undefined;
    if (converted.length >= 3) {
      const p1 = converted[excelSlot1Idx] || converted[0];
      const p2 = converted[excelSlot2Idx] || converted[1];
      const p3 = converted[excelSlot3Idx] || converted[2];
      startingMatchIds = [p1.id, p2.id, p3.id];
    }

    if (onImportExcelPlayers) {
      onImportExcelPlayers(converted, excelImportMode, startingMatchIds);
    } else {
      // Fallback: Add one by one
      converted.forEach((p, idx) => {
        onAddNewParticipant(p.name, p.role, p.avatarColor, idx < 3 ? ((idx + 1) as 1 | 2 | 3) : undefined);
      });
    }

    onClose();
  };

  return (
    <div
      id="select-match-players-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl relative text-left text-slate-100 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 flex-shrink-0">
              <Swords className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight flex items-center gap-2 flex-wrap">
                <span>Guardar y Elegir Jugadores del Enfrentamiento</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono font-medium">
                  {participantsList.length} en el banco
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Guarda jugadores manualmente o impórtalos directamente desde un Excel (.xlsx, .csv).
              </p>
            </div>
          </div>

          <button
            id="btn-close-select-players"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 my-4 flex-shrink-0">
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 w-full sm:w-auto flex-wrap gap-1">
            <button
              id="tab-match-selection"
              type="button"
              onClick={() => setActiveTab('match')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'match'
                  ? 'bg-gradient-to-r from-indigo-600 to-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>⚔️ Los 3 de la Ronda</span>
            </button>

            <button
              id="tab-excel-import"
              type="button"
              onClick={() => setActiveTab('excel_import')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'excel_import'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md ring-1 ring-emerald-400'
                  : 'text-emerald-400 hover:text-emerald-300'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>📥 Extraer desde Excel</span>
            </button>

            <button
              id="tab-new-player"
              type="button"
              onClick={() => setActiveTab('new_player')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'new_player'
                  ? 'bg-gradient-to-r from-indigo-600 to-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Guardar Manual</span>
            </button>

            <button
              id="tab-all-roster"
              type="button"
              onClick={() => setActiveTab('roster')}
              className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'roster'
                  ? 'bg-gradient-to-r from-indigo-600 to-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>📋 Banco Completo ({participantsList.length})</span>
            </button>
          </div>

          {activeTab === 'match' && (
            <div className="flex items-center gap-2">
              <button
                id="btn-toggle-quick-add"
                type="button"
                onClick={() => setShowQuickAddForm((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  showQuickAddForm
                    ? 'bg-amber-600/20 text-amber-300 border border-amber-500/40'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                <span>{showQuickAddForm ? 'Cerrar Registro' : '+ Jugador Rápido'}</span>
              </button>

              <button
                id="btn-random-pick-3"
                type="button"
                onClick={handleRandomPick}
                disabled={participantsList.length < 3}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                title="Elegir 3 participantes al azar del banco"
              >
                <Shuffle className="w-3.5 h-3.5 text-amber-400" />
                <span>Elegir 3 al Azar</span>
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        {formError && (
          <div className="mb-3 p-3 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2 flex-shrink-0">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-3 p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2 flex-shrink-0">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Modal Body Content */}
        <div className="flex-1 overflow-y-auto pr-1">
          {activeTab === 'match' && (
            <div className="space-y-4">
              {/* Quick Inline Add Form (if opened) */}
              {showQuickAddForm && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-amber-500/40 shadow-xl space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <UserPlus className="w-4 h-4 text-amber-400" />
                      <span>Guardar Nuevo Jugador y Asignar a la Ronda</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowQuickAddForm(false)}
                      className="text-slate-400 hover:text-white text-xs"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Nombre y Apellido:
                      </label>
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Ej: Laura Morales, Juan Pérez..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                        autoFocus
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Cargo o Rol:
                      </label>
                      <input
                        type="text"
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                        placeholder="Ej: Desarrollador/a, Analista QA..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Suggestion Chips */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-400">Sugerencias:</span>
                    {SUGGESTED_ROLES.slice(0, 5).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setNewRole(r)}
                        className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300 border border-slate-700 transition-colors"
                      >
                        {r}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-300 mr-1">Color:</span>
                      {AVATAR_COLOR_PALETTE.map((c) => (
                        <button
                          key={c.class}
                          type="button"
                          onClick={() => setNewAvatarColor(c.class)}
                          className={`w-6 h-6 rounded-full ${c.class} transition-transform ${
                            newAvatarColor === c.class ? 'ring-2 ring-white scale-110' : 'opacity-60'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleCreatePlayer(undefined, 1)}
                        className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold shadow-sm flex items-center gap-1"
                        title="Guardar y poner como Jugador 1"
                      >
                        <span>Guardar en J1</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCreatePlayer(undefined, 2)}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold shadow-sm flex items-center gap-1"
                        title="Guardar y poner como Jugador 2"
                      >
                        <span>Guardar en J2</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCreatePlayer(undefined, 3)}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-sm flex items-center gap-1"
                        title="Guardar y poner como Jugador 3"
                      >
                        <span>Guardar en J3</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCreatePlayer()}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold border border-slate-700"
                        title="Guardar solo en el banco"
                      >
                        <span>Solo en Banco</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 3 Interactive Slots Section */}
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>Elegir los 3 Jugadores de la Ronda Activa</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Selecciona qué persona jugará en cada uno de los 3 turnos rotativos.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Slot 1 */}
                  <div className={`p-3.5 rounded-2xl border transition-all ${slot1Id ? 'bg-slate-900/90 border-indigo-500/50 shadow-md shadow-indigo-500/10' : 'bg-slate-900/40 border-slate-800'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        Jugador 1 (Turno 1)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowQuickAddForm(true);
                          setAutoAssignSlot(1);
                        }}
                        className="text-[10px] text-indigo-300 hover:text-white font-semibold flex items-center gap-1 bg-indigo-950/80 px-2 py-0.5 rounded-lg border border-indigo-700/50"
                      >
                        <UserPlus className="w-3 h-3" />
                        <span>+ Nuevo</span>
                      </button>
                    </div>

                    <label className="block text-[11px] text-slate-400 mb-1">
                      Elegir del banco:
                    </label>
                    <select
                      id="select-match-player-slot-1"
                      value={slot1Id}
                      onChange={(e) => {
                        const newId = e.target.value;
                        setSlot1Id(newId);
                        if (slot2Id === newId) setSlot2Id('');
                        if (slot3Id === newId) setSlot3Id('');
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      {participantsList.map((p) => {
                        const isElim = eliminatedPlayerIds.includes(p.id);
                        return (
                          <option
                            key={p.id}
                            value={p.id}
                            disabled={p.id === slot2Id || p.id === slot3Id || isElim}
                          >
                            {p.name} — ({p.role}) {isElim ? '💀 [ELIMINADO - Bloqueado]' : p.id === slot2Id ? '[En Slot 2]' : p.id === slot3Id ? '[En Slot 3]' : ''}
                          </option>
                        );
                      })}
                    </select>

                    {player1 && (
                      <div className={`mt-3 p-2.5 rounded-xl border flex items-center gap-2.5 ${
                        eliminatedPlayerIds.includes(player1.id)
                          ? 'bg-rose-950/40 border-rose-800 text-rose-200'
                          : 'bg-slate-950/80 border-slate-800'
                      }`}>
                        <div className={`w-8 h-8 rounded-xl ${player1.avatarColor || 'bg-indigo-600'} flex items-center justify-center text-white font-bold text-xs shadow-sm flex-shrink-0 relative`}>
                          {player1.name.charAt(0).toUpperCase()}
                          {eliminatedPlayerIds.includes(player1.id) && (
                            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-rose-600 rounded-full flex items-center justify-center text-[8px] text-white">
                              💀
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className={`text-xs font-bold truncate ${eliminatedPlayerIds.includes(player1.id) ? 'line-through text-rose-300' : 'text-white'}`}>
                            {player1.name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">{player1.role}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Slot 2 */}
                  <div className={`p-3.5 rounded-2xl border transition-all ${slot2Id ? 'bg-slate-900/90 border-amber-500/50 shadow-md shadow-amber-500/10' : 'bg-slate-900/40 border-slate-800'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        Jugador 2 (Turno 2)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowQuickAddForm(true);
                          setAutoAssignSlot(2);
                        }}
                        className="text-[10px] text-amber-300 hover:text-white font-semibold flex items-center gap-1 bg-amber-950/80 px-2 py-0.5 rounded-lg border border-amber-700/50"
                      >
                        <UserPlus className="w-3 h-3" />
                        <span>+ Nuevo</span>
                      </button>
                    </div>

                    <label className="block text-[11px] text-slate-400 mb-1">
                      Elegir del banco:
                    </label>
                    <select
                      id="select-match-player-slot-2"
                      value={slot2Id}
                      onChange={(e) => {
                        const newId = e.target.value;
                        setSlot2Id(newId);
                        if (slot1Id === newId) setSlot1Id('');
                        if (slot3Id === newId) setSlot3Id('');
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      {participantsList.map((p) => {
                        const isElim = eliminatedPlayerIds.includes(p.id);
                        return (
                          <option
                            key={p.id}
                            value={p.id}
                            disabled={p.id === slot1Id || p.id === slot3Id || isElim}
                          >
                            {p.name} — ({p.role}) {isElim ? '💀 [ELIMINADO - Bloqueado]' : p.id === slot1Id ? '[En Slot 1]' : p.id === slot3Id ? '[En Slot 3]' : ''}
                          </option>
                        );
                      })}
                    </select>

                    {player2 && (
                      <div className={`mt-3 p-2.5 rounded-xl border flex items-center gap-2.5 ${
                        eliminatedPlayerIds.includes(player2.id)
                          ? 'bg-rose-950/40 border-rose-800 text-rose-200'
                          : 'bg-slate-950/80 border-slate-800'
                      }`}>
                        <div className={`w-8 h-8 rounded-xl ${player2.avatarColor || 'bg-amber-600'} flex items-center justify-center text-white font-bold text-xs shadow-sm flex-shrink-0 relative`}>
                          {player2.name.charAt(0).toUpperCase()}
                          {eliminatedPlayerIds.includes(player2.id) && (
                            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-rose-600 rounded-full flex items-center justify-center text-[8px] text-white">
                              💀
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className={`text-xs font-bold truncate ${eliminatedPlayerIds.includes(player2.id) ? 'line-through text-rose-300' : 'text-white'}`}>
                            {player2.name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">{player2.role}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Slot 3 */}
                  <div className={`p-3.5 rounded-2xl border transition-all ${slot3Id ? 'bg-slate-900/90 border-emerald-500/50 shadow-md shadow-emerald-500/10' : 'bg-slate-900/40 border-slate-800'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Jugador 3 (Turno 3)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowQuickAddForm(true);
                          setAutoAssignSlot(3);
                        }}
                        className="text-[10px] text-emerald-300 hover:text-white font-semibold flex items-center gap-1 bg-emerald-950/80 px-2 py-0.5 rounded-lg border border-emerald-700/50"
                      >
                        <UserPlus className="w-3 h-3" />
                        <span>+ Nuevo</span>
                      </button>
                    </div>

                    <label className="block text-[11px] text-slate-400 mb-1">
                      Elegir del banco:
                    </label>
                    <select
                      id="select-match-player-slot-3"
                      value={slot3Id}
                      onChange={(e) => {
                        const newId = e.target.value;
                        setSlot3Id(newId);
                        if (slot1Id === newId) setSlot1Id('');
                        if (slot2Id === newId) setSlot2Id('');
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      {participantsList.map((p) => {
                        const isElim = eliminatedPlayerIds.includes(p.id);
                        return (
                          <option
                            key={p.id}
                            value={p.id}
                            disabled={p.id === slot1Id || p.id === slot2Id || isElim}
                          >
                            {p.name} — ({p.role}) {isElim ? '💀 [ELIMINADO - Bloqueado]' : p.id === slot1Id ? '[En Slot 1]' : p.id === slot2Id ? '[En Slot 2]' : ''}
                          </option>
                        );
                      })}
                    </select>

                    {player3 && (
                      <div className={`mt-3 p-2.5 rounded-xl border flex items-center gap-2.5 ${
                        eliminatedPlayerIds.includes(player3.id)
                          ? 'bg-rose-950/40 border-rose-800 text-rose-200'
                          : 'bg-slate-950/80 border-slate-800'
                      }`}>
                        <div className={`w-8 h-8 rounded-xl ${player3.avatarColor || 'bg-emerald-600'} flex items-center justify-center text-white font-bold text-xs shadow-sm flex-shrink-0 relative`}>
                          {player3.name.charAt(0).toUpperCase()}
                          {eliminatedPlayerIds.includes(player3.id) && (
                            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-rose-600 rounded-full flex items-center justify-center text-[8px] text-white">
                              💀
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className={`text-xs font-bold truncate ${eliminatedPlayerIds.includes(player3.id) ? 'line-through text-rose-300' : 'text-white'}`}>
                            {player3.name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">{player3.role}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Roster Selector List */}
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Asignación Rápida con 1 Clic desde el Banco ({participantsList.length})</span>
                    </h4>
                    {eliminatedPlayerIds.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-950 border border-rose-800 text-rose-300 flex items-center gap-1">
                        💀 {eliminatedPlayerIds.length} Eliminado(s)
                      </span>
                    )}
                  </div>
                  <div className="relative w-full sm:w-60">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por nombre/cargo..."
                      className="w-full pl-8 pr-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
                  {filteredRoster.map((p) => {
                    const isSlot1 = p.id === slot1Id;
                    const isSlot2 = p.id === slot2Id;
                    const isSlot3 = p.id === slot3Id;
                    const isEliminated = eliminatedPlayerIds.includes(p.id);

                    return (
                      <div
                        key={p.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                          isEliminated
                            ? 'bg-rose-950/20 border-rose-900/40 opacity-55'
                            : isSlot1
                            ? 'bg-indigo-950/50 border-indigo-500/60'
                            : isSlot2
                            ? 'bg-amber-950/50 border-amber-500/60'
                            : isSlot3
                            ? 'bg-emerald-950/50 border-emerald-500/60'
                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className={`w-7 h-7 rounded-lg ${p.avatarColor || 'bg-indigo-600'} flex items-center justify-center text-white font-bold text-xs flex-shrink-0 relative`}>
                            {p.name.charAt(0).toUpperCase()}
                            {isEliminated && (
                              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-rose-600 rounded-full flex items-center justify-center text-[7px] text-white">
                                💀
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className={`text-xs font-bold truncate ${isEliminated ? 'line-through text-slate-400' : 'text-white'}`}>
                              {p.name}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">{p.role}</div>
                          </div>
                        </div>

                        {/* Slot Buttons or Eliminated Tag */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {isEliminated ? (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-950 border border-rose-800/60 text-rose-400">
                              Eliminado
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleAssignToSlot(p.id, 1)}
                                className={`px-1.5 py-1 rounded text-[10px] font-bold transition-all cursor-pointer ${
                                  isSlot1
                                    ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-white'
                                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                                }`}
                                title="Asignar al Jugador 1"
                              >
                                J1
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAssignToSlot(p.id, 2)}
                                className={`px-1.5 py-1 rounded text-[10px] font-bold transition-all cursor-pointer ${
                                  isSlot2
                                    ? 'bg-amber-600 text-white shadow-sm ring-1 ring-white'
                                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                                }`}
                                title="Asignar al Jugador 2"
                              >
                                J2
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAssignToSlot(p.id, 3)}
                                className={`px-1.5 py-1 rounded text-[10px] font-bold transition-all cursor-pointer ${
                                  isSlot3
                                    ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-white'
                                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                                }`}
                                title="Asignar al Jugador 3"
                              >
                                J3
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* TAB: Extraer Jugadores desde Excel (.xlsx, .csv)     */}
          {/* ---------------------------------------------------- */}
          {activeTab === 'excel_import' && (
            <div className="space-y-4">
              {/* Instructions & Template Download Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-slate-900 to-teal-950/60 border border-emerald-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 border border-emerald-500/50 flex items-center justify-center text-emerald-400 flex-shrink-0">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                      <span>Importar Lista Masiva desde Excel</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                        .XLSX, .XLS, .CSV
                      </span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Carga tu archivo con columnas de <strong>Nombre</strong> y <strong>Cargo / Área</strong>. El sistema detectará automáticamente a todos los participantes.
                    </p>
                  </div>
                </div>

                <button
                  id="btn-download-sample-excel"
                  type="button"
                  onClick={handleDownloadSampleExcel}
                  className="w-full sm:w-auto px-3 py-2 rounded-xl bg-emerald-900/60 hover:bg-emerald-800/80 text-emerald-200 border border-emerald-700/60 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer flex-shrink-0"
                  title="Descargar plantilla de Excel lista para rellenar"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Plantilla (.xlsx)</span>
                </button>
              </div>

              {/* Input Switch: Upload vs Paste */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExcelInputMode('file')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    excelInputMode === 'file'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Subir Archivo Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExcelInputMode('paste')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    excelInputMode === 'paste'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>Pegar Tabla Copiada de Excel</span>
                </button>
              </div>

              {/* Upload Dropzone */}
              {excelInputMode === 'file' && (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      handleFileUpload(e.dataTransfer.files[0]);
                    }
                  }}
                  className="p-6 rounded-2xl border-2 border-dashed border-slate-700 hover:border-emerald-500/70 bg-slate-950/60 hover:bg-slate-900/80 transition-all text-center cursor-pointer group"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                  />
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 group-hover:bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center mb-2.5 transition-all">
                    <UploadCloud className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {isProcessingExcel ? 'Leyendo archivo Excel...' : 'Haz clic o arrastra tu archivo Excel (.xlsx, .xls, .csv)'}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Detecta automáticamente nombres como Juan Pérez, Ana Gómez y sus cargos
                  </p>
                </div>
              )}

              {/* Direct Paste Area */}
              {excelInputMode === 'paste' && (
                <div className="space-y-2">
                  <textarea
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder="Pega aquí las celdas copiadas directamente de Excel o Google Sheets...&#10;Ejemplo:&#10;Juan Camilo Pérez	Líder de TI&#10;Carolina Gómez	Analista Financiera&#10;Martín Morales	Diseñador UI"
                    className="w-full h-32 px-3 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-emerald-500"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handlePastedTextProcess}
                      disabled={!pastedText.trim() || isProcessingExcel}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      <span>Extraer Jugadores del Texto</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Extracted Players Preview Section */}
              {parsedExcelRows.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-white uppercase tracking-wider">
                        📋 Participantes Extraídos ({parsedExcelRows.filter((r) => r.isValid).length}):
                      </span>
                      {detectedCols.name && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                          Columna Nombre: <strong>{detectedCols.name}</strong>
                        </span>
                      )}
                      {detectedCols.role && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                          Columna Cargo: <strong>{detectedCols.role}</strong>
                        </span>
                      )}
                    </div>

                    {/* Mode selector */}
                    <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setExcelImportMode('append')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                          excelImportMode === 'append'
                            ? 'bg-indigo-600 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        ➕ Sumar al banco actual
                      </button>
                      <button
                        type="button"
                        onClick={() => setExcelImportMode('replace')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                          excelImportMode === 'replace'
                            ? 'bg-rose-600 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                        title="Elimina los jugadores anteriores y deja solo los de este Excel"
                      >
                        🔄 Reemplazar todo el banco
                      </button>
                    </div>
                  </div>

                  {/* 3 Active Match Player Selectors from Excel */}
                  <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                        <Swords className="w-3.5 h-3.5 text-amber-400" />
                        <span>Escoger los 3 Jugadores de este Excel que se Enfrentarán en la Ronda:</span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          const validIndices = parsedExcelRows
                            .map((r, i) => (r.isValid ? i : -1))
                            .filter((i) => i !== -1);
                          if (validIndices.length >= 3) {
                            const shuffled = [...validIndices].sort(() => 0.5 - Math.random());
                            setExcelSlot1Idx(shuffled[0]);
                            setExcelSlot2Idx(shuffled[1]);
                            setExcelSlot3Idx(shuffled[2]);
                          }
                        }}
                        className="text-[11px] text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
                      >
                        <Shuffle className="w-3 h-3" />
                        <span>Sortear 3 al azar</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-indigo-400 uppercase mb-1">
                          Jugador 1 (Turno 1)
                        </label>
                        <select
                          value={excelSlot1Idx}
                          onChange={(e) => setExcelSlot1Idx(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white font-semibold cursor-pointer focus:border-indigo-500"
                        >
                          {parsedExcelRows.map((r, idx) => (
                            <option key={idx} value={idx} disabled={!r.isValid || idx === excelSlot2Idx || idx === excelSlot3Idx}>
                              {r.name} ({r.role}) {idx === excelSlot2Idx ? '[En J2]' : idx === excelSlot3Idx ? '[En J3]' : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-amber-400 uppercase mb-1">
                          Jugador 2 (Turno 2)
                        </label>
                        <select
                          value={excelSlot2Idx}
                          onChange={(e) => setExcelSlot2Idx(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white font-semibold cursor-pointer focus:border-amber-500"
                        >
                          {parsedExcelRows.map((r, idx) => (
                            <option key={idx} value={idx} disabled={!r.isValid || idx === excelSlot1Idx || idx === excelSlot3Idx}>
                              {r.name} ({r.role}) {idx === excelSlot1Idx ? '[En J1]' : idx === excelSlot3Idx ? '[En J3]' : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-emerald-400 uppercase mb-1">
                          Jugador 3 (Turno 3)
                        </label>
                        <select
                          value={excelSlot3Idx}
                          onChange={(e) => setExcelSlot3Idx(Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white font-semibold cursor-pointer focus:border-emerald-500"
                        >
                          {parsedExcelRows.map((r, idx) => (
                            <option key={idx} value={idx} disabled={!r.isValid || idx === excelSlot1Idx || idx === excelSlot2Idx}>
                              {r.name} ({r.role}) {idx === excelSlot1Idx ? '[En J1]' : idx === excelSlot2Idx ? '[En J2]' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Editable Preview Table */}
                  <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                    {parsedExcelRows.map((r, idx) => {
                      const isSlot1 = idx === excelSlot1Idx;
                      const isSlot2 = idx === excelSlot2Idx;
                      const isSlot3 = idx === excelSlot3Idx;

                      return (
                        <div
                          key={idx}
                          className={`p-2 rounded-xl border flex items-center justify-between gap-2 text-xs transition-all ${
                            !r.isValid
                              ? 'bg-rose-950/40 border-rose-800/50'
                              : isSlot1
                              ? 'bg-indigo-950/50 border-indigo-500/60'
                              : isSlot2
                              ? 'bg-amber-950/50 border-amber-500/60'
                              : isSlot3
                              ? 'bg-emerald-950/50 border-emerald-500/60'
                              : 'bg-slate-900/70 border-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <span className="text-[10px] font-mono text-slate-500 w-5 text-right">
                              #{idx + 1}
                            </span>
                            <div className={`w-6 h-6 rounded-lg ${r.avatarColor || 'bg-indigo-600'} flex items-center justify-center text-white font-bold text-[10px] flex-shrink-0`}>
                              {r.name.charAt(0).toUpperCase()}
                            </div>
                            <input
                              type="text"
                              value={r.name}
                              onChange={(e) => {
                                const updated = [...parsedExcelRows];
                                updated[idx].name = e.target.value;
                                updated[idx].isValid = e.target.value.trim().length >= 2;
                                setParsedExcelRows(updated);
                              }}
                              className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs text-white font-semibold w-1/2 focus:outline-none focus:border-emerald-500"
                              placeholder="Nombre"
                            />
                            <input
                              type="text"
                              value={r.role}
                              onChange={(e) => {
                                const updated = [...parsedExcelRows];
                                updated[idx].role = e.target.value;
                                setParsedExcelRows(updated);
                              }}
                              className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs text-slate-300 w-1/2 focus:outline-none focus:border-emerald-500"
                              placeholder="Cargo o Rol"
                            />
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => setExcelSlot1Idx(idx)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                isSlot1 ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                              }`}
                              title="Poner en Slot 1"
                            >
                              J1
                            </button>
                            <button
                              type="button"
                              onClick={() => setExcelSlot2Idx(idx)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                isSlot2 ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                              }`}
                              title="Poner en Slot 2"
                            >
                              J2
                            </button>
                            <button
                              type="button"
                              onClick={() => setExcelSlot3Idx(idx)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                isSlot3 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                              }`}
                              title="Poner en Slot 3"
                            >
                              J3
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setParsedExcelRows((prev) => prev.filter((_, i) => i !== idx));
                              }}
                              className="p-1 text-slate-500 hover:text-rose-400"
                              title="Eliminar fila"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Submit Excel Import */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <div className="text-xs text-slate-400">
                      Modo: <strong className="text-emerald-400">{excelImportMode === 'append' ? 'Sumar al banco' : 'Reemplazar banco completo'}</strong>
                    </div>

                    <button
                      id="btn-confirm-excel-import"
                      type="button"
                      onClick={handleConfirmExcelImport}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Guardar {parsedExcelRows.filter((r) => r.isValid).length} Jugadores en el Banco</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* TAB: Guardar Nuevo Jugador Manual Form               */}
          {/* ---------------------------------------------------- */}
          {activeTab === 'new_player' && (
            <form onSubmit={(e) => handleCreatePlayer(e)} className="space-y-4">
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-amber-400" />
                  <span>Registrar Participante en el Banco de Jugadores</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Nombre y Apellido *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        id="input-new-player-name"
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Ej: Daniel Castillo, Sofía Méndez..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                        required
                        autoFocus
                      />
                    </div>
                  </div>

                  {/* Role */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Cargo, Rol o Área en la Empresa *
                    </label>
                    <div className="relative">
                      <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        id="input-new-player-role"
                        type="text"
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                        placeholder="Ej: Gerente de Ventas, Desarrollador..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Role Suggestions */}
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1.5">
                    Roles comunes de sugerencia:
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_ROLES.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setNewRole(r)}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-[11px] border border-slate-700 transition-colors"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Color de Ficha / Avatar:
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    {AVATAR_COLOR_PALETTE.map((c) => (
                      <button
                        key={c.class}
                        type="button"
                        onClick={() => setNewAvatarColor(c.class)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                          newAvatarColor === c.class
                            ? 'bg-slate-800 border-white text-white shadow-md'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full ${c.class}`} />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Auto Assign to Current Slot (Optional) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    ¿Asignar inmediatamente a un turno de la ronda activa?
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => setAutoAssignSlot(0)}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all text-center ${
                        autoAssignSlot === 0
                          ? 'bg-slate-800 text-white border-slate-600 ring-1 ring-slate-400'
                          : 'bg-slate-900/60 text-slate-400 border-slate-800'
                      }`}
                    >
                      Solo en el banco
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoAssignSlot(1)}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all text-center ${
                        autoAssignSlot === 1
                          ? 'bg-indigo-600 text-white border-indigo-400 ring-1 ring-indigo-300'
                          : 'bg-slate-900/60 text-indigo-400 border-slate-800'
                      }`}
                    >
                      Poner como Jugador 1
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoAssignSlot(2)}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all text-center ${
                        autoAssignSlot === 2
                          ? 'bg-amber-600 text-white border-amber-400 ring-1 ring-amber-300'
                          : 'bg-slate-900/60 text-amber-400 border-slate-800'
                      }`}
                    >
                      Poner como Jugador 2
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoAssignSlot(3)}
                      className={`p-2 rounded-xl text-xs font-semibold border transition-all text-center ${
                        autoAssignSlot === 3
                          ? 'bg-emerald-600 text-white border-emerald-400 ring-1 ring-emerald-300'
                          : 'bg-slate-900/60 text-emerald-400 border-slate-800'
                      }`}
                    >
                      Poner como Jugador 3
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('match')}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  id="btn-submit-save-player"
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-500 hover:to-amber-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Guardar Participante</span>
                </button>
              </div>
            </form>
          )}

          {/* ---------------------------------------------------- */}
          {/* TAB: Banco Completo Directory                        */}
          {/* ---------------------------------------------------- */}
          {activeTab === 'roster' && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pb-2">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="search-roster-players"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar en banco por nombre o cargo..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTab('excel_import')}
                    className="flex-1 sm:flex-initial px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>📥 Importar Excel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('new_player')}
                    className="flex-1 sm:flex-initial px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>+ Nuevo</span>
                  </button>
                </div>
              </div>

              {filteredRoster.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No se encontraron participantes que coincidan con &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {filteredRoster.map((p) => {
                    const isSlot1 = p.id === slot1Id;
                    const isSlot2 = p.id === slot2Id;
                    const isSlot3 = p.id === slot3Id;
                    const isSelectedInMatch = isSlot1 || isSlot2 || isSlot3;
                    const isEditing = editingPlayerId === p.id;

                    if (isEditing) {
                      return (
                        <div key={p.id} className="p-3.5 rounded-2xl bg-slate-950 border border-indigo-500/60 space-y-3 shadow-lg">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Nombre</label>
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Nombre"
                                className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">Cargo o Rol</label>
                              <input
                                type="text"
                                value={editRole}
                                onChange={(e) => setEditRole(e.target.value)}
                                placeholder="Cargo"
                                className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                              />
                            </div>
                          </div>

                          {/* Score field in edit */}
                          <div className="p-2.5 bg-slate-900 rounded-xl border border-amber-500/40 flex items-center justify-between gap-3">
                            <div>
                              <span className="text-xs font-bold text-amber-400 block">Puntos Acumulados</span>
                              <span className="text-[10px] text-slate-400">Modifica el puntaje del jugador</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditScore((s) => Math.max(0, s - 10))}
                                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-rose-950 text-rose-300 text-xs font-bold"
                              >
                                -10
                              </button>
                              <input
                                type="number"
                                min="0"
                                value={editScore}
                                onChange={(e) => setEditScore(Math.max(0, parseInt(e.target.value, 10) || 0))}
                                className="w-16 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs font-extrabold text-amber-400 font-mono text-center"
                              />
                              <button
                                type="button"
                                onClick={() => setEditScore((s) => s + 10)}
                                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-emerald-950 text-emerald-300 text-xs font-bold"
                              >
                                +10
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {AVATAR_COLOR_PALETTE.slice(0, 5).map((c) => (
                                <button
                                  key={c.class}
                                  type="button"
                                  onClick={() => setEditAvatarColor(c.class)}
                                  className={`w-5 h-5 rounded-full ${c.class} ${editAvatarColor === c.class ? 'ring-2 ring-white scale-110' : 'opacity-60'}`}
                                />
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingPlayerId(null)}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold"
                              >
                                Cancelar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(p.id)}
                                className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                              >
                                Guardar
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={p.id}
                        className={`p-3 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 ${
                          isSelectedInMatch
                            ? 'bg-slate-900/90 border-indigo-500/60 shadow-sm'
                            : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-9 h-9 rounded-xl ${p.avatarColor || 'bg-indigo-600'} flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0`}>
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-xs sm:text-sm font-bold text-white truncate">{p.name}</h4>
                              {isSlot1 && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                                  ⚔️ Jugador 1
                                </span>
                              )}
                              {isSlot2 && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                  ⚔️ Jugador 2
                                </span>
                              )}
                              {isSlot3 && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                  ⚔️ Jugador 3
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 truncate flex items-center gap-1">
                              <Briefcase className="w-3 h-3 text-slate-500" />
                              <span>{p.role}</span>
                            </p>
                          </div>
                        </div>

                        {/* Metrics and Actions */}
                        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800/80">
                          <div className="text-left sm:text-right">
                            <span className="text-[10px] text-slate-400 uppercase font-semibold block leading-none mb-0.5">Puntos</span>
                            <div className="flex items-center gap-1">
                              {onUpdateParticipantScore && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateParticipantScore(p.id, Math.max(0, (p.score ?? 0) - 10))}
                                  className="w-4 h-4 rounded bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 text-[9px] font-bold flex items-center justify-center cursor-pointer"
                                  title="Restar 10 puntos"
                                >
                                  -
                                </button>
                              )}
                              <span className="text-xs font-bold text-amber-400 font-mono">{p.score}</span>
                              {onUpdateParticipantScore && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateParticipantScore(p.id, (p.score ?? 0) + 10)}
                                  className="w-4 h-4 rounded bg-slate-800 hover:bg-emerald-950 text-slate-400 hover:text-emerald-300 text-[9px] font-bold flex items-center justify-center cursor-pointer"
                                  title="Sumar 10 puntos"
                                >
                                  +
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Quick Slot Assign Buttons */}
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleAssignToSlot(p.id, 1)}
                              className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors ${
                                isSlot1 ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              }`}
                              title="Poner en Slot 1"
                            >
                              J1
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAssignToSlot(p.id, 2)}
                              className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors ${
                                isSlot2 ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              }`}
                              title="Poner en Slot 2"
                            >
                              J2
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAssignToSlot(p.id, 3)}
                              className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors ${
                                isSlot3 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              }`}
                              title="Poner en Slot 3"
                            >
                              J3
                            </button>
                          </div>

                          {/* Options */}
                          <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(p)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                              title="Editar nombre y cargo"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            {onResetParticipantStats && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`¿Reiniciar puntos de ${p.name}?`)) {
                                    onResetParticipantStats(p.id);
                                  }
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
                                title="Reiniciar puntos"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (participantsList.length <= 3) {
                                  alert('Deben existir al menos 3 jugadores en el banco.');
                                  return;
                                }
                                if (window.confirm(`¿Eliminar a ${p.name}?`)) {
                                  onDeleteParticipant(p.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                              title="Eliminar del banco"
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

        {/* Modal Footer */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800 flex-shrink-0 mt-3">
          <div className="text-xs text-slate-400 hidden sm:flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Enfrentamiento: <strong>{player1?.name || 'J1'}</strong> vs <strong>{player2?.name || 'J2'}</strong> vs <strong>{player3?.name || 'J3'}</strong></span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              id="btn-cancel-select-players"
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              Cancelar
            </button>
            <button
              id="btn-confirm-match-players"
              type="button"
              onClick={handleConfirmMatch}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-600 hover:from-indigo-500 hover:to-amber-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Confirmar los 3 del Enfrentamiento</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
