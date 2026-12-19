import mammoth from 'mammoth';
import { Question } from '../types';

export interface ParseResult {
  questions: Question[];
  errors: string[];
  warnings: string[];
  rawText: string;
}

/**
 * Regular expressions to detect if an option is marked as correct next to or inside its text.
 */
const INLINE_CORRECT_REGEXES = [
  /(?:\((?:correcta!?|correcto!?|correct!?|correctas|correctos|respuesta\s*correcta|respuesta|rta|rpta|soluci[oó]n|soluci[oó]n\s*correcta|clave|acierto|v[aá]lida|valida|ok|bien|acertada|verdadera|verdadero|es\s*(?:la\s*)?correcta|esta\s*es(?:\s*la\s*correcta)?|opci[oó]n\s*correcta|la\s*correcta|rpta:?\s*correcta|rta:?\s*correcta)\))/i,
  /(?:\[(?:correcta!?|correcto!?|correct!?|x|X|\*|v|V|check|✓|✔|bien|ok|acierto)\])/i,
  /(?:\((?:x|X|\*|v|V|check|✓|✔)\))/,
  /(?:[✓✔✅☑👍★⭐])/,
  /(?:(?:<--|<---|<--|<-|←|->|-->|→|=>)\s*(?:correcta|correcto|respuesta|rta|rpta|soluci[oó]n|clave|v[aá]lida|valida|ok|bien)?)/i,
  /(?:(?:--|-|:|=|~)\s*(?:correcta|correcto|respuesta\s*correcta|rta|rpta|soluci[oó]n|clave|v[aá]lida|valida|ok|bien))\b/i,
  /(?:\*\s*$|^\s*\*)/,
  /(?:\b(?:correcta|correcto|correct)\s*[\.!]?$)/i,
  /(?:\b(?:es\s+correcta|es\s+la\s+correcta)\s*[\.!]?$)/i
];

/**
 * Strips all inline correctness marks and returns clean text + isMarkedCorrect flag
 */
export function extractOptionContent(rawText: string): { cleanText: string; isMarkedCorrect: boolean } {
  let text = rawText.trim();
  let isMarkedCorrect = false;

  // Check prefix marks like "* A)", "✓ A)", "[x] A)", "(x) A)", "-> A)", "✅ A)", "A*)", "A)*"
  const prefixMatch = text.match(/^(\*|[✓✔✅☑👍★⭐]|\(x\)|\((?:\*|v|check)\)|\[x\]|\[(?:\*|v|check)\]|->|-->|←|→|<--)\s*/i);
  if (prefixMatch) {
    isMarkedCorrect = true;
    text = text.substring(prefixMatch[0].length).trim();
  }

  // Check asterisk or check right after letter e.g. "A*)", "A)*", "a*", "1*"
  if (/^[a-dA-D1-4]\s*[\*\✓\✔\✅]\s*[\.\)\:\-]\s*/.test(text)) {
    isMarkedCorrect = true;
    text = text.replace(/^[a-dA-D1-4]\s*[\*\✓\✔\✅]\s*[\.\)\:\-]\s*/, '').trim();
  }

  // Check all inline correctness patterns
  for (const regex of INLINE_CORRECT_REGEXES) {
    if (regex.test(text)) {
      isMarkedCorrect = true;
      text = text.replace(regex, '').trim();
    }
  }

  // Clean trailing and leading dashes, colons, bullets or punctuation leftover
  text = text
    .replace(/^[\s\-–—:=•\.]+/g, '')
    .replace(/[\s\-–—:=•\.]+$/g, '')
    .trim();

  return { cleanText: text, isMarkedCorrect };
}

/**
 * Normalizes answer text strings (e.g., "Verdadero", "V", "True", "Sí", "Si", "Falso", "F", "No", "B", "Opción A")
 */
