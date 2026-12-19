import { Question } from '../types';

export const INITIAL_QUESTIONS: Question[] = [
  {
    id: 'q1',
    question: 'Un usuario cuenta con medición individual. Durante un período determinado, el equipo de medida presenta una falla técnica que impide registrar adecuadamente el consumo. La empresa decide utilizar el promedio histórico del propio usuario mientras se soluciona la situación.\n\nFrente a esta actuación, ¿cuál afirmación resulta jurídicamente más adecuada?',
    options: [
      'Es improcedente, porque existiendo medición individual siempre debe utilizarse la diferencia de lecturas.',
      'Es procedente, porque, aunque existe medición individual, temporalmente no puede utilizarse y la regulación permite acudir excepcionalmente al promedio propio.',
      'Es improcedente, porque ante cualquier falla del medidor únicamente puede utilizarse un aforo individual.',
      'Es procedente únicamente si el usuario acepta expresamente el promedio mediante autorización escrita.'
    ],
    correctIndex: 1,
    category: 'Medición y Facturación',
    difficulty: 'Medio',
    explanation: 'Es procedente. Aunque existe medición individual, cuando el equipo presenta falla técnica y temporalmente no registra el consumo, la regulación permite acudir excepcionalmente y de manera transitoria al promedio histórico del propio usuario mientras se restablece la medición.'
  },
  {
    id: 'q2',
    question: 'Una empresa descubre que durante varios meses suministró energía que no fue facturada oportunamente debido a una omisión atribuible a la propia empresa. Posteriormente pretende recuperar todo el consumo no facturado.\n\n¿Cuál es el principal límite jurídico que debe considerar?',
    options: [
      'No puede recuperar ningún valor porque el error fue de la empresa.',
      'Puede recuperar cualquier período si demuestra que el servicio fue efectivamente prestado.',
      'La recuperación está limitada a los cinco meses anteriores, al tratarse de una circunstancia atribuible al prestador.',
      'Puede recuperar todo el período siempre que exista una desviación significativa.'
    ],
    correctIndex: 2,
    category: 'Ley 142 de 1994',
    difficulty: 'Medio',
    explanation: 'Conforme al artículo 150 de la Ley 142 de 1994, pasado el término de cinco (5) meses desde que debió expedirse la factura, la empresa no puede cobrar consumos omitidos por causas imputables a ella, aun cuando el servicio hubiese sido efectivamente prestado.'
  },
  {
    id: 'q3',
    question: 'Durante una revisión técnica se detecta una irregularidad en el sistema de medición. El analista afirma:\n“Como existe una irregularidad, queda demostrado que el usuario actuó dolosamente y, por tanto, no aplica el límite de cinco meses.”\n\n¿Cuál es la valoración correcta?',
    options: [
      'Correcta, porque toda irregularidad implica dolo.',
      'Correcta únicamente cuando existe consumo no facturado.',
      'Incorrecta, porque la irregularidad y el dolo no son conceptos equivalentes; el dolo debe acreditarse.',
      'Incorrecta únicamente porque el límite aplicable es de seis meses.'
    ],
    correctIndex: 2,
    category: 'Inspecciones e Irregularidades',
    difficulty: 'Medio',
    explanation: 'Incorrecta. La irregularidad técnica y el dolo son conceptos distintos. El principio constitucional de buena fe ampara al usuario, por lo cual la intencionalidad dolosa debe ser plenamente acreditada y no presumida por la simple presencia de una anomalía técnica.'
  },
  {
    id: 'q4',
    question: 'Un usuario no residencial carece de medición individual por una razón técnica debidamente justificada. El analista propone utilizar el promedio de consumo de los últimos seis meses de usuarios residenciales del mismo estrato.\n\n¿Por qué debe rechazarse esta metodología?',
    options: [
      'Porque el artículo 32 exige diferencia de lecturas en todos los casos.',
      'Porque los promedios por estrato están previstos para usuarios residenciales; para usuarios no residenciales procede el aforo individual.',
      'Porque los usuarios no residenciales no pueden ser facturados sin medidor.',
      'Porque únicamente puede utilizarse el consumo del período inmediatamente anterior.'
    ],
    correctIndex: 1,
    category: 'Usuarios No Residenciales',
    difficulty: 'Medio',
    explanation: 'Los promedios por estrato socioeconómico están legalmente concebidos para usuarios residenciales. Tratándose de usuarios no residenciales (comerciales, industriales u oficiales), procede la realización de un aforo individual de carga conforme a la normativa.'
  },
  {
    id: 'q5',
    question: 'La empresa investiga una desviación significativa por disminución del consumo, actuando por iniciativa propia.\n\nDurante la investigación, ¿qué tratamiento señala específicamente el documento?',
    options: [
      'Debe utilizarse necesariamente el promedio histórico.',
      'Debe utilizarse el promedio de usuarios similares.',
      'Debe facturarse el mismo consumo que constituye el objeto de la investigación.',
      'Debe suspenderse la facturación.'
    ],
    correctIndex: 2,
    category: 'Desviaciones Significativas',
    difficulty: 'Medio',
    explanation: 'Cuando la investigación por disminución del consumo se inicia de oficio (por iniciativa propia de la empresa prestadora), la regulación establece que debe facturarse provisionalmente el mismo consumo registrado que dio lugar a la investigación.'
  },
  {
    id: 'q6',
    question: 'FALSO / VERDADERO\n\nLa existencia de una medición individual elimina la posibilidad de utilizar mecanismos de promedio, puesto que el artículo 31 únicamente permite determinar el consumo mediante diferencia de lecturas.',
    options: [
      'Verdadero.',
      'Falso.'
    ],
    correctIndex: 1,
    category: 'Medición y Facturación',
    difficulty: 'Fácil',
    explanation: 'Falso. Aunque la regla primordial es la medición individual por diferencia de lecturas, la regulación prevé situaciones excepcionales (como fallas temporales o fuerza mayor) en las que se permite apelar transitoriamente a mecanismos de promedio.'
  },
  {
    id: 'q7',
    question: 'FALSO / VERDADERO\n\nSi la falta de medición es imputable a la empresa, la regulación permite continuar cobrando el servicio mediante promedio, pues el usuario recibió efectivamente la energía.',
    options: [
      'Verdadero.',
      'Falso.'
    ],
    correctIndex: 1,
    category: 'Ley 142 de 1994',
    difficulty: 'Fácil',
    explanation: 'Falso. El artículo 146 de la Ley 142 de 1994 sanciona la omisión imputable a la empresa disponiendo la pérdida del derecho a percibir el precio del servicio prestado durante la prolongación de dicha falta.'
  }
];

export const CATEGORIES = [
  'Todas',
  'Medición y Facturación',
  'Ley 142 de 1994',
  'Inspecciones e Irregularidades',
  'Usuarios No Residenciales',
  'Desviaciones Significativas'
];
