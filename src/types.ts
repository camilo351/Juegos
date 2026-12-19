export type CardColorTheme = 'ruby' | 'emerald' | 'sapphire' | 'amber' | 'amethyst' | 'cyan';

export interface Question {
  id: string;
  question: string;
  options: string[]; // [A, B, C, D] or [Verdadero, Falso] or [Sí, No]
  correctIndex: number; // 0=A, 1=B, 2=C, 3=D
  category: string;
  explanation: string;
  difficulty?: 'Fácil' | 'Medio' | 'Difícil';
}

export interface PlayingCard {
  id: string;
  question: Question;
  colorTheme: CardColorTheme;
  isFlipped: boolean;
  selectedOptionIndex: number | null;
  isAnswered: boolean;
  isCorrect: boolean | null;
  cardIndex: number; // 0, 1, 2, 3
}

export interface Participant {
  id: string;
  name: string;
  role: string; // Cargo en la empresa/organización
  score: number;
  roundsPlayed: number;
  cardsAnswered: number;
  correctAnswers: number;
  streak: number;
  bestStreak: number;
  avatarColor: string;
  createdAt: number;
  lastPlayedAt?: number;
}

export interface GameStats {
  score: number;
  roundsPlayed: number;
  cardsAnswered: number;
  correctAnswers: number;
  streak: number;
  bestStreak: number;
  history: {
    questionId: string;
    isCorrect: boolean;
    timestamp: number;
    participantId?: string;
  }[];
}

export type GameMode = 'single' | 'all4'; // 'single' = pick 1 secret card per hand, 'all4' = answer all 4 cards in hand