function normalizeAnswerValue(val: string): { type: 'letter' | 'tf' | 'yn' | 'text'; value: number; raw: string } {
  const clean = val.trim().toLowerCase().replace(/[.:,\-_()]/g, '').trim();

  // Letters, Numbers & Spanish Ordinals
  if (clean === 'a' || clean === '1' || clean === 'opcion a' || clean === 'opción a' || clean === 'letra a' || clean === '1ro' || clean === '1er' || clean === '1°' || clean === 'primero') return { type: 'letter', value: 0, raw: clean };
  if (clean === 'b' || clean === '2' || clean === 'opcion b' || clean === 'opción b' || clean === 'letra b' || clean === '2do' || clean === '2°' || clean === 'segundo') return { type: 'letter', value: 1, raw: clean };
  if (clean === 'c' || clean === '3' || clean === 'opcion c' || clean === 'opción c' || clean === 'letra c' || clean === '3ro' || clean === '3er' || clean === '3°' || clean === 'tercero') return { type: 'letter', value: 2, raw: clean };
  if (clean === 'd' || clean === '4' || clean === 'opcion d' || clean === 'opción d' || clean === 'letra d' || clean === '4to' || clean === '4°' || clean === 'cuarto') return { type: 'letter', value: 3, raw: clean };

  // True / False
  if (clean === 'v' || clean === 'verdadero' || clean === 'true' || clean === 'cierto' || clean === 't') {
    return { type: 'tf', value: 0, raw: clean };
  }
  if (clean === 'f' || clean === 'falso' || clean === 'false') {
    return { type: 'tf', value: 1, raw: clean };
  }

  // Yes / No
  if (clean === 'si' || clean === 'sí' || clean === 'yes' || clean === 's' || clean === 'y') {
    return { type: 'yn', value: 0, raw: clean };
  }
  if (clean === 'no' || clean === 'n') {
    return { type: 'yn', value: 1, raw: clean };
  }

  return { type: 'text', value: -1, raw: val.trim() };
}

/**
 * Checks if a line is a separate Answer line (e.g. "Respuesta: B", "Rta: A", "Solución: 3")
 */
function isAnswerLine(line: string): boolean {
  return /^(?:respuesta\s*correcta|respuesta|soluci[oó]n|solucion|correcta|opci[oó]n\s*correcta|r|rta|rpta|clave|ans|answer)[:\-\.]\s*.+/i.test(line);
}

/**
 * Checks if a line starts an option item.
 */
function isOptionLine(line: string): boolean {
  const trimmed = line.trim();
  if (/^(\*|[✓✔✅☑👍★⭐]|\(x\)|\((?:\*|v|check)\)|\[x\]|\[(?:\*|v|check)\]|->|-->|←|→|<--)\s*([a-dA-DvVfF1-4]|\([a-dA-D1-4]\)|\[[a-dA-D1-4]\])[\.\)\:\-\/]?\s+/i.test(trimmed)) {
    return true;
  }
  if (/^(\([a-dA-DvVfF1-4]\)|\[[a-dA-DvVfF1-4]\]|[a-dA-DvVfF1-4][\.\)\:\-\/])\s+/i.test(trimmed)) {
    return true;
  }
  if (/^(\*|[✓✔✅☑👍★⭐]|\(x\)|\[x\])?\s*(?:verdadero|falso|cierto|true|false)\b/i.test(trimmed)) {
    return true;
  }
  if (/^(\*|[✓✔✅☑👍★⭐]|\(x\)|\[x\])?\s*(?:s[ií]|no)\b/i.test(trimmed)) {
    return true;
  }
  if (/^[•\-*○▪▫–—]\s+[^\s]/i.test(trimmed)) {
    return true;
  }
  return false;
}

/**
 * Checks if a line is an explicit Question start
 */
function isExplicitQuestionStart(line: string): boolean {
  const trimmed = line.trim();
  if (/^(?:pregunta\s*\d*[:\-.]?|p\s*\d+[:\-.]|item\s*\d+[:\-.]|caso\s*\d+[:\-.]|q\s*\d+[:\-.]|n[°ºo]?\s*\d+[:\-.]|\d+[\.\)\:\-\/]\s+)/i.test(trimmed)) {
    return true;
  }
  if (/^[¿\?]|^(?:cu[aá]l|qu[eé]|qui[eé]n|d[oó]nde|cu[aá]ndo|c[oó]mo|por\s*qu[eé]|indique|se[ñn]ale|determine|elija|seleccione)\b/i.test(trimmed)) {
    return true;
  }
  return false;
}

