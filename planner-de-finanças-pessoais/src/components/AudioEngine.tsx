/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

interface AudioContextProps {
  isPlayingMusic: boolean;
  isMuted: boolean;
  playMusic: () => void;
  pauseMusic: () => void;
  toggleMute: () => void;
  triggerCoinSFX: () => void;
  triggerBillSFX: () => void;
  triggerGoalSFX: () => void;
  triggerNotificationSFX: () => void;
}

const AudioContext = createContext<AudioContextProps | undefined>(undefined);

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio deve ser usado dentro de um AudioProvider');
  }
  return context;
};

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicGainNodeRef = useRef<GainNode | null>(null);
  const sfxGainNodeRef = useRef<GainNode | null>(null);
  const masterGainNodeRef = useRef<GainNode | null>(null);
  const sequencerIntervalRef = useRef<number | null>(null);
  const currentChordIndexRef = useRef(0);

  // Lofi chords progression
  // Fmaj7, Em7, Dm7, Cmaj7
  const chords = [
    [174.61, 220.00, 261.63, 329.63], // F3, A3, C4, E4
    [164.81, 196.00, 246.94, 293.66], // E3, G3, B3, D4
    [146.83, 174.61, 220.00, 261.63], // D3, F3, A3, C4
    [130.81, 164.81, 196.00, 246.94], // C3, E3, G3, B3
  ];

  const initAudio = () => {
    if (audioCtxRef.current) return;

    // Use standard AudioContext
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;

    // Create master gain
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.8, ctx.currentTime);
    masterGain.connect(ctx.destination);
    masterGainNodeRef.current = masterGain;

    // Create separate gains for music and sfx
    const musicGain = ctx.createGain();
    musicGain.gain.setValueAtTime(0.08, ctx.currentTime); // Low background music volume
    musicGain.connect(masterGain);
    musicGainNodeRef.current = musicGain;

    const sfxGain = ctx.createGain();
    sfxGain.gain.setValueAtTime(0.2, ctx.currentTime); // Sound effects volume
    sfxGain.connect(masterGain);
    sfxGainNodeRef.current = sfxGain;

    // Create a very subtle tape hiss/rain background noise
    createBackgroundNoise(ctx, masterGain);
  };

  const createBackgroundNoise = (ctx: AudioContext, destination: AudioNode) => {
    try {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);
      filter.Q.setValueAtTime(0.4, ctx.currentTime);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.006, ctx.currentTime); // extremely quiet crackle

      whiteNoise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(destination);

      whiteNoise.start(0);
    } catch (e) {
      console.warn('Background noise generation failed', e);
    }
  };

  const playLofiChord = (ctx: AudioContext, frequencies: number[], destination: AudioNode, time: number) => {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, time);
    filter.frequency.exponentialRampToValueAtTime(320, time + 2.5);
    filter.connect(destination);

    frequencies.forEach((freq, index) => {
      // Arpeggiate slightly (spread chords)
      const noteDelay = index * 0.12;
      const noteTime = time + noteDelay;

      // Primary tone: warm triangle
      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, noteTime);

      // Sub tone: sine an octave below (only for the bass note)
      let osc2: OscillatorNode | null = null;
      if (index === 0) {
        osc2 = ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq / 2, noteTime);
      }

      // Gain Envelope
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, noteTime);
      // Soft attack
      gainNode.gain.linearRampToValueAtTime(0.12, noteTime + 0.3);
      // Soft decay and release
      gainNode.gain.setValueAtTime(0.12, noteTime + 2.0);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, noteTime + 4.5);

      osc1.connect(gainNode);
      if (osc2) osc2.connect(gainNode);

      gainNode.connect(filter);

      osc1.start(noteTime);
      osc1.stop(noteTime + 4.8);

      if (osc2) {
        osc2.start(noteTime);
        osc2.stop(noteTime + 4.8);
      }
    });
  };

  const startSequencer = () => {
    if (!audioCtxRef.current || !musicGainNodeRef.current) return;
    const ctx = audioCtxRef.current;
    const dest = musicGainNodeRef.current;

    const playNext = () => {
      const now = ctx.currentTime;
      const currentChords = chords[currentChordIndexRef.current];
      playLofiChord(ctx, currentChords, dest, now);

      // Increment and loop chords
      currentChordIndexRef.current = (currentChordIndexRef.current + 1) % chords.length;
    };

    // Play immediately
    playNext();

    // Schedule every 5 seconds (allows overlap and slow breath)
    const intervalId = window.setInterval(() => {
      if (ctx.state === 'running') {
        playNext();
      }
    }, 5000);

    sequencerIntervalRef.current = intervalId;
  };

  const stopSequencer = () => {
    if (sequencerIntervalRef.current) {
      clearInterval(sequencerIntervalRef.current);
      sequencerIntervalRef.current = null;
    }
  };

  const playMusic = async () => {
    initAudio();
    if (!audioCtxRef.current) return;

    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }

    if (!isPlayingMusic) {
      setIsPlayingMusic(true);
      startSequencer();
    }
  };

  const pauseMusic = () => {
    if (isPlayingMusic) {
      setIsPlayingMusic(false);
      stopSequencer();
    }
  };

  const toggleMute = () => {
    if (!audioCtxRef.current || !masterGainNodeRef.current) {
      initAudio();
    }
    const muted = !isMuted;
    setIsMuted(muted);
    if (masterGainNodeRef.current && audioCtxRef.current) {
      masterGainNodeRef.current.gain.setValueAtTime(muted ? 0 : 0.8, audioCtxRef.current.currentTime);
    }
  };

  // SFX Synthesizers
  const triggerCoinSFX = () => {
    initAudio();
    if (!audioCtxRef.current || !sfxGainNodeRef.current) return;
    if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();

    const ctx = audioCtxRef.current;
    const dest = sfxGainNodeRef.current;
    const now = ctx.currentTime;

    // Coin chime: two quick clean sine notes (E6 -> A6)
    const playCoinNote = (freq: number, delay: number, dur: number) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);

      gainNode.gain.setValueAtTime(0, now + delay);
      gainNode.gain.linearRampToValueAtTime(0.18, now + delay + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);

      osc.connect(gainNode);
      gainNode.connect(dest);

      osc.start(now + delay);
      osc.stop(now + delay + dur);
    };

    playCoinNote(1318.51, 0, 0.15); // E6
    playCoinNote(1760.00, 0.08, 0.35); // A6
  };

  const triggerBillSFX = () => {
    initAudio();
    if (!audioCtxRef.current || !sfxGainNodeRef.current) return;
    if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();

    const ctx = audioCtxRef.current;
    const dest = sfxGainNodeRef.current;
    const now = ctx.currentTime;

    // Bill paid: warm major chord arpeggio (C5 -> G5 -> C6)
    const notes = [523.25, 783.99, 1046.50]; // C5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      gainNode.gain.setValueAtTime(0, now + idx * 0.06);
      gainNode.gain.linearRampToValueAtTime(0.15, now + idx * 0.06 + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.5);

      osc.connect(gainNode);
      gainNode.connect(dest);

      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.55);
    });
  };

  const triggerGoalSFX = () => {
    initAudio();
    if (!audioCtxRef.current || !sfxGainNodeRef.current) return;
    if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();

    const ctx = audioCtxRef.current;
    const dest = sfxGainNodeRef.current;
    const now = ctx.currentTime;

    // Sparkling arpeggio: C5 -> E5 -> G5 -> B5 -> C6 with very shiny sine/triangle mix
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.50];
    notes.forEach((freq, idx) => {
      const delay = idx * 0.08;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);

      // Low pass to keep it soft but sweet
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2000, now + delay);

      gainNode.gain.setValueAtTime(0, now + delay);
      gainNode.gain.linearRampToValueAtTime(0.15, now + delay + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.6);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(dest);

      osc.start(now + delay);
      osc.stop(now + delay + 0.7);
    });
  };

  const triggerNotificationSFX = () => {
    initAudio();
    if (!audioCtxRef.current || !sfxGainNodeRef.current) return;
    if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();

    const ctx = audioCtxRef.current;
    const dest = sfxGainNodeRef.current;
    const now = ctx.currentTime;

    // Gentle double chime (A5 and E6 together, soft envelope)
    const playNote = (freq: number, delay: number) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);

      gainNode.gain.setValueAtTime(0, now + delay);
      gainNode.gain.linearRampToValueAtTime(0.12, now + delay + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.4);

      osc.connect(gainNode);
      gainNode.connect(dest);

      osc.start(now + delay);
      osc.stop(now + delay + 0.45);
    };

    playNote(880.00, 0);      // A5
    playNote(1318.51, 0.05);  // E6
  };

  useEffect(() => {
    return () => {
      stopSequencer();
    };
  }, []);

  return (
    <AudioContext.Provider
      value={{
        isPlayingMusic,
        isMuted,
        playMusic,
        pauseMusic,
        toggleMute,
        triggerCoinSFX,
        triggerBillSFX,
        triggerGoalSFX,
        triggerNotificationSFX,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};
