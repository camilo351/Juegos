import * as XLSX from 'xlsx';
import { Participant } from '../types';

export interface ParsedPlayerRow {
  name: string;
  role: string;
  initialScore?: number;
  avatarColor?: string;
  isValid: boolean;
  validationError?: string;
}

export interface ExcelPlayerParseResult {
  players: ParsedPlayerRow[];
  totalRows: number;
  validCount: number;
  sheetName?: string;
  detectedColumns: {
    nameColumn: string;
    roleColumn: string;
  };
  errors: string[];
}

const DEFAULT_AVATAR_COLORS = [
  'from-indigo-500 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-emerald-500 to-teal-600',
  'from-rose-500 to-pink-600',
  'from-cyan-500 to-blue-600',
  'from-violet-500 to-fuchsia-600',
  'from-lime-500 to-emerald-600',
  'from-yellow-500 to-amber-600'
];

/**
 * Common column header keywords for Name in Spanish and English
 */
const NAME_KEYWORDS = [
  'nombre',
  'nombres',
  'jugador',
  'jugadores',
  'participante',
  'participantes',
  'persona',
  'colaborador',
  'empleado',
  'usuario',
  'integrante',
  'name',
  'player',
  'participant',
  'full name',
  'fullname',
  'nombre completo'
];

/**
 * Common column header keywords for Role / Area in Spanish and English
 */
const ROLE_KEYWORDS = [
  'cargo',
  'rol',
  'puesto',
  'area',
  'área',
  'departamento',
  'depto',
  'equipo',
  'role',
  'position',
  'job',
  'title',
  'job title',
  'profesion',
  'profesión',
  'ocupacion',
  'ocupación',
  'especialidad'
];

/**
 * Clean text string
 */
function cleanText(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

/**
 * Parse an Excel file (ArrayBuffer or File) and extract participant rows.
 */
export async function parseExcelPlayerFile(fileData: ArrayBuffer | Uint8Array): Promise<ExcelPlayerParseResult> {
  const errors: string[] = [];
  try {
    const workbook = XLSX.read(fileData, { type: 'array' });
    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
      return {
        players: [],
        totalRows: 0,
        validCount: 0,
        detectedColumns: { nameColumn: '', roleColumn: '' },
        errors: ['El archivo de Excel no contiene hojas de cálculo legibles.']
      };
    }

    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // Convert sheet to JSON array of arrays or objects
    const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

    return parseRawRowsToPlayers(rawRows, firstSheetName);
  } catch (err: any) {
    return {
      players: [],
      totalRows: 0,
      validCount: 0,
      detectedColumns: { nameColumn: '', roleColumn: '' },
      errors: [`Error al procesar el archivo Excel: ${err?.message || 'Formato no soportado'}`]
    };
  }
}

/**
 * Parse raw table rows (array of rows) into structured participants.
 */
export function parseRawRowsToPlayers(rawRows: any[][], sheetName = 'Hoja 1'): ExcelPlayerParseResult {
  const errors: string[] = [];
  if (!rawRows || rawRows.length === 0) {
    return {
      players: [],
      totalRows: 0,
      validCount: 0,
      sheetName,
      detectedColumns: { nameColumn: '', roleColumn: '' },
      errors: ['No se encontraron filas con información en el archivo.']
    };
  }

  // Filter out completely blank rows
  const cleanRows = rawRows.filter((r) => Array.isArray(r) && r.some((c) => cleanText(c).length > 0));

  if (cleanRows.length === 0) {
    return {
      players: [],
      totalRows: 0,
      validCount: 0,
      sheetName,
      detectedColumns: { nameColumn: '', roleColumn: '' },
      errors: ['El archivo está vacío o solo contiene celdas en blanco.']
    };
  }

  // Determine if row 0 is a header row
  let headerRowIndex = -1;
  let nameColIndex = 0;
  let roleColIndex = 1;
  let nameHeaderLabel = 'Columna A (Nombre)';
  let roleHeaderLabel = 'Columna B (Cargo)';

  for (let i = 0; i < Math.min(5, cleanRows.length); i++) {
    const row = cleanRows[i];
    const lowerRow = row.map((cell) => cleanText(cell).toLowerCase());

    const foundNameIdx = lowerRow.findIndex((cell) =>
      NAME_KEYWORDS.some((kw) => cell === kw || cell.includes(kw))
    );
    const foundRoleIdx = lowerRow.findIndex((cell) =>
      ROLE_KEYWORDS.some((kw) => cell === kw || cell.includes(kw))
    );

    if (foundNameIdx !== -1 || foundRoleIdx !== -1) {
      headerRowIndex = i;
      if (foundNameIdx !== -1) {
        nameColIndex = foundNameIdx;
        nameHeaderLabel = cleanText(row[foundNameIdx]) || `Columna ${foundNameIdx + 1}`;
      }
      if (foundRoleIdx !== -1 && foundRoleIdx !== foundNameIdx) {
        roleColIndex = foundRoleIdx;
        roleHeaderLabel = cleanText(row[foundRoleIdx]) || `Columna ${foundRoleIdx + 1}`;
      } else if (foundNameIdx === 0 && row.length > 1) {
        roleColIndex = 1;
        roleHeaderLabel = cleanText(row[1]) || 'Columna 2';
      }
      break;
    }
  }

  const dataStartIndex = headerRowIndex >= 0 ? headerRowIndex + 1 : 0;
  const parsedPlayers: ParsedPlayerRow[] = [];

  for (let i = dataStartIndex; i < cleanRows.length; i++) {
    const row = cleanRows[i];
    const rawName = cleanText(row[nameColIndex]);
    let rawRole = roleColIndex < row.length ? cleanText(row[roleColIndex]) : '';

    if (!rawRole) {
      // Look for any other column in this row that has text
      const otherCol = row.find((c, idx) => idx !== nameColIndex && cleanText(c).length > 0);
      rawRole = otherCol ? cleanText(otherCol) : 'Participante';
    }

    if (!rawName) continue; // Skip rows without name

    const color = DEFAULT_AVATAR_COLORS[parsedPlayers.length % DEFAULT_AVATAR_COLORS.length];

    parsedPlayers.push({
      name: rawName,
      role: rawRole || 'Participante',
      avatarColor: color,
      isValid: rawName.length >= 2,
      validationError: rawName.length < 2 ? 'Nombre demasiado corto' : undefined
    });
  }

  const validCount = parsedPlayers.filter((p) => p.isValid).length;

  if (parsedPlayers.length === 0) {
    errors.push('No se pudieron extraer jugadores válidos. Verifica que el archivo tenga nombres en las columnas.');
  }

  return {
    players: parsedPlayers,
    totalRows: cleanRows.length - (headerRowIndex >= 0 ? 1 : 0),
    validCount,
    sheetName,
    detectedColumns: {
      nameColumn: nameHeaderLabel,
      roleColumn: roleHeaderLabel
    },
    errors
  };
}

