import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Layers,
  Shuffle,
  Eye,
  Trophy,
  Users,
  FileText,
  CheckCircle2,
  Lock,
  Swords,
  UserPlus
} from 'lucide-react';
import { Question, PlayingCard, GameStats, GameMode, CardColorTheme, Participant } from './types';
import { INITIAL_QUESTIONS, CATEGORIES } from './data/questions';
import { COLOR_THEMES_ORDER } from './utils/theme';
import { sounds } from './utils/audio';
import { TriviaCard } from './components/TriviaCard';
import { ScoreBoard } from './components/ScoreBoard';
import { CustomQuestionModal } from './components/CustomQuestionModal';
import { ParticipantsModal } from './components/ParticipantsModal';
import { ThreePlayersBar } from './components/ThreePlayersBar';
import { SelectMatchPlayersModal } from './components/SelectMatchPlayersModal';
import { NextRoundSelectModal } from './components/NextRoundSelectModal';
import { WordImportModal } from './components/WordImportModal';
import { TimerSettingsModal } from './components/TimerSettingsModal';

const DEFAULT_3_PLAYERS: Participant[] = [
  {
    id: 'player-1',
    name: 'Jugador 1',
    role: 'Líder de Proyecto',
    score: 0,
    roundsPlayed: 0,
    cardsAnswered: 0,
    correctAnswers: 0,
    streak: 0,
    bestStreak: 0,
    avatarColor: 'bg-indigo-600',
    createdAt: Date.now()
  },
  {
    id: 'player-2',
    name: 'Jugador 2',
    role: 'Especialista',
    score: 0,
    roundsPlayed: 0,
    cardsAnswered: 0,
    correctAnswers: 0,
    streak: 0,
    bestStreak: 0,
    avatarColor: 'bg-amber-600',
    createdAt: Date.now() + 1
  },
  {
    id: 'player-3',
    name: 'Jugador 3',
    role: 'Coordinador/a',
    score: 0,
    roundsPlayed: 0,
    cardsAnswered: 0,
    correctAnswers: 0,
    streak: 0,
    bestStreak: 0,
    avatarColor: 'bg-emerald-600',
    createdAt: Date.now() + 2
  }
];

