import React from 'react';
import { motion } from 'motion/react';
import { PlayingCard } from '../types';
import { CardBack } from './CardBack';
import { CardFront } from './CardFront';

interface TriviaCardProps {
  card: PlayingCard;
  cardNumber: number;
  onFlipCard: (cardId: string) => void;
  onSelectOption: (cardId: string, optionIndex: number) => void;
  onFlipBack?: (cardId: string) => void;
  disabled?: boolean;
  timeLeft?: number;
  timerTotal?: number;
  isTimerEnabled?: boolean;
  isTimerPaused?: boolean;
  onTogglePauseTimer?: () => void;
  onOpenTimerModal?: () => void;
}

export const TriviaCard: React.FC<TriviaCardProps> = ({
  card,
  cardNumber,
  onFlipCard,
  onSelectOption,
  onFlipBack,
  disabled = false,
  timeLeft = 60,
  timerTotal = 60,
  isTimerEnabled = true,
  isTimerPaused = false,
  onTogglePauseTimer,
  onOpenTimerModal
}) => {
  const handleClick = () => {
    if (!card.isFlipped && !disabled) {
      onFlipCard(card.id);
    }
  };

  return (
    <div
      id={`trivia-card-wrapper-${cardNumber}`}
      className="group w-full min-h-[460px] sm:min-h-[490px] md:min-h-[520px] h-[480px] sm:h-[510px] md:h-[540px] perspective-1000 select-none max-w-sm mx-auto"
    >
      <motion.div
        id={`trivia-card-inner-${cardNumber}`}
        className="w-full h-full relative transform-style-3d cursor-pointer"
        initial={false}
        animate={{
          rotateY: card.isFlipped ? 180 : 0,
        }}
        transition={{
          duration: 0.6,
          ease: [0.23, 1, 0.32, 1], // Smooth cubic-bezier card flip
        }}
        whileHover={!card.isFlipped && !disabled ? { scale: 1.03, y: -4 } : {}}
        onClick={handleClick}
      >
        {/* Back of the card (Visible when isFlipped is false) */}
        <div
          className="absolute inset-0 w-full h-full backface-hidden"
          style={{ transform: 'rotateY(0deg)' }}
        >
          <CardBack
            colorTheme={card.colorTheme}
            cardNumber={cardNumber}
            disabled={disabled}
          />
        </div>

        {/* Front of the card (Visible when isFlipped is true) */}
        <div
          className="absolute inset-0 w-full h-full backface-hidden"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <CardFront
            question={card.question}
            colorTheme={card.colorTheme}
            cardNumber={cardNumber}
            selectedOptionIndex={card.selectedOptionIndex}
            isAnswered={card.isAnswered}
            isCorrect={card.isCorrect}
            onSelectOption={(optionIndex) => onSelectOption(card.id, optionIndex)}
            onFlipBack={onFlipBack ? () => onFlipBack(card.id) : undefined}
            timeLeft={timeLeft}
            timerTotal={timerTotal}
            isTimerEnabled={isTimerEnabled}
            isTimerPaused={isTimerPaused}
            onTogglePauseTimer={onTogglePauseTimer}
            onOpenTimerModal={onOpenTimerModal}
          />
        </div>
      </motion.div>
    </div>
  );
};