/**
 * Splits lines that contain multiple inline options on the same line.
 */
function splitMultipleInlineOptions(lines: string[]): string[] {
  const result: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const optionSplitRegex = /(?<=\S.*)(?:\s{2,}|\t|\s*[\|\/]\s*|\s+)(?=(?:[a-dA-D1-4][\.\)\:\-\/]\s+|\([a-dA-D1-4]\)\s+|\[[a-dA-D1-4]\]\s+|[✓✔✅☑\*]?\s*[a-dA-D1-4][\.\)\:\-\/]\s+))/g;

    const parts = trimmed.split(optionSplitRegex).map((p) => p.trim()).filter((p) => p.length > 0);

    if (parts.length > 1) {
      result.push(...parts);
    } else {
      result.push(trimmed);
    }
  }

  return result;
}

/**
 * Parses raw text or Word document content into structured Questions.
 */
export function parseQuestionsFromText(text: string): ParseResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const questions: Question[] = [];

  if (!text || text.trim().length === 0) {
    return { questions: [], errors: ['El archivo o texto está vacío.'], warnings: [], rawText: text };
  }

  const cleanText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/^\uFEFF/, '');
  const rawLines = cleanText.split('\n').map((l) => l.trim());

  const blocks: string[][] = [];
  let currentBlock: string[] = [];
  let blockHasOptions = false;

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];

    if (!line) {
      if (currentBlock.length > 0 && blockHasOptions) {
        blocks.push(currentBlock);
        currentBlock = [];
        blockHasOptions = false;
      }
      continue;
    }

    const isExpQuestion = isExplicitQuestionStart(line);
    const isOpt = isOptionLine(line);
    const isOptionARestart = /^(\*|[✓✔✅☑👍★⭐]|\(x\)|\[x\])?\s*(\([aA1]\)|\[[aA1]\]|[aA1][\.\)\:\-\/])\s+/i.test(line);

    if (currentBlock.length > 0 && (isExpQuestion || (isOptionARestart && blockHasOptions))) {
      blocks.push(currentBlock);
      currentBlock = [line];
      blockHasOptions = isOpt;
    } else {
      currentBlock.push(line);
      if (isOpt) blockHasOptions = true;
    }
  }

  if (currentBlock.length > 0) {
    blocks.push(currentBlock);
  }

  blocks.forEach((block, blockIndex) => {
    const expandedBlock = splitMultipleInlineOptions(block);

    const questionLines: string[] = [];
    const rawOptions: { text: string; letter: string; isMarkedCorrect: boolean; originalLine: string }[] = [];
    let rawAnswerStatement: string | null = null;
    let category = 'General';
    let explanation = '';
    let readingOptions = false;

    for (let i = 0; i < expandedBlock.length; i++) {
      const line = expandedBlock[i];

      // Category
      const catMatch = line.match(/^(?:categor[ií]a|tema|[aá]rea)[:\-]\s*(.+)$/i);
      if (catMatch) {
        category = catMatch[1].trim();
        continue;
      }

      // Explanation
      const expMatch = line.match(/^(?:explicaci[oó]n|justificaci[oó]n|dato|retroalimentaci[oó]n|nota)[:\-]\s*(.+)$/i);
      if (expMatch) {
        explanation = expMatch[1].trim();
        continue;
      }

      // Answer statement
      const ansMatch = line.match(/^(?:respuesta\s*correcta|respuesta|soluci[oó]n|solucion|correcta|opci[oó]n\s*correcta|r|rta|rpta|clave|ans|answer)[:\-\.]\s*(.+)$/i);
      if (ansMatch) {
        rawAnswerStatement = ansMatch[1].trim();
        continue;
      }

      // Standalone True/False
      if (/^(\*|[✓✔✅☑👍★⭐]|\(x\)|\[x\])?\s*(?:verdadero|cierto|true)\b/i.test(line)) {
        readingOptions = true;
        const { cleanText: optText, isMarkedCorrect } = extractOptionContent(line);
        rawOptions.push({
          letter: 'A',
          text: optText.length > 0 && !/^v\)?$/i.test(optText) ? optText : 'Verdadero',
          isMarkedCorrect,
          originalLine: line
        });
        continue;
      }
      if (/^(\*|[✓✔✅☑👍★⭐]|\(x\)|\[x\])?\s*(?:falso|false)\b/i.test(line)) {
        readingOptions = true;
        const { cleanText: optText, isMarkedCorrect } = extractOptionContent(line);
        rawOptions.push({
          letter: 'B',
          text: optText.length > 0 && !/^f\)?$/i.test(optText) ? optText : 'Falso',
          isMarkedCorrect,
          originalLine: line
        });
        continue;
      }

      // Standalone Sí/No
      if (/^(\*|[✓✔✅☑👍★⭐]|\(x\)|\[x\])?\s*(?:s[ií]|yes)\b/i.test(line)) {
        readingOptions = true;
        const { cleanText: optText, isMarkedCorrect } = extractOptionContent(line);
        rawOptions.push({
          letter: 'A',
          text: optText.length > 0 && !/^s[ií]\)?$/i.test(optText) ? optText : 'Sí',
          isMarkedCorrect,
          originalLine: line
        });
        continue;
      }
      if (/^(\*|[✓✔✅☑👍★⭐]|\(x\)|\[x\])?\s*(?:no)\b/i.test(line)) {
        readingOptions = true;
        const { cleanText: optText, isMarkedCorrect } = extractOptionContent(line);
        rawOptions.push({
          letter: 'B',
          text: optText.length > 0 && !/^no\)?$/i.test(optText) ? optText : 'No',
          isMarkedCorrect,
          originalLine: line
        });
        continue;
      }

      // Standard Option line
      const optMatch = line.match(/^(\*|[✓✔✅☑👍★⭐]|\(x\)|\[x\]|->|-->|←|→|<--)?\s*(?:\(([a-dA-DvVfF1-4])\)|\[([a-dA-DvVfF1-4])\]|([a-dA-DvVfF1-4])[\.\)\:\-\/])\s*(.+)$/i);
      if (optMatch) {
        readingOptions = true;
        const hasPrefixMark = Boolean(optMatch[1]);
        const letter = (optMatch[2] || optMatch[3] || optMatch[4]).toUpperCase();
        const rawContent = optMatch[5].trim();

        const { cleanText: optText, isMarkedCorrect: hasInlineMark } = extractOptionContent(rawContent);

        rawOptions.push({
          letter,
          text: optText,
          isMarkedCorrect: hasPrefixMark || hasInlineMark,
          originalLine: line
        });
        continue;
      }

      // Bullet options
      const bulletMatch = line.match(/^[•\-*○▪▫–—]\s+(.+)$/);
      if (bulletMatch && (readingOptions || rawOptions.length > 0 || i >= 1)) {
        readingOptions = true;
        const rawContent = bulletMatch[1].trim();
        const { cleanText: optText, isMarkedCorrect } = extractOptionContent(rawContent);
        const autoLetter = ['A', 'B', 'C', 'D'][rawOptions.length] || `${rawOptions.length + 1}`;
        rawOptions.push({
          letter: autoLetter,
          text: optText,
          isMarkedCorrect,
          originalLine: line
        });
        continue;
      }

      // Question line
      if (!readingOptions && rawOptions.length === 0) {
        const cleanLine = line.replace(/^(?:pregunta\s*\d*[:\-.]?|p\s*\d+[:\-.]|item\s*\d+[:\-.]|caso\s*\d+[:\-.]|q\s*\d+[:\-.]|\d+[\.\)\:\-\/]\s*)/i, '').trim();
        if (cleanLine.length > 0) {
          questionLines.push(cleanLine);
        }
      } else {
        if (!explanation && line.length > 3) {
          explanation = line;
        }
      }
    }

    const questionText = questionLines.join(' ').trim();
    if (!questionText && rawOptions.length === 0) {
      return;
    }

    let finalOptions: string[] = [];
    let correctIndex = 0;
    const parsedAnswer = rawAnswerStatement ? normalizeAnswerValue(rawAnswerStatement) : null;

    if (rawOptions.length === 0) {
      if (parsedAnswer?.type === 'tf' || /verdadero|falso|v\/f/i.test(questionText) || /¿?es\s+(?:verdadero|falso)/i.test(questionText)) {
        finalOptions = ['Verdadero', 'Falso'];
        correctIndex = parsedAnswer?.type === 'tf' ? parsedAnswer.value : 0;
      } else if (parsedAnswer?.type === 'yn' || /s[ií]\s*[\/o]\s*no/i.test(questionText)) {
        finalOptions = ['Sí', 'No'];
        correctIndex = parsedAnswer?.type === 'yn' ? parsedAnswer.value : 0;
      } else {
        warnings.push(`Pregunta #${blockIndex + 1} "${questionText.slice(0, 35)}...": No se detectaron opciones.`);
        return;
      }
    } else if (rawOptions.length === 2) {
      finalOptions = [rawOptions[0].text, rawOptions[1].text];
      if (rawOptions[0].isMarkedCorrect) {
        correctIndex = 0;
      } else if (rawOptions[1].isMarkedCorrect) {
        correctIndex = 1;
      } else if (parsedAnswer) {
        if (parsedAnswer.type === 'letter') {
          correctIndex = parsedAnswer.value < 2 ? parsedAnswer.value : 0;
        } else if (parsedAnswer.type === 'tf') {
          const isOpt0True = /verdadero|cierto|true/i.test(finalOptions[0]);
          correctIndex = parsedAnswer.value === 0 ? (isOpt0True ? 0 : 1) : (isOpt0True ? 1 : 0);
        } else if (parsedAnswer.type === 'yn') {
          const isOpt0Yes = /^s[ií]$/i.test(finalOptions[0]);
          correctIndex = parsedAnswer.value === 0 ? (isOpt0Yes ? 0 : 1) : (isOpt0Yes ? 1 : 0);
        } else if (parsedAnswer.type === 'text') {
          const target = parsedAnswer.raw.toLowerCase();
          const matchIdx = finalOptions.findIndex((o) => o.toLowerCase().includes(target) || target.includes(o.toLowerCase()));
          if (matchIdx !== -1) correctIndex = matchIdx;
        }
      }
    } else {
      finalOptions = rawOptions.map((o) => o.text);

      const markedIdx = rawOptions.findIndex((o) => o.isMarkedCorrect);
      if (markedIdx !== -1) {
        correctIndex = markedIdx;
      } else if (parsedAnswer) {
        if (parsedAnswer.type === 'letter') {
          correctIndex = parsedAnswer.value < finalOptions.length ? parsedAnswer.value : 0;
        } else if (parsedAnswer.type === 'text') {
          const target = parsedAnswer.raw.toLowerCase();
          const matchIdx = finalOptions.findIndex(
            (o) => o.toLowerCase().includes(target) || target.includes(o.toLowerCase())
          );
          if (matchIdx !== -1) {
            correctIndex = matchIdx;
          }
        }
      } else {
        correctIndex = 0;
      }
    }

    const safeCorrectIndex = Math.max(0, Math.min(correctIndex, finalOptions.length - 1));
    const correctLabel = ['A', 'B', 'C', 'D'][safeCorrectIndex] || `${safeCorrectIndex + 1}`;
    const correctOptionText = finalOptions[safeCorrectIndex];
    const generatedExplanation =
      explanation ||
      (finalOptions.length === 2
        ? `La respuesta correcta es: ${correctOptionText}.`
        : `La respuesta correcta es la opción ${correctLabel}: ${correctOptionText}.`);

    questions.push({
      id: `word-${Date.now()}-${blockIndex}-${Math.random().toString(36).substr(2, 6)}`,
      question: questionText || `Pregunta ${blockIndex + 1}`,
      options: finalOptions,
      correctIndex: safeCorrectIndex,
      category: category || 'General',
      explanation: generatedExplanation,
      difficulty: 'Medio'
    });
  });

  if (questions.length === 0 && blocks.length > 0) {
    errors.push(
      'No se pudieron extraer preguntas válidas. Revisa que el documento contenga preguntas con opciones A, B, C, D o Verdadero / Falso / Sí / No.'
    );
  }

  return {
    questions,
    errors,
    warnings,
    rawText: cleanText
  };
}