export default function App() {
  // Question deck state (Default: Banco Oficial de Medición y Regulación)
  const [questions, setQuestions] = useState<Question[]>(() => {
    const saved = localStorage.getItem('trivia_bank_medicion_regulacion_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch {
        // fallback
      }
    }
    return INITIAL_QUESTIONS;
  });

  // Participants bank / roster state (ensures at least 3 players exist)
  const [participants, setParticipants] = useState<Participant[]>(() => {
    const saved = localStorage.getItem('trivia_participants_list');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 3) {
          return parsed;
        }
      } catch {
        // fallback
      }
    }
    return DEFAULT_3_PLAYERS;
  });

  // The 3 specific players chosen to face off in the active match / rounds
  const [selectedMatchPlayerIds, setSelectedMatchPlayerIds] = useState<[string, string, string]>(() => {
    const saved = localStorage.getItem('trivia_selected_match_player_ids');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 3 && typeof parsed[0] === 'string') {
          return parsed as [string, string, string];
        }
      } catch {
        // fallback
      }
    }
    return ['player-1', 'player-2', 'player-3'];
  });

  // Resolved 3 active match players
  const matchPlayers = useMemo<Participant[]>(() => {
    const p1 =
      participants.find((p) => p.id === selectedMatchPlayerIds[0]) ||
      participants[0] ||
      DEFAULT_3_PLAYERS[0];
    const p2 =
      participants.find((p) => p.id === selectedMatchPlayerIds[1]) ||
      participants.find((p) => p.id !== p1.id) ||
      participants[1] ||
      DEFAULT_3_PLAYERS[1];
    const p3 =
      participants.find((p) => p.id === selectedMatchPlayerIds[2]) ||
      participants.find((p) => p.id !== p1.id && p.id !== p2.id) ||
      participants[2] ||
      DEFAULT_3_PLAYERS[2];

    return [p1, p2, p3];
  }, [participants, selectedMatchPlayerIds]);

  // Session Turn State (3 players per session)
  const [currentTurnIndex, setCurrentTurnIndex] = useState<number>(0);
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [eliminatedPlayerIds, setEliminatedPlayerIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('trivia_eliminated_player_ids');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // fallback
      }
    }
    return [];
  });
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [transitionTimeLeft, setTransitionTimeLeft] = useState<number>(2);
  const [lastAnswerResult, setLastAnswerResult] = useState<{
    playerName: string;
    isCorrect: boolean;
    points: number;
    completedHand: boolean;
  } | null>(null);

  const transitionTimerRef = useRef<NodeJS.Timeout | null>(null);
  const transitionIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const [isParticipantsModalOpen, setIsParticipantsModalOpen] = useState<boolean>(false);
  const [isSelectMatchModalOpen, setIsSelectMatchModalOpen] = useState<boolean>(false);
  const [isNextRoundModalOpen, setIsNextRoundModalOpen] = useState<boolean>(false);
  const [isWordModalOpen, setIsWordModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [gameMode, setGameMode] = useState<GameMode>('single');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState<boolean>(false);
  const [isDealing, setIsDealing] = useState<boolean>(false);

  // Timer Configuration & State (Default: 1 minute = 60s, configurable)
  const [timerDuration, setTimerDuration] = useState<number>(() => {
    const saved = localStorage.getItem('trivia_timer_duration_v1');
    return saved ? Math.max(5, parseInt(saved, 10) || 60) : 60;
  });
  const [isTimerEnabled, setIsTimerEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('trivia_timer_enabled_v1');
    return saved !== null ? saved === 'true' : true;
  });
  const [timeLeft, setTimeLeft] = useState<number>(timerDuration);
  const [isTimerPaused, setIsTimerPaused] = useState<boolean>(false);
  const [isTimerModalOpen, setIsTimerModalOpen] = useState<boolean>(false);

  // Current hand of 3 cards
  const [hand, setHand] = useState<PlayingCard[]>([]);

  // Overall statistics
  const [stats, setStats] = useState<GameStats>(() => {
    const saved = localStorage.getItem('trivia_card_stats');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return {
      score: 0,
      roundsPlayed: 0,
      cardsAnswered: 0,
      correctAnswers: 0,
      streak: 0,
      bestStreak: 0,
      history: []
    };
  });

  // Current active player based on currentTurnIndex in matchPlayers
  const activeParticipant = useMemo(() => {
    return matchPlayers[currentTurnIndex] || matchPlayers[0];
  }, [matchPlayers, currentTurnIndex]);

  // Persist state to localStorage
  useEffect(() => {
    localStorage.setItem('trivia_bank_medicion_regulacion_v1', JSON.stringify(questions));
  }, [questions]);

  useEffect(() => {
    localStorage.setItem('trivia_card_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('trivia_participants_list', JSON.stringify(participants));
  }, [participants]);

  useEffect(() => {
    localStorage.setItem('trivia_selected_match_player_ids', JSON.stringify(selectedMatchPlayerIds));
  }, [selectedMatchPlayerIds]);

  useEffect(() => {
    localStorage.setItem('trivia_eliminated_player_ids', JSON.stringify(eliminatedPlayerIds));
  }, [eliminatedPlayerIds]);

  useEffect(() => {
    localStorage.setItem('trivia_timer_duration_v1', timerDuration.toString());
  }, [timerDuration]);

  useEffect(() => {
    localStorage.setItem('trivia_timer_enabled_v1', isTimerEnabled ? 'true' : 'false');
  }, [isTimerEnabled]);

  // Sync sound engine
  useEffect(() => {
    sounds.enabled = soundEnabled;
  }, [soundEnabled]);

  // Active open card waiting for answer
  const activeOpenCard = useMemo(() => {
    return hand.find((c) => c.isFlipped && !c.isAnswered) || null;
  }, [hand]);

  // Timeout handler when countdown reaches 0 seconds
  const handleTimeOut = useCallback(
    (cardId: string) => {
      if (isTransitioning) return;

      const targetCard = hand.find((c) => c.id === cardId);
      if (!targetCard || targetCard.isAnswered) return;

      sounds.playTimeOut();

      const currentPlayer = matchPlayers[currentTurnIndex] || matchPlayers[0];
      sounds.speakTimeOut(currentPlayer.name);

      // Mark current card as answered incorrectly due to timeout (no option selected)
      const updatedHand = hand.map((card) => {
        if (card.id === cardId) {
          return {
            ...card,
            selectedOptionIndex: null,
            isAnswered: true,
            isCorrect: false
          };
        }
        return card;
      });
      setHand(updatedHand);

      // Update active player's stats in participants roster (0 points)
      setParticipants((prev) =>
        prev.map((p) => {
          if (p.id === currentPlayer.id) {
            return {
              ...p,
              cardsAnswered: p.cardsAnswered + 1,
              roundsPlayed: p.roundsPlayed + 1,
              streak: 0,
              lastPlayedAt: Date.now()
            };
          }
          return p;
        })
      );

      // Update global statistics
      setStats((prevStats) => {
        return {
          ...prevStats,
          cardsAnswered: prevStats.cardsAnswered + 1,
          roundsPlayed: prevStats.roundsPlayed + 1,
          streak: 0,
          history: [
            ...prevStats.history,
            {
              questionId: targetCard.question.id,
              isCorrect: false,
              timestamp: Date.now(),
              participantId: currentPlayer.id
            }
          ]
        };
      });

      // Player elimination on timeout
      sounds.playElimination();
      sounds.speakElimination(currentPlayer.name);
      const newEliminatedIds = Array.from(new Set([...eliminatedPlayerIds, currentPlayer.id]));
      setEliminatedPlayerIds(newEliminatedIds);

      // Check surviving players and remaining cards
      const aliveMatchPlayers = matchPlayers.filter((p) => !newEliminatedIds.includes(p.id));
      const unansweredCount = updatedHand.filter((c) => !c.isAnswered).length;
      const isAttemptOver = unansweredCount === 0 || aliveMatchPlayers.length === 0;

      if (isAttemptOver) {
        setLastAnswerResult({
          playerName: currentPlayer.name,
          isCorrect: false,
          points: 0,
          completedHand: true
        });
        setIsTransitioning(true);
        setTransitionTimeLeft(2);

        let secondsLeft = 2;
        transitionIntervalRef.current = setInterval(() => {
          secondsLeft -= 1;
          setTransitionTimeLeft(Math.max(0, secondsLeft));
        }, 1000);

        transitionTimerRef.current = setTimeout(() => {
          setIsTransitioning(false);
          setLastAnswerResult(null);
          setIsNextRoundModalOpen(true);
        }, 2200);
      } else {
        let nextAliveTurn = (currentTurnIndex + 1) % 3;
        let checkLoops = 0;
        while (newEliminatedIds.includes(matchPlayers[nextAliveTurn]?.id) && checkLoops < 4) {
          nextAliveTurn = (nextAliveTurn + 1) % 3;
          checkLoops++;
        }

        const nextPlayer = matchPlayers[nextAliveTurn] || matchPlayers[0];
        setCurrentTurnIndex(nextAliveTurn);

        setTimeout(() => {
          sounds.speakPlayerTurn(nextPlayer.name);
        }, 700);

        setToastMessage(
          `⏱️ ¡Tiempo agotado para ${currentPlayer.name}! ${currentPlayer.name} queda eliminado. ¡Turno de ${nextPlayer.name}!`
        );
        setTimeout(() => setToastMessage(null), 3500);
      }
    },
    [hand, isTransitioning, matchPlayers, currentTurnIndex, eliminatedPlayerIds]
  );

  // Active timer countdown interval
  useEffect(() => {
    if (!activeOpenCard || !isTimerEnabled || isTimerPaused || isTransitioning) {
      return;
    }

    // Pause timer while any modal is open
    if (
      isTimerModalOpen ||
      isNextRoundModalOpen ||
      isSelectMatchModalOpen ||
      isParticipantsModalOpen ||
      isCustomModalOpen ||
      isWordModalOpen
    ) {
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleTimeOut(activeOpenCard.id);
          return 0;
        }
        const nextTime = prev - 1;
        if (nextTime <= 10 && nextTime > 0) {
          sounds.playTick(nextTime <= 5);
        }
        return nextTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [
    activeOpenCard,
    isTimerEnabled,
    isTimerPaused,
    isTransitioning,
    isTimerModalOpen,
    isNextRoundModalOpen,
    isSelectMatchModalOpen,
    isParticipantsModalOpen,
    isCustomModalOpen,
    isWordModalOpen,
    handleTimeOut
  ]);

  // Filter questions by selected category
  const availableQuestions = useMemo(() => {
    if (selectedCategory === 'Todas') return questions;
    return questions.filter((q) => q.category.toLowerCase() === selectedCategory.toLowerCase());
  }, [questions, selectedCategory]);

  // Deal 4 fresh random cards
  const dealNewHand = useCallback((announcePlayerName?: string) => {
    setIsDealing(true);
    sounds.playFlip();

    const pool = availableQuestions.length >= 4 ? availableQuestions : questions;
    // Shuffle pool and pick 4 distinct questions
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 4);

    const newHand: PlayingCard[] = selected.map((q, idx) => ({
      id: `card-${Date.now()}-${idx}-${Math.random()}`,
      question: q,
      colorTheme: COLOR_THEMES_ORDER[idx % COLOR_THEMES_ORDER.length] as CardColorTheme,
      isFlipped: false,
      selectedOptionIndex: null,
      isAnswered: false,
      isCorrect: null,
      cardIndex: idx
    }));

    // Play deal sounds with staggered delay
    newHand.forEach((_, i) => {
      setTimeout(() => {
        sounds.playDeal(i);
      }, i * 100);
    });

    setHand(newHand);
    setTimeLeft(timerDuration);
    setIsTimerPaused(false);

    setTimeout(() => {
      setIsDealing(false);
      if (announcePlayerName) {
        sounds.speakPlayerTurn(announcePlayerName);
      }
    }, 450);
  }, [availableQuestions, questions, timerDuration]);

  // Deal initial hand on first load
  useEffect(() => {
    dealNewHand(matchPlayers[0]?.name);
  }, []);

  // Speak active player call on manual request
  const handleCallPlayerVoice = (playerNameToCall?: string) => {
    const targetName = playerNameToCall || activeParticipant?.name || 'Jugador';
    sounds.speakPlayerTurn(targetName);
    setToastMessage(`🔊 Llamando por voz a: ${targetName}`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Turn rotation & Hand refresh trigger when all 4 cards completed
  const handleHandCompletedAdvance = useCallback(() => {
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    if (transitionIntervalRef.current) clearInterval(transitionIntervalRef.current);

    setIsTransitioning(false);
    setLastAnswerResult(null);

    // Calculate next turn (Player 1 -> Player 2 -> Player 3 -> Player 1)
    const nextTurn = (currentTurnIndex + 1) % 3;
    if (currentTurnIndex === 2) {
      setRoundNumber((r) => r + 1);
    }
    setCurrentTurnIndex(nextTurn);

    const nextPlayer = matchPlayers[nextTurn] || matchPlayers[0];

    // Deal 4 brand new cards since all 4 cards on the table were answered!
    dealNewHand(nextPlayer?.name);

    setToastMessage(`🎯 ¡Turno de ${nextPlayer?.name}! 4 nuevas cartas en la mesa.`);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, [currentTurnIndex, matchPlayers, dealNewHand]);

  // Cleanup transition timers on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
      if (transitionIntervalRef.current) clearInterval(transitionIntervalRef.current);
    };
  }, []);

  // Flip a card to reveal its question (only 1 unanswered card can be active at a time)
  const handleFlipCard = (cardId: string) => {
    if (isTransitioning) return;

    // Check if there is an open unanswered card
    const hasUnansweredFlipped = hand.some((card) => card.isFlipped && !card.isAnswered && card.id !== cardId);
    if (hasUnansweredFlipped) return;

    sounds.playFlip();
    setTimeLeft(timerDuration);
    setIsTimerPaused(false);
    setHand((prevHand) =>
      prevHand.map((card) => {
        if (card.id === cardId) {
          return { ...card, isFlipped: true };
        }
        return card;
      })
    );
  };

  // Flip back if unanswered
  const handleFlipBack = (cardId: string) => {
    if (isTransitioning) return;
    const target = hand.find((c) => c.id === cardId);
    if (target?.isAnswered) return;

    sounds.playFlip();
    setHand((prevHand) =>
      prevHand.map((card) => (card.id === cardId ? { ...card, isFlipped: false } : card))
    );
  };

  // Select an answer option (A, B, C, D / Verdadero o Falso / Sí o No)
  const handleSelectOption = (cardId: string, optionIndex: number) => {
    if (isTransitioning) return;

    const targetCard = hand.find((c) => c.id === cardId);
    if (!targetCard || targetCard.isAnswered) return;

    sounds.playClick();
    const isCorrect = optionIndex === targetCard.question.correctIndex;

    if (isCorrect) {
      sounds.playCorrect();
    } else {
      sounds.playWrong();
    }

    // Mark current card as answered
    const updatedHand = hand.map((card) => {
      if (card.id === cardId) {
        return {
          ...card,
          selectedOptionIndex: optionIndex,
          isAnswered: true,
          isCorrect
        };
      }
      return card;
    });
    setHand(updatedHand);

    // Calculate score earned (10 points per correct question)
    const currentPlayer = matchPlayers[currentTurnIndex] || matchPlayers[0];
    const currentStreak = currentPlayer?.streak ?? 0;
    const newStreak = isCorrect ? currentStreak + 1 : 0;
    const pointsEarned = isCorrect ? 10 : 0;

    // Confetti celebration on correct answer
    if (isCorrect) {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.65 },
        colors: ['#f59e0b', '#10b981', '#6366f1', '#ec4899']
      });
    }

    // Update active player's stats in participants roster
    setParticipants((prev) =>
      prev.map((p) => {
        if (p.id === currentPlayer.id) {
          const pStreak = isCorrect ? p.streak + 1 : 0;
          return {
            ...p,
            score: p.score + pointsEarned,
            cardsAnswered: p.cardsAnswered + 1,
            correctAnswers: p.correctAnswers + (isCorrect ? 1 : 0),
            roundsPlayed: p.roundsPlayed + 1,
            streak: pStreak,
            bestStreak: Math.max(p.bestStreak, pStreak),
            lastPlayedAt: Date.now()
          };
        }
        return p;
      })
    );

    // Update global game statistics
    setStats((prevStats) => {
      const gStreak = isCorrect ? prevStats.streak + 1 : 0;
      return {
        ...prevStats,
        score: prevStats.score + pointsEarned,
        cardsAnswered: prevStats.cardsAnswered + 1,
        correctAnswers: prevStats.correctAnswers + (isCorrect ? 1 : 0),
        roundsPlayed: prevStats.roundsPlayed + 1,
        streak: gStreak,
        bestStreak: Math.max(prevStats.bestStreak, gStreak),
        history: [
          ...prevStats.history,
          {
            questionId: targetCard.question.id,
            isCorrect,
            timestamp: Date.now(),
            participantId: currentPlayer.id
          }
        ]
      };
    });

    // Check elimination on wrong answer
    let newEliminatedIds = eliminatedPlayerIds;
    if (!isCorrect) {
      sounds.playElimination();
      sounds.speakElimination(currentPlayer.name);
      newEliminatedIds = Array.from(new Set([...eliminatedPlayerIds, currentPlayer.id]));
      setEliminatedPlayerIds(newEliminatedIds);
    }

    // Check surviving active players in this 3-player match
    const aliveMatchPlayers = matchPlayers.filter((p) => !newEliminatedIds.includes(p.id));
    const unansweredCount = updatedHand.filter((c) => !c.isAnswered).length;

    // Check if the round attempt has ended:
    // 1) All 3 cards on table answered, OR
    // 2) All players in this match have been eliminated
    const isAttemptOver = unansweredCount === 0 || aliveMatchPlayers.length === 0;

    if (isAttemptOver) {
      // ALL CARDS ANSWERED OR ALL PLAYERS ELIMINATED!
      // Show round summary transition and automatically open Next Round Chooser Modal
      setLastAnswerResult({
        playerName: currentPlayer.name,
        isCorrect,
        points: pointsEarned,
        completedHand: true
      });
      setIsTransitioning(true);
      setTransitionTimeLeft(2);

      let secondsLeft = 2;
      transitionIntervalRef.current = setInterval(() => {
        secondsLeft -= 1;
        setTransitionTimeLeft(Math.max(0, secondsLeft));
      }, 1000);

      transitionTimerRef.current = setTimeout(() => {
        setIsTransitioning(false);
        setLastAnswerResult(null);
        // Open option to choose players for the next round!
        setIsNextRoundModalOpen(true);
      }, 2200);
    } else {
      // 1 or 2 CARDS STILL REMAIN ON THE TABLE AND THERE ARE SURVIVORS!
      // Find the next alive player in turn rotation
      let nextAliveTurn = (currentTurnIndex + 1) % 3;
      let checkLoops = 0;
      while (newEliminatedIds.includes(matchPlayers[nextAliveTurn]?.id) && checkLoops < 4) {
        nextAliveTurn = (nextAliveTurn + 1) % 3;
        checkLoops++;
      }

      const nextPlayer = matchPlayers[nextAliveTurn] || matchPlayers[0];
      setCurrentTurnIndex(nextAliveTurn);

      // Voice call next player!
      setTimeout(() => {
        sounds.speakPlayerTurn(nextPlayer.name);
      }, 700);

      setToastMessage(
        isCorrect
          ? `🎯 ¡Turno de ${nextPlayer.name}! Elige una de las cartas restantes.`
          : `💀 ${currentPlayer.name} queda eliminado. ¡Turno de ${nextPlayer.name}!`
      );
      setTimeout(() => setToastMessage(null), 3200);
    }
  };

  // Start next round with selected players
  const handleStartNextRound = (newPlayerIds: [string, string, string]) => {
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    if (transitionIntervalRef.current) clearInterval(transitionIntervalRef.current);

    setIsTransitioning(false);
    setLastAnswerResult(null);
    setSelectedMatchPlayerIds(newPlayerIds);
    setRoundNumber((r) => r + 1);
    // Eliminated players are preserved across rounds!
    setCurrentTurnIndex(0);

    const p1 = participants.find((p) => p.id === newPlayerIds[0]);
    const p2 = participants.find((p) => p.id === newPlayerIds[1]);
    const p3 = participants.find((p) => p.id === newPlayerIds[2]);
    const names = [p1?.name, p2?.name, p3?.name].filter(Boolean).join(' vs ');

    dealNewHand(p1?.name);
    setToastMessage(`⚔️ ¡Inicia la Ronda ${roundNumber + 1}: ${names}! Comienza ${p1?.name}.`);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Reset 3-player match scores
  const handleResetSession = () => {
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    if (transitionIntervalRef.current) clearInterval(transitionIntervalRef.current);

    setIsTransitioning(false);
    setLastAnswerResult(null);
    setEliminatedPlayerIds([]);
    setCurrentTurnIndex(0);
    setRoundNumber(1);

    const matchIds = new Set(matchPlayers.map((p) => p.id));
    setParticipants((prev) =>
      prev.map((p) =>
        matchIds.has(p.id)
          ? {
              ...p,
              score: 0,
              cardsAnswered: 0,
              correctAnswers: 0,
              streak: 0,
              roundsPlayed: 0
            }
          : p
      )
    );

    dealNewHand(matchPlayers[0]?.name);
    setToastMessage('🔄 ¡Partida de 3 jugadores reiniciada a la Ronda 1 con puntajes en 0!');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Selection of the 3 match face-off fighters
  const handleSaveSelectedMatchPlayers = (chosenIds: [string, string, string]) => {
    setSelectedMatchPlayerIds(chosenIds);
    setCurrentTurnIndex(0);

    const p1 = participants.find((p) => p.id === chosenIds[0]);
    const p2 = participants.find((p) => p.id === chosenIds[1]);
    const p3 = participants.find((p) => p.id === chosenIds[2]);

    const names = [p1?.name, p2?.name, p3?.name].filter(Boolean).join(' vs ');
    setToastMessage(`⚔️ ¡Enfrentamiento fijado: ${names}! Comienza el Jugador 1.`);

    if (p1?.name) {
      sounds.speakPlayerTurn(p1.name);
    }

    dealNewHand(p1?.name);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Add new player to roster with optional direct assignment to a slot
  const handleAddNewParticipantToRoster = (
    name: string,
    role: string,
    avatarColor: string,
    assignToSlot?: 1 | 2 | 3
  ): string => {
    const newId = `player-${Date.now()}`;
    const newParticipant: Participant = {
      id: newId,
      name,
      role,
      score: 0,
      roundsPlayed: 0,
      cardsAnswered: 0,
      correctAnswers: 0,
      streak: 0,
      bestStreak: 0,
      avatarColor,
      createdAt: Date.now()
    };

    setParticipants((prev) => [...prev, newParticipant]);

    if (assignToSlot) {
      setSelectedMatchPlayerIds((prev) => {
        const next = [...prev] as [string, string, string];
        next[assignToSlot - 1] = newId;
        return next;
      });
    }

    setToastMessage(`✅ ¡Jugador "${name}" (${role}) guardado con éxito en el banco!`);
    setTimeout(() => setToastMessage(null), 3000);
    return newId;
  };

  // Update participant score directly
  const handleUpdateParticipantScore = (id: string, newScore: number) => {
    const validScore = Math.max(0, Math.floor(newScore));
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, score: validScore } : p))
    );
    const targetPlayer = participants.find((p) => p.id === id);
    setToastMessage(`🎯 Puntaje de "${targetPlayer?.name || 'Jugador'}" actualizado a ${validScore} pts.`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Edit existing participant in roster
  const handleUpdateParticipantInRoster = (
    id: string,
    name: string,
    role: string,
    avatarColor: string,
    score?: number
  ) => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              name,
              role,
              avatarColor,
              ...(typeof score === 'number' ? { score: Math.max(0, Math.floor(score)) } : {})
            }
          : p
      )
    );
    setToastMessage(`✅ Datos de "${name}" actualizados.`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Update participant full object (from ParticipantsModal)
  const handleUpdateParticipant = (updated: Participant) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === updated.id ? { ...updated, score: Math.max(0, Math.floor(updated.score)) } : p))
    );
    setToastMessage(`✅ Jugador "${updated.name}" actualizado.`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Delete participant from roster
  const handleDeleteParticipant = (id: string) => {
    if (participants.length <= 3) {
      alert('Se requieren mínimo 3 participantes en el banco.');
      return;
    }

    const remaining = participants.filter((p) => p.id !== id);
    setParticipants(remaining);
    setEliminatedPlayerIds((prev) => prev.filter((elimId) => elimId !== id));

    if (selectedMatchPlayerIds.includes(id)) {
      const unused = remaining.find((p) => !selectedMatchPlayerIds.includes(p.id)) || remaining[0];
      setSelectedMatchPlayerIds((prev) => {
        return prev.map((currId) => (currId === id ? unused.id : currId)) as [string, string, string];
      });
    }

    setToastMessage('🗑️ Jugador eliminado del banco.');
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Toggle participant elimination directly from participants control
  const handleToggleEliminateParticipant = (id: string) => {
    const isAlreadyEliminated = eliminatedPlayerIds.includes(id);
    const updated = isAlreadyEliminated
      ? eliminatedPlayerIds.filter((eid) => eid !== id)
      : [...eliminatedPlayerIds, id];
    setEliminatedPlayerIds(updated);

    const p = participants.find((part) => part.id === id);
    setToastMessage(
      isAlreadyEliminated
        ? `🟢 ¡${p?.name || 'Jugador'} ha sido revivido y está activo!`
        : `💀 ¡${p?.name || 'Jugador'} ha sido marcado como eliminado del torneo!`
    );
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Revive all eliminated participants
  const handleResetEliminations = () => {
    setEliminatedPlayerIds([]);
    setToastMessage('✨ ¡Todos los jugadores eliminados han sido revividos!');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleResetParticipantStats = (id: string) => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              score: 0,
              cardsAnswered: 0,
              correctAnswers: 0,
              streak: 0,
              roundsPlayed: 0
            }
          : p
      )
    );
  };

  // Import players batch from Excel (.xlsx / .csv / pasted table)
  const handleImportExcelPlayers = (
    newPlayers: Participant[],
    mode: 'append' | 'replace',
    startingMatchIds?: [string, string, string]
  ) => {
    if (mode === 'replace') {
      setParticipants(newPlayers);
      if (startingMatchIds && startingMatchIds.length === 3) {
        setSelectedMatchPlayerIds(startingMatchIds);
      } else if (newPlayers.length >= 3) {
        setSelectedMatchPlayerIds([newPlayers[0].id, newPlayers[1].id, newPlayers[2].id]);
      }
      setToastMessage(`📊 ¡Se reemplazó el banco con ${newPlayers.length} jugadores extraídos de Excel!`);
    } else {
      setParticipants((prev) => [...prev, ...newPlayers]);
      if (startingMatchIds && startingMatchIds.length === 3) {
        setSelectedMatchPlayerIds(startingMatchIds);
      }
      setToastMessage(`📊 ¡Se agregaron ${newPlayers.length} nuevos jugadores al banco desde Excel!`);
    }
    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 }
    });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Add single custom question to deck
  const handleAddCustomQuestion = (newQuestion: Question) => {
    setQuestions((prev) => [newQuestion, ...prev]);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  // Batch import questions from Word document
  const handleImportWordQuestions = (imported: Question[], mode: 'append' | 'replace') => {
    if (mode === 'replace') {
      setQuestions(imported);
      setToastMessage(`¡Baraja reemplazada con éxito con ${imported.length} preguntas de Word!`);
    } else {
      setQuestions((prev) => [...imported, ...prev]);
      setToastMessage(`¡${imported.length} preguntas de Word añadidas a la baraja!`);
    }

    sounds.playCorrect();
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 },
      colors: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6']
    });

    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Reset question deck back to official question bank
  const handleResetToInitialQuestions = () => {
    setQuestions(INITIAL_QUESTIONS);
    dealNewHand(activeParticipant?.name);
    setToastMessage('📚 ¡Baraja restablecida a las preguntas del Banco Oficial!');
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.5 },
      colors: ['#f59e0b', '#10b981', '#6366f1']
    });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Header & Scoreboard */}
      <ScoreBoard
        stats={stats}
        activeParticipant={activeParticipant}
        participantsCount={participants.length}
        onOpenParticipantsModal={() => setIsParticipantsModalOpen(true)}
        onOpenWordModal={() => setIsWordModalOpen(true)}
        gameMode={gameMode}
        onToggleGameMode={(mode) => setGameMode(mode)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        selectedCategory={selectedCategory}
        categories={CATEGORIES}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          sounds.playClick();
        }}
        onDealNewHand={dealNewHand}
        onOpenCustomQuestionModal={() => setIsCustomModalOpen(true)}
        isHandComplete={hand.every((c) => c.isAnswered)}
        timerDuration={timerDuration}
        isTimerEnabled={isTimerEnabled}
        activeTimeLeft={activeOpenCard ? timeLeft : null}
        onOpenTimerModal={() => setIsTimerModalOpen(true)}
      />

      {/* Main Playing Table */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col justify-between">
        <div>
          {/* Toast Notification for Word Import / Events */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mb-4 p-3.5 rounded-2xl bg-indigo-950/90 border border-indigo-500/60 text-indigo-200 text-xs font-semibold flex items-center justify-between shadow-lg shadow-indigo-950/50"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                  <span>{toastMessage}</span>
                </div>
                <button
                  onClick={() => setToastMessage(null)}
                  className="text-indigo-400 hover:text-white text-xs px-2 py-0.5"
                >
                  ✕
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 3 Players Turn & Match Face-off Bar */}
          <ThreePlayersBar
            matchPlayers={matchPlayers}
            totalRosterCount={participants.length}
            currentTurnIndex={currentTurnIndex}
            roundNumber={roundNumber}
            isTransitioning={isTransitioning}
            transitionTimeLeft={transitionTimeLeft}
            eliminatedPlayerIds={eliminatedPlayerIds}
            lastAnswerResult={lastAnswerResult}
            onAdvanceTurnNow={() => {
              if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
              if (transitionIntervalRef.current) clearInterval(transitionIntervalRef.current);
              setIsTransitioning(false);
              setLastAnswerResult(null);
              setIsNextRoundModalOpen(true);
            }}
            onOpenSelectMatchPlayersModal={() => setIsSelectMatchModalOpen(true)}
            onOpenNextRoundModal={() => setIsNextRoundModalOpen(true)}
            onResetSession={handleResetSession}
            onOpenLeaderboard={() => setIsParticipantsModalOpen(true)}
            onCallPlayerVoice={handleCallPlayerVoice}
            onUpdateParticipantScore={handleUpdateParticipantScore}
          />

          {/* Table Instructions and Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-3.5 backdrop-blur-sm shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex-shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-semibold text-slate-200">
                  {hand.some((c) => c.isFlipped && !c.isAnswered)
                    ? `Turno de ${activeParticipant?.name}: Responde la pregunta de la carta abierta`
                    : `Turno de ${activeParticipant?.name}: Elige 1 carta oculta de la mesa para voltearla`}
                </p>
                <p className="text-[11px] text-slate-400">
                  Cada jugador responde 1 carta y pasa el turno. Las 4 cartas se renuevan cuando se volteen todas.
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
              <button
                id="btn-voice-call-active"
                type="button"
                onClick={() => handleCallPlayerVoice(activeParticipant?.name)}
                className="px-3 py-1.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/60 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Llamar por audio al jugador en turno"
              >
                <span>🔊 Llamar a {activeParticipant?.name?.split(' ')[0] || 'Jugador'}</span>
              </button>

              <button
                id="btn-open-select-match-players"
                type="button"
                onClick={() => setIsSelectMatchModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-amber-600 hover:from-indigo-500 hover:to-amber-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center gap-1.5 transition-all cursor-pointer"
                title="Elegir los 3 jugadores que se enfrentarán o guardar nuevos jugadores"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>Elegir 3 Jugadores</span>
              </button>

              <button
                id="btn-quick-word-import"
                type="button"
                onClick={() => setIsWordModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-blue-950/80 hover:bg-blue-900 text-blue-300 border border-blue-700/60 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Cargar preguntas desde archivo Word (.docx)"
              >
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                <span>Word (.docx)</span>
              </button>

              <button
                id="btn-shuffle-hand"
                type="button"
                onClick={() => dealNewHand(activeParticipant?.name)}
                disabled={isDealing || isTransitioning}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white text-xs font-semibold shadow-md shadow-amber-500/15 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                title="Repartir 4 nuevas cartas manualmente"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Nuevas Cartas</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 CARDS GRID (Spacious 4-Card Table with responsive grid) */}
        <div className="my-auto py-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-7xl mx-auto">
            <AnimatePresence mode="popLayout">
              {hand.map((card, idx) => {
                const hasUnansweredFlippedCard = hand.some((c) => c.isFlipped && !c.isAnswered);
                const isCardDisabled = isDealing || isTransitioning || (hasUnansweredFlippedCard && !card.isFlipped);

                return (
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.08,
                      ease: 'easeOut'
                    }}
                    className="w-full flex justify-center"
                  >
                    <TriviaCard
                      card={card}
                      cardNumber={idx + 1}
                      onFlipCard={handleFlipCard}
                      onSelectOption={handleSelectOption}
                      onFlipBack={handleFlipBack}
                      disabled={isCardDisabled}
                      timeLeft={timeLeft}
                      timerTotal={timerDuration}
                      isTimerEnabled={isTimerEnabled}
                      isTimerPaused={isTimerPaused}
                      onTogglePauseTimer={() => setIsTimerPaused((prev) => !prev)}
                      onOpenTimerModal={() => setIsTimerModalOpen(true)}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Round Feedback / Status bar */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 border-t border-slate-800/80 pt-4">
          <div className="flex items-center gap-4 flex-wrap justify-center sm:justify-start">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Carta 1: Rubí
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Carta 2: Esmeralda
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" /> Carta 3: Zafiro
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Carta 4: Ámbar
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-end">
            <button
              id="btn-footer-timer"
              type="button"
              onClick={() => setIsTimerModalOpen(true)}
              className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-4 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>⏱️ Modificar Tiempo ({isTimerEnabled ? `${timerDuration}s` : 'Desactivado'})</span>
            </button>
            <span className="text-slate-600">•</span>
            <button
              id="btn-footer-select-3-players"
              type="button"
              onClick={() => setIsSelectMatchModalOpen(true)}
              className="text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-4 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Elegir los 3 Jugadores de la Ronda</span>
            </button>
            <span className="text-slate-600">•</span>
            <button
              id="btn-footer-participants"
              type="button"
              onClick={() => setIsParticipantsModalOpen(true)}
              className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-4 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Banco de Jugadores & Ranking ({participants.length})</span>
            </button>
            <span className="text-slate-600">•</span>
            <button
              id="btn-footer-word-import"
              type="button"
              onClick={() => setIsWordModalOpen(true)}
              className="text-xs text-blue-400 hover:text-blue-300 underline underline-offset-4 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Cargar Word (.docx)</span>
            </button>
            <span className="text-slate-600">•</span>
            <button
              id="btn-open-deck-modal"
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              className="text-xs text-slate-400 hover:text-slate-200 underline underline-offset-4 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Baraja ({questions.length} preguntas)</span>
            </button>
          </div>
        </div>
      </main>

      {/* Timer Settings Modal */}
      <TimerSettingsModal
        isOpen={isTimerModalOpen}
        onClose={() => setIsTimerModalOpen(false)}
        timerDuration={timerDuration}
        onSaveTimerDuration={(seconds) => {
          setTimerDuration(seconds);
          setTimeLeft(seconds);
          setToastMessage(
            `⏱️ Tiempo configurado a ${seconds >= 60 ? `${Math.floor(seconds / 60)} min ${seconds % 60 ? `${seconds % 60}s` : ''}` : `${seconds} seg`}.`
          );
          setTimeout(() => setToastMessage(null), 3000);
        }}
        isTimerEnabled={isTimerEnabled}
        onToggleTimerEnabled={(enabled) => {
          setIsTimerEnabled(enabled);
          setToastMessage(enabled ? '⏱️ Temporizador activado.' : '⏱️ Temporizador desactivado.');
          setTimeout(() => setToastMessage(null), 2500);
        }}
      />

      {/* Next Round Participant Selection Modal (after round attempt / eliminations) */}
      <NextRoundSelectModal
        isOpen={isNextRoundModalOpen}
        onClose={() => setIsNextRoundModalOpen(false)}
        currentRound={roundNumber}
        participants={participants}
        previousMatchPlayers={matchPlayers}
        eliminatedPlayerIds={eliminatedPlayerIds}
        onStartNextRound={handleStartNextRound}
        onAddNewParticipant={(name, role, color) =>
          handleAddNewParticipantToRoster(name, role, color)
        }
      />

      {/* Select 3 Match Players & Manage Roster Modal */}
      <SelectMatchPlayersModal
        isOpen={isSelectMatchModalOpen}
        onClose={() => setIsSelectMatchModalOpen(false)}
        participants={participants}
        selectedPlayerIds={selectedMatchPlayerIds}
        eliminatedPlayerIds={eliminatedPlayerIds}
        onResetEliminations={() => setEliminatedPlayerIds([])}
        onSaveSelectedPlayers={handleSaveSelectedMatchPlayers}
        onAddNewParticipant={handleAddNewParticipantToRoster}
        onImportExcelPlayers={handleImportExcelPlayers}
        onUpdateParticipant={handleUpdateParticipantInRoster}
        onDeleteParticipant={handleDeleteParticipant}
        onResetParticipantStats={handleResetParticipantStats}
        onUpdateParticipantScore={handleUpdateParticipantScore}
      />

      {/* Word Document Import Modal */}
      <WordImportModal
        isOpen={isWordModalOpen}
        onClose={() => setIsWordModalOpen(false)}
        onImportQuestions={handleImportWordQuestions}
        currentDeckCount={questions.length}
      />

      {/* Participants & Leaderboard Modal */}
      <ParticipantsModal
        isOpen={isParticipantsModalOpen}
        onClose={() => setIsParticipantsModalOpen(false)}
        participants={participants}
        activeParticipantId={activeParticipant?.id || null}
        eliminatedPlayerIds={eliminatedPlayerIds}
        onSelectParticipant={(id) => {
          const existingSlotIdx = selectedMatchPlayerIds.indexOf(id);
          if (existingSlotIdx !== -1) {
            setCurrentTurnIndex(existingSlotIdx);
          } else {
            setSelectedMatchPlayerIds((prev) => {
              const next = [...prev] as [string, string, string];
              next[currentTurnIndex] = id;
              return next;
            });
          }
        }}
        onAddParticipant={(name, role, avatarColor) =>
          handleAddNewParticipantToRoster(name, role, avatarColor)
        }
        onDeleteParticipant={handleDeleteParticipant}
        onToggleEliminateParticipant={handleToggleEliminateParticipant}
        onResetEliminations={handleResetEliminations}
        onResetParticipantStats={handleResetParticipantStats}
        onUpdateParticipantScore={handleUpdateParticipantScore}
        onUpdateParticipant={handleUpdateParticipant}
      />

      {/* Custom Questions Modal */}
      <CustomQuestionModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onAddQuestion={handleAddCustomQuestion}
        onOpenWordModal={() => setIsWordModalOpen(true)}
        onResetToInitialBank={handleResetToInitialQuestions}
        totalQuestions={questions.length}
        categories={CATEGORIES}
      />
    </div>
  );
}
