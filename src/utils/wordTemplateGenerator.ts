import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

/**
 * Generates and downloads a pre-formatted Microsoft Word (.docx) template
 * with sample trivia questions and instructions for Multiple Choice,
 * True/False (Verdadero/Falso), and Yes/No (Sí/No) questions.
 */
export async function downloadWordTemplate(): Promise<void> {
  const doc = new Document({
    title: 'Plantilla de Preguntas de Trivia',
    description: 'Plantilla prediseñada con opciones múltiples, Verdadero/Falso y Sí/No para la Baraja Trivia',
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: 'PLANTILLA DE PREGUNTAS - JUEGO DE CARTAS TRIVIA',
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 }
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Instrucciones y Tipos de Preguntas Soportados: ',
                bold: true,
                color: '1E3A8A'
              }),
              new TextRun({
                text: 'El sistema reconoce automáticamente la respuesta correcta marcada AL LADO de la opción o en una línea aparte:\n' +
                  '• Opción marcada al lado: B) Júpiter (Correcta)  o  * B) Júpiter  o  B) Júpiter [x]  o  B) Júpiter ✓\n' +
                  '• Opción Múltiple estándar (A, B, C, D) con o sin línea de Respuesta.\n' +
                  '• Verdadero o Falso: A) Verdadero (Correcta) / B) Falso.\n' +
                  '• Sí o No: A) Sí / B) No (Correcta).\n' +
                  'Puedes agregar tantas preguntas como desees siguiendo los ejemplos a continuación.'
              })
            ],
            spacing: { after: 300 }
          }),

          // --- TIPO 1: OPCIÓN MÚLTIPLE CON RESPUESTA AL LADO ---
          new Paragraph({
            children: [
              new TextRun({ text: 'EJEMPLO 1: OPCIÓN MÚLTIPLE (RESPUESTA AL LADO DE LA OPCIÓN)', bold: true, color: '1E40AF', size: 26 })
            ],
            spacing: { before: 200, after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Pregunta 1: ', bold: true, size: 24, color: 'D97706' }),
              new TextRun({ text: '¿Cuál es el planeta más grande de nuestro sistema solar?', bold: true, size: 24 })
            ],
            spacing: { before: 100, after: 100 }
          }),
          new Paragraph({ text: 'A) Saturno' }),
          new Paragraph({
            children: [
              new TextRun({ text: 'B) Júpiter ' }),
              new TextRun({ text: '(Correcta)', bold: true, color: '059669' })
            ]
          }),
          new Paragraph({ text: 'C) Neptuno' }),
          new Paragraph({ text: 'D) La Tierra' }),
          new Paragraph({ text: 'Categoría: Ciencia' }),
          new Paragraph({
            text: 'Explicación: Júpiter tiene una masa más del doble que la de todos los demás planetas juntos.',
            spacing: { after: 250 }
          }),

          // --- TIPO 2: VERDADERO O FALSO CON RESPUESTA AL LADO ---
          new Paragraph({
            children: [
              new TextRun({ text: 'EJEMPLO 2: VERDADERO O FALSO (RESPUESTA AL LADO)', bold: true, color: '1E40AF', size: 26 })
            ],
            spacing: { before: 200, after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Pregunta 2: ', bold: true, size: 24, color: 'D97706' }),
              new TextRun({ text: 'El Sol es una estrella de tipo enana amarilla ubicada en el centro del sistema solar.', bold: true, size: 24 })
            ],
            spacing: { before: 100, after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'A) Verdadero ' }),
              new TextRun({ text: '(Correcta)', bold: true, color: '059669' })
            ]
          }),
          new Paragraph({ text: 'B) Falso' }),
          new Paragraph({ text: 'Categoría: Astronomía' }),
          new Paragraph({
            text: 'Explicación: El Sol es una estrella de secuencia principal de tipo espectral G2V.',
            spacing: { after: 250 }
          }),

          // --- TIPO 3: SÍ O NO CON RESPUESTA AL LADO ---
          new Paragraph({
            children: [
              new TextRun({ text: 'EJEMPLO 3: SÍ O NO (RESPUESTA AL LADO)', bold: true, color: '1E40AF', size: 26 })
            ],
            spacing: { before: 200, after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Pregunta 3: ', bold: true, size: 24, color: 'D97706' }),
              new TextRun({ text: '¿Los murciélagos son animales ciegos?', bold: true, size: 24 })
            ],
            spacing: { before: 100, after: 100 }
          }),
          new Paragraph({ text: 'A) Sí' }),
          new Paragraph({
            children: [
              new TextRun({ text: 'B) No ' }),
              new TextRun({ text: '[x]', bold: true, color: '059669' })
            ]
          }),
          new Paragraph({ text: 'Categoría: Biología' }),
          new Paragraph({
            text: 'Explicación: Los murciélagos pueden ver perfectamente; además usan la ecolocalización.',
            spacing: { after: 250 }
          }),

          // --- TIPO 4: OPCIÓN MÚLTIPLE CON LÍNEA DE RESPUESTA ---
          new Paragraph({
            children: [
              new TextRun({ text: 'EJEMPLO 4: FORMATO CON LÍNEA DE RESPUESTA SEPARADA', bold: true, color: '1E40AF', size: 26 })
            ],
            spacing: { before: 200, after: 100 }
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Pregunta 4: ', bold: true, size: 24, color: 'D97706' }),
              new TextRun({ text: '¿Quién pintó la famosa obra "La noche estrellada"?', bold: true, size: 24 })
            ],
            spacing: { before: 100, after: 100 }
          }),
          new Paragraph({ text: 'A) Pablo Picasso' }),
          new Paragraph({ text: 'B) Claude Monet' }),
          new Paragraph({ text: 'C) Vincent van Gogh' }),
          new Paragraph({ text: 'D) Salvador Dalí' }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Respuesta correcta: ', bold: true, color: '059669' }),
              new TextRun({ text: 'C', bold: true, color: '059669' })
            ]
          }),
          new Paragraph({ text: 'Categoría: Arte' }),
          new Paragraph({
            text: 'Explicación: Van Gogh pintó esta obra maestra en junio de 1889.',
            spacing: { after: 250 }
          })
        ]
      }
    ]
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Plantilla_Preguntas_Trivia.docx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