/**
 * Extracts questions from DOCX HTML table rows
 */
function extractFromDocxHtml(html: string): Question[] {
  const result: Question[] = [];
  if (!html) return result;

  try {
    const tableRowMatches = html.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi);
    if (tableRowMatches && tableRowMatches.length > 1) {
      tableRowMatches.forEach((rowHtml, idx) => {
        const cellMatches = rowHtml.match(/<td[^>]*>([\s\S]*?)<\/td>/gi);
        if (!cellMatches || cellMatches.length < 2) return;

        const cells = cellMatches.map((c) =>
          c.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').trim()
        );

        if (/^pregunta$/i.test(cells[0]) || /^n[°ºo]?$/i.test(cells[0])) return;

        let qText = '';
        let optList: string[] = [];
        let ansText = '';

        if (cells.length >= 5) {
          qText = cells[0];
          optList = [cells[1], cells[2], cells[3], cells[4]];
          ansText = cells[5] || '';
        } else if (cells.length === 3) {
          qText = cells[0];
          optList = cells[1].split(/\n|(?=[A-D]\))/).map((s) => s.trim()).filter((s) => s.length > 0);
          ansText = cells[2];
        } else if (cells.length === 2) {
          qText = cells[0];
          ansText = cells[1];
        }

        if (qText && optList.length >= 2) {
          const parsedAns = normalizeAnswerValue(ansText);
          let correctIndex = 0;
          if (parsedAns.type === 'letter' && parsedAns.value < optList.length) {
            correctIndex = parsedAns.value;
          }

          result.push({
            id: `table-q-${Date.now()}-${idx}`,
            question: qText,
            options: optList.slice(0, 4),
            correctIndex,
            category: 'General',
            explanation: `Respuesta correcta: ${optList[correctIndex] || ansText}`,
            difficulty: 'Medio'
          });
        }
      });
    }
  } catch {
    // failsafe
  }

  return result;
}