/**
 * Parse pasted text (CSV, TSV, or tab-separated text copied from Excel / Google Sheets).
 */
export function parsePastedTextToPlayers(text: string): ExcelPlayerParseResult {
  if (!text || !text.trim()) {
    return {
      players: [],
      totalRows: 0,
      validCount: 0,
      detectedColumns: { nameColumn: '', roleColumn: '' },
      errors: ['No se ha pegado ningún texto o contenido.']
    };
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const rawRows: string[][] = lines.map((line) => {
    // Check delimiter: tab, comma, semicolon, pipe
    if (line.includes('\t')) {
      return line.split('\t').map((c) => c.trim());
    }
    if (line.includes(';')) {
      return line.split(';').map((c) => c.trim());
    }
    if (line.includes('|')) {
      return line.split('|').map((c) => c.trim());
    }
    if (line.includes(',')) {
      return line.split(',').map((c) => c.trim());
    }
    // Single column line
    return [line];
  });

  return parseRawRowsToPlayers(rawRows, 'Texto Pegado');
}

/**
 * Convert parsed player rows into full Participant domain models ready for state
 */
export function convertParsedRowsToParticipants(rows: ParsedPlayerRow[]): Participant[] {
  return rows
    .filter((r) => r.isValid && r.name.trim().length > 0)
    .map((r, index) => ({
      id: `player-import-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 6)}`,
      name: r.name.trim(),
      role: r.role.trim() || 'Participante',
      score: 0,
      roundsPlayed: 0,
      cardsAnswered: 0,
      correctAnswers: 0,
      streak: 0,
      bestStreak: 0,
      avatarColor: r.avatarColor || DEFAULT_AVATAR_COLORS[index % DEFAULT_AVATAR_COLORS.length],
      createdAt: Date.now() + index
    }));
}

/**
 * Generate a downloadable Excel template with sample players
 */
export function generateSampleExcelWorkbook(): Uint8Array {
  const sampleData = [
    ['Nombre y Apellidos', 'Cargo / Rol / Área', 'Puntos Iniciales'],
    ['Ana María Gómez', 'Directora de Finanzas', 0],
    ['Carlos Eduardo Reyes', 'Líder de Desarrollo Frontend', 0],
    ['Lucía Fernández', 'Analista de Riesgos y Cumplimiento', 0],
    ['Diego Alejandro Vargas', 'Ingeniero de Operaciones / DevOps', 0],
    ['Valentina Morales', 'Especialista en Talento Humano', 0],
    ['Santiago Herrera', 'Diseñador UI/UX & Producto', 0],
    ['Gabriela Castro', 'Gerente de Proyectos (PMO)', 0],
    ['Mateo Silva', 'Especialista en Ciberseguridad', 0]
  ];

  const ws = XLSX.utils.aoa_to_sheet(sampleData);

  // Set column widths
  ws['!cols'] = [{ wch: 28 }, { wch: 35 }, { wch: 16 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Jugadores');

  return XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
}
