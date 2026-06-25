/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface CharacterProps {
  mood: 'idle' | 'happy' | 'thinking' | 'wave';
  message?: string;
  onCharacterClick?: () => void;
}

export const Character: React.FC<CharacterProps> = ({ 
  mood, 
  message = "Olá! Vamos cuidar do seu planejamento financeiro hoje? 💕",
  onCharacterClick
}) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [displayMessage, setDisplayMessage] = useState(message);
  const [bubbleKey, setBubbleKey] = useState(0);

  // Periodic eye blinking
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    }, 4000);

    return () => clearInterval(blinkInterval);
  }, []);

  // Update bubble message with key to trigger animation
  useEffect(() => {
    setDisplayMessage(message);
    setBubbleKey(prev => prev + 1);
  }, [message]);

  // Character speech bubble floating animation
  const bubbleVariants = {
    initial: { opacity: 0, scale: 0.8, y: 15 },
    animate: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 12 } },
    exit: { opacity: 0, scale: 0.8, y: -10 }
  };

  return (
    <div className="flex flex-col md:flex-row items-center gap-4 bg-white/70 backdrop-blur-md p-4 rounded-3xl border border-pink-100/80 shadow-sm max-w-md relative overflow-visible">

      {/* Interactive Speech Bubble */}
      <AnimatePresence mode="wait">
        <motion.div
          key={bubbleKey}
          variants={bubbleVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="relative order-2 md:order-1 flex-1 bg-gradient-to-r from-pink-50/80 to-peach-50/80 border border-pink-100/60 p-4 rounded-2xl text-warm-charcoal text-sm font-medium shadow-sm max-w-[280px] md:max-w-[340px] text-center md:text-left leading-relaxed cursor-pointer hover:bg-pink-50/90 transition-colors"
          onClick={onCharacterClick}
        >
          {displayMessage}
          {/* Bubble tail */}
          <div className="absolute top-1/2 -translate-y-1/2 left-full w-0 h-0 border-y-8 border-y-transparent border-l-8 border-l-pink-50/80 hidden md:block" />
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-b-8 border-b-pink-50/80 block md:hidden" />
        </motion.div>
      </AnimatePresence>

      {/* SVG Character Avatar */}
      <div 
        className="relative w-28 h-28 md:w-32 md:h-32 flex-shrink-0 cursor-pointer order-1 md:order-2 group select-none"
        onClick={onCharacterClick}
      >
        {/* Soft aura behind character */}
        <div className="absolute inset-0 bg-pink-100/50 rounded-full blur-xl group-hover:scale-110 transition-transform duration-500" />

<div className="flex justify-center">
<img
src="/moranguinho.png"
 alt="Moranguinho" 
 className = "w-32 h-32 md:w-40 object-contain drop-shadow-[0_4px_10px_rgba(255,182,193,0.3)]"/>
</div>
        {/* Float hearts / stars when happy mood is active */}
        <AnimatePresence>
          {mood === 'happy' && (
            <>
              {/* Little cute hearts floating */}
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.3 }}
                animate={{ opacity: [0, 1, 0], y: -40, x: -20, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.8, ease: "easeOut" }}
                className="absolute top-2 left-0 text-xl pointer-events-none"
              >
                🌸
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.3 }}
                animate={{ opacity: [0, 1, 0], y: -50, x: 30, scale: 1.2 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2, delay: 0.2, ease: "easeOut" }}
                className="absolute top-0 right-2 text-xl pointer-events-none"
              >
                🍓
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.3 }}
                animate={{ opacity: [0, 1, 0], y: -30, x: 15, scale: 0.8 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, delay: 0.4, ease: "easeOut" }}
                className="absolute top-4 left-1/2 text-lg pointer-events-none"
              >
                ✨
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