/**
 * Reads a .docx file ArrayBuffer and parses its contents with mammoth.
 */
export async function parseDocxFile(file: File): Promise<ParseResult> {
  try {
    const arrayBuffer = await file.arrayBuffer();

    const textResult = await mammoth.extractRawText({ arrayBuffer });
    const rawText = textResult.value;
    const messages = textResult.messages || [];

    let htmlContent = '';
    try {
      const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
      htmlContent = htmlResult.value || '';
    } catch {
      // failsafe
    }

    const parsed = parseQuestionsFromText(rawText);

    if (parsed.questions.length === 0 && htmlContent) {
      const tableQuestions = extractFromDocxHtml(htmlContent);
      if (tableQuestions.length > 0) {
        parsed.questions = tableQuestions;
      }
    }

    if (htmlContent && parsed.questions.length > 0) {
      enhanceWithHtmlFormatting(parsed.questions, htmlContent);
    }

    if (messages.length > 0) {
      messages.forEach((m) => {
        if (m.type === 'error') parsed.errors.push(m.message);
        else parsed.warnings.push(m.message);
      });
    }

    return parsed;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      questions: [],
      errors: [`Error al leer el archivo Word (.docx): ${msg}`],
      warnings: [],
      rawText: ''
    };
  }
}

/**
 * Helper to inspect HTML for <strong> or <b> tags marking the correct option
 */
function enhanceWithHtmlFormatting(questions: Question[], html: string) {
  for (const q of questions) {
    for (let i = 0; i < q.options.length; i++) {
      const opt = q.options[i];
      if (opt.length < 2) continue;

      const boldRegex = new RegExp(`<(?:strong|b)>[^<]*${escapeRegExp(opt.slice(0, 15))}[^<]*<\\/(?:strong|b)>`, 'i');
      if (boldRegex.test(html)) {
        q.correctIndex = i;
        break;
      }
    }
  }
}

function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
