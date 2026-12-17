import React, { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  Info,
  Wind,
  ArrowUpDown,
  MoveHorizontal,
  RefreshCw
} from 'lucide-react';

/**
 * Interactive Exercise Demonstration & Video Fallback Player
 * Renders licensed <video> when available (with automatic fallback),
 * or CareVista's crisp procedural SVG + Framer Motion biomechanical demonstrator.
 */
export default function ExerciseDemoPlayer({
  exercise,
  compact = false,
  autoPlay = true,
  onStepChange
}) {
  const prefersReducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(autoPlay && !prefersReducedMotion);
  const [cycleKey, setCycleKey] = useState(0);
  const [phaseIdx, setPhaseIdx] = useState(0); // 0: Starting Position, 1: Active Phase, 2: Controlled Return
  const [videoFailed, setVideoFailed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  const animType = exercise?.animation_type || 'marching';
  const hasVideo = Boolean(exercise?.video_url) && !videoFailed;

  // Phase & breathing cadence loop for visual indicators & step guidance
  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;
    const intervalMs = animType === 'breathing' ? 2500 : 1800;
    const timer = setInterval(() => {
      setPhaseIdx(prev => {
        const next = (prev + 1) % 3;
        if (onStepChange && exercise?.instructions?.length) {
          onStepChange(next % exercise.instructions.length);
        }
        return next;
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, animType, prefersReducedMotion, exercise?.instructions?.length]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleTogglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if (hasVideo && videoRef.current) {
      if (next) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  };

  const handleReplay = () => {
    setCycleKey(k => k + 1);
    setPhaseIdx(0);
    setIsPlaying(true);
    if (hasVideo && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch (e) {
      console.warn('Fullscreen unavailable:', e);
    }
  };

  const phaseMeta = getPhaseMeta(animType, phaseIdx);
  const shouldAnimate = isPlaying && !prefersReducedMotion;

  return (
    <div
      ref={containerRef}
      className={`rounded-3xl border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-medical-50/40 overflow-hidden shadow-card flex flex-col ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none bg-white p-6 justify-between' : ''
      }`}
    >
      {/* Top Status Bar */}
      <div className="px-4 py-2.5 bg-white/90 border-b border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2">
          <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
          <span className="font-bold text-slate-800">
            {phaseMeta.label}
          </span>
        </div>

        <div className="flex items-center space-x-2 text-[11px] font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-100">
          <Wind className="w-3 h-3" />
          <span>{phaseMeta.breathCue}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div
        className={`relative flex-1 flex flex-col items-center justify-center bg-gradient-to-b from-medical-50/30 to-teal-50/30 ${
          compact ? 'h-48 p-3' : isFullscreen ? 'flex-1 p-8' : 'h-64 sm:h-72 p-4'
        }`}
      >
        {/* Subtle Posture Alignment Grid Background */}
        <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none" aria-hidden="true">
          <defs>
            <pattern id={`grid-${exercise?.id || 'ex'}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#cbd5e1" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#grid-${exercise?.id || 'ex'})`} />
          {/* Vertical Alignment Axis */}
          <line x1="50%" y1="12%" x2="50%" y2="88%" stroke="#0284c7" strokeDasharray="4 4" strokeWidth="1" opacity="0.45" />
        </svg>

        {hasVideo ? (
          <video
            ref={videoRef}
            src={exercise.video_url}
            loop
            muted
            playsInline
            autoPlay={shouldAnimate}
            onError={() => setVideoFailed(true)}
            className="max-h-full max-w-full rounded-2xl object-contain relative z-10 shadow-sm"
          />
        ) : (
          <BiomechanicalFigure
            key={cycleKey}
            animType={animType}
            animateMotion={shouldAnimate}
            phaseIdx={phaseIdx}
          />
        )}

        {/* Direction / Movement Cue Pill */}
        {!compact && (
          <motion.div
            key={`${phaseIdx}-${animType}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 mt-2 px-3 py-1 rounded-full bg-white/90 backdrop-blur-xs border border-slate-200/80 text-[11px] font-medium text-slate-700 shadow-2xs flex items-center gap-1.5"
          >
            {phaseMeta.direction === 'vertical' ? (
              <ArrowUpDown className="w-3.5 h-3.5 text-medical-600" />
            ) : phaseMeta.direction === 'rotate' ? (
              <RefreshCw className="w-3.5 h-3.5 text-teal-600" />
            ) : (
              <MoveHorizontal className="w-3.5 h-3.5 text-medical-600" />
            )}
            <span>{phaseMeta.cue}</span>
          </motion.div>
        )}
      </div>

      {/* Controls & Attribution Footer */}
      <div className="px-4 py-2.5 bg-white border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-medical-600 hover:bg-medical-700 text-white text-xs font-bold transition-colors"
            aria-label={isPlaying ? 'Pause demonstration' : 'Play demonstration'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            title="Replay demonstration"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>

          {!compact && (
            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen View'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
            </button>
          )}
        </div>

        <div
          className="flex items-center space-x-1 text-[10px] text-slate-400"
          title={exercise?.video_license_or_attribution || 'CareVista Motion Engine'}
        >
          <Info className="w-3 h-3 text-slate-400 flex-shrink-0" />
          <span className="truncate max-w-[190px]">
            {hasVideo ? (exercise?.video_source || 'Licensed Media') : 'CareVista Guided Motion Demo'}
          </span>
        </div>
      </div>
    </div>
  );
}

function getPhaseMeta(animType, phaseIdx) {
  const defaults = [
    { label: '1. Starting Position', breathCue: 'Steady Breath', cue: 'Align posture comfortably', direction: 'vertical' },
    { label: '2. Active Movement', breathCue: 'Exhale Smoothly', cue: 'Move smoothly within comfort', direction: 'vertical' },
    { label: '3. Controlled Return', breathCue: 'Inhale Slowly', cue: 'Return to neutral upright stance', direction: 'vertical' }
  ];

  if (animType === 'breathing') {
    return [
      { label: 'Inhale (Count 4)', breathCue: 'Inhale 4s', cue: 'Belly rises gently as lungs fill', direction: 'vertical' },
      { label: 'Gentle Hold (Count 7)', breathCue: 'Calm Hold 7s', cue: 'Keep shoulders relaxed down', direction: 'vertical' },
      { label: 'Slow Exhale (Count 8)', breathCue: 'Exhale 8s', cue: 'Release tension smoothly', direction: 'vertical' }
    ][phaseIdx];
  }
  if (animType === 'shoulder-rolls' || animType === 'ankle-circles') {
    return [
      { label: 'Starting Alignment', breathCue: 'Inhale Up', cue: 'Lift gently without straining neck', direction: 'rotate' },
      { label: 'Circular Rotation', breathCue: 'Exhale Back', cue: 'Draw smooth, wide circular arcs', direction: 'rotate' },
      { label: 'Relaxed Reset', breathCue: 'Steady Breath', cue: 'Release shoulders/ankle cleanly', direction: 'rotate' }
    ][phaseIdx];
  }
  if (animType === 'wall-pushup') {
    return [
      { label: 'Starting Plank at Wall', breathCue: 'Inhale Ready', cue: 'Hands at shoulder height, straight spine', direction: 'horizontal' },
      { label: 'Lower Chest Toward Wall', breathCue: 'Inhale In', cue: 'Bend elbows slowly at 45 degrees', direction: 'horizontal' },
      { label: 'Press Back to Start', breathCue: 'Exhale Push', cue: 'Push evenly through both palms', direction: 'horizontal' }
    ][phaseIdx];
  }
  if (animType === 'chair-squat') {
    return [
      { label: 'Seated Ready Stance', breathCue: 'Inhale Prep', cue: 'Feet hip-width apart under knees', direction: 'vertical' },
      { label: 'Rise Through Heels', breathCue: 'Exhale Stand', cue: 'Hinge slightly forward, stand tall', direction: 'vertical' },
      { label: 'Controlled Sit Back', breathCue: 'Inhale Lower', cue: 'Lower slowly back onto chair seat', direction: 'vertical' }
    ][phaseIdx];
  }
  if (animType === 'band-pull' || animType === 'side-step') {
    return [
      { label: 'Centered Ready Position', breathCue: 'Inhale Ready', cue: 'Neutral posture, light core brace', direction: 'horizontal' },
      { label: 'Lateral Expansion', breathCue: 'Exhale Open', cue: 'Move evenly left & right with control', direction: 'horizontal' },
      { label: 'Controlled Center Return', breathCue: 'Inhale Return', cue: 'Avoid snapping back rapidly', direction: 'horizontal' }
    ][phaseIdx];
  }
  if (animType.includes('stretch') || animType.includes('balance') || animType === 'tandem-stance') {
    return [
      { label: 'Supported Setup', breathCue: 'Inhale Tall', cue: 'Find stable support before starting', direction: 'vertical' },
      { label: 'Gentle Hold Phase', breathCue: 'Breathe Evenly', cue: 'Never hold your breath during hold', direction: 'vertical' },
      { label: 'Smooth Release', breathCue: 'Exhale Relax', cue: 'Lower gently and switch sides', direction: 'vertical' }
    ][phaseIdx];
  }
  return defaults[phaseIdx];
}

/**
 * Clean, high-craft biomechanical SVG demonstrator with per-exercise motion paths.
 */
function BiomechanicalFigure({ animType, animateMotion }) {
  const transitionLoop = {
    duration: animType === 'breathing' ? 6 : 2.6,
    repeat: Infinity,
    ease: 'easeInOut'
  };

  // Breathing / Relaxation concentric lung/diaphragm visualization
  if (animType === 'breathing' || animType === 'pmr-relax') {
    return (
      <svg viewBox="0 0 240 200" className="w-56 h-44 relative z-10" role="img" aria-label="Breathing and relaxation animation">
        {/* Soft Aura Rings */}
        <motion.circle
          cx="120"
          cy="95"
          r="52"
          fill="#ccfbf1"
          opacity="0.45"
          animate={animateMotion ? { r: [46, 74, 46], opacity: [0.3, 0.65, 0.3] } : { r: 52 }}
          transition={transitionLoop}
        />
        <motion.circle
          cx="120"
          cy="95"
          r="34"
          fill="#99f6e4"
          opacity="0.6"
          animate={animateMotion ? { r: [32, 54, 32] } : { r: 34 }}
          transition={transitionLoop}
        />
        {/* Seated Calm Silhouette */}
        <circle cx="120" cy="52" r="14" fill="#0f172a" />
        <motion.path
          d="M 96 105 C 96 80, 144 80, 144 105 L 148 135 L 92 135 Z"
          fill="#0284c7"
          animate={animateMotion ? { scaleX: [1, 1.09, 1], scaleY: [1, 1.04, 1] } : {}}
          style={{ transformOrigin: '120px 110px' }}
          transition={transitionLoop}
        />
        {/* Seated Crossed Legs / Chair Base */}
        <path d="M 80 142 Q 120 128 160 142 Q 120 156 80 142 Z" fill="#0d9488" />
        {/* Breathing Arrows */}
        <motion.path
          d="M 75 95 L 60 95 M 165 95 L 180 95"
          stroke="#0284c7"
          strokeWidth="3"
          strokeLinecap="round"
          animate={animateMotion ? { opacity: [0.2, 1, 0.2], x: [0, -4, 0] } : {}}
          transition={transitionLoop}
        />
      </svg>
    );
  }

  // Wall Push-up / Wall Calf Stretch (with Wall on right side)
  if (animType === 'wall-pushup' || animType === 'calf-stretch') {
    const isPushup = animType === 'wall-pushup';
    return (
      <svg viewBox="0 0 240 200" className="w-56 h-44 relative z-10" role="img" aria-label="Wall supported exercise animation">
        {/* Wall */}
        <rect x="178" y="20" width="12" height="155" rx="3" fill="#cbd5e1" />
        <line x1="40" y1="175" x2="195" y2="175" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />

        {/* Animated Leaning Body */}
        <motion.g
          style={{ transformOrigin: '92px 173px' }}
          animate={
            animateMotion
              ? { rotate: isPushup ? [14, 26, 14] : [10, 18, 10] }
              : { rotate: 14 }
          }
          transition={transitionLoop}
        >
          {/* Legs & Torso */}
          <line x1="92" y1="173" x2="92" y2="62" stroke="#0f172a" strokeWidth="10" strokeLinecap="round" />
          {/* Head */}
          <circle cx="92" cy="42" r="13" fill="#0284c7" />
          {/* Reaching Arms to Wall */}
          <line x1="92" y1="74" x2="152" y2="74" stroke="#0d9488" strokeWidth="8" strokeLinecap="round" />
        </motion.g>

        {/* Movement Guide Arrow */}
        <motion.path
          d="M 128 32 L 154 32 M 148 26 L 154 32 L 148 38"
          fill="none"
          stroke="#0284c7"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={animateMotion ? { x: [0, 8, 0] } : {}}
          transition={transitionLoop}
        />
      </svg>
    );
  }

  // Chair Squat / Seated Exercises (Hamstring Stretch / Ankle Circles)
  if (animType === 'chair-squat' || animType === 'hamstring-stretch' || animType === 'ankle-circles') {
    return (
      <svg viewBox="0 0 240 200" className="w-56 h-44 relative z-10" role="img" aria-label="Chair supported exercise animation">
        {/* Floor */}
        <line x1="30" y1="175" x2="210" y2="175" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
        {/* Sturdy Chair */}
        <path d="M 65 75 L 65 175 M 65 125 L 115 125 L 115 175" fill="none" stroke="#64748b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />

        {animType === 'chair-squat' ? (
          <motion.g
            animate={animateMotion ? { y: [0, -34, 0] } : { y: 0 }}
            transition={transitionLoop}
          >
            <circle cx="115" cy="48" r="13" fill="#0284c7" />
            {/* Torso */}
            <motion.line
              x1="115"
              y1="64"
              x2="105"
              y2="115"
              stroke="#0f172a"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* Arms forward counterbalance */}
            <line x1="113" y1="74" x2="152" y2="78" stroke="#0d9488" strokeWidth="7" strokeLinecap="round" />
            {/* Thigh & Shin */}
            <motion.path
              d="M 105 115 L 138 122 L 138 172"
              fill="none"
              stroke="#0f172a"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={animateMotion ? { d: ['M 105 115 L 138 122 L 138 172', 'M 105 115 L 122 145 L 138 206', 'M 105 115 L 138 122 L 138 172'] } : {}}
              transition={transitionLoop}
            />
          </motion.g>
        ) : (
          <g>
            {/* Seated Posture */}
            <circle cx="95" cy="48" r="13" fill="#0284c7" />
            <motion.line
              x1="95"
              y1="64"
              x2="95"
              y2="116"
              stroke="#0f172a"
              strokeWidth="10"
              strokeLinecap="round"
              animate={animateMotion && animType === 'hamstring-stretch' ? { x1: [95, 118, 95] } : {}}
              transition={transitionLoop}
            />
            {/* Extended Leg */}
            <line x1="95" y1="116" x2="165" y2="145" stroke="#0f172a" strokeWidth="9" strokeLinecap="round" />
            {/* Animated Ankle Rotation Ring */}
            {animType === 'ankle-circles' && (
              <motion.circle
                cx="173"
                cy="148"
                r="14"
                fill="none"
                stroke="#0d9488"
                strokeWidth="3"
                strokeDasharray="6 4"
                animate={animateMotion ? { rotate: 360 } : {}}
                style={{ transformOrigin: '173px 148px' }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              />
            )}
          </g>
        )}
      </svg>
    );
  }

  // Cycling Animation
  if (animType === 'cycling') {
    return (
      <svg viewBox="0 0 240 200" className="w-56 h-44 relative z-10" role="img" aria-label="Stationary cycling animation">
        <line x1="30" y1="175" x2="210" y2="175" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
        {/* Bike Frame */}
        <path d="M 80 120 L 130 140 L 160 75 M 75 115 L 90 115" fill="none" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
        {/* Spinning Flywheel */}
        <motion.g
          style={{ transformOrigin: '130px 140px' }}
          animate={animateMotion ? { rotate: 360 } : {}}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="130" cy="140" r="24" fill="none" stroke="#0284c7" strokeWidth="5" />
          <line x1="130" y1="116" x2="130" y2="164" stroke="#0d9488" strokeWidth="3" />
          <line x1="106" y1="140" x2="154" y2="140" stroke="#0d9488" strokeWidth="3" />
        </motion.g>
        {/* Rider Head & Torso */}
        <circle cx="102" cy="46" r="13" fill="#0284c7" />
        <line x1="98" y1="60" x2="85" y2="112" stroke="#0f172a" strokeWidth="10" strokeLinecap="round" />
        <line x1="98" y1="68" x2="152" y2="75" stroke="#0d9488" strokeWidth="7" strokeLinecap="round" />
      </svg>
    );
  }

  // Default Standing / Marching / Walking / Arms / Balance Animations
  const isArmFocus = animType === 'shoulder-rolls' || animType === 'band-pull' || animType === 'shoulder-stretch';
  const isBalance = animType === 'single-leg-balance' || animType === 'tandem-stance';
  const isSideStep = animType === 'side-step';

  return (
    <svg viewBox="0 0 240 200" className="w-56 h-44 relative z-10" role="img" aria-label={`${animType} exercise animation`}>
      {/* Ground Line */}
      <line x1="35" y1="176" x2="205" y2="176" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />

      {/* Optional Chair Support beside person for Balance */}
      {isBalance && (
        <path d="M 55 82 L 55 175 M 55 128 L 80 128 L 80 175" fill="none" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
      )}

      {/* Torso & Head */}
      <motion.g
        animate={
          animateMotion
            ? isSideStep
              ? { x: [-16, 16, -16] }
              : { y: [0, -3, 0] }
            : {}
        }
        transition={transitionLoop}
      >
        <circle cx="120" cy="38" r="13" fill="#0284c7" />
        <line x1="120" y1="53" x2="120" y2="112" stroke="#0f172a" strokeWidth="11" strokeLinecap="round" />

        {/* Arms */}
        {isArmFocus ? (
          <>
            <motion.line
              x1="120"
              y1="66"
              x2="82"
              y2="78"
              stroke="#0d9488"
              strokeWidth="8"
              strokeLinecap="round"
              animate={
                animateMotion
                  ? animType === 'band-pull'
                    ? { x2: [106, 72, 106], y2: [70, 66, 70] }
                    : animType === 'shoulder-stretch'
                    ? { x2: [85, 146, 85], y2: [75, 68, 75] }
                    : { y1: [66, 56, 66], y2: [88, 74, 88] }
                  : {}
              }
              transition={transitionLoop}
            />
            <motion.line
              x1="120"
              y1="66"
              x2="158"
              y2="78"
              stroke="#0d9488"
              strokeWidth="8"
              strokeLinecap="round"
              animate={
                animateMotion
                  ? animType === 'band-pull'
                    ? { x2: [134, 168, 134], y2: [70, 66, 70] }
                    : { y1: [66, 56, 66], y2: [88, 74, 88] }
                  : {}
              }
              transition={transitionLoop}
            />
            {animType === 'band-pull' && (
              <motion.line
                x1="106"
                y1="70"
                x2="134"
                y2="70"
                stroke="#f59e0b"
                strokeWidth="4"
                animate={animateMotion ? { x1: [106, 72, 106], x2: [134, 168, 134] } : {}}
                transition={transitionLoop}
              />
            )}
          </>
        ) : (
          <>
            <motion.line
              x1="120"
              y1="66"
              x2={isBalance ? '60' : '92'}
              y2={isBalance ? '94' : '102'}
              stroke="#0d9488"
              strokeWidth="7"
              strokeLinecap="round"
              animate={animateMotion && !isBalance ? { x2: [92, 102, 85, 92], y2: [102, 86, 104, 102] } : {}}
              transition={transitionLoop}
            />
            <motion.line
              x1="120"
              y1="66"
              x2="148"
              y2="102"
              stroke="#0d9488"
              strokeWidth="7"
              strokeLinecap="round"
              animate={animateMotion && !isBalance ? { x2: [148, 138, 155, 148], y2: [102, 104, 86, 102] } : {}}
              transition={transitionLoop}
            />
          </>
        )}

        {/* Legs */}
        <motion.path
          d="M 115 112 L 106 144 L 106 173"
          fill="none"
          stroke="#0f172a"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={
            animateMotion && (animType === 'marching' || animType === 'brisk-walk')
              ? { d: ['M 115 112 L 106 144 L 106 173', 'M 115 112 L 94 128 L 102 152', 'M 115 112 L 106 144 L 106 173'] }
              : {}
          }
          transition={transitionLoop}
        />
        <motion.path
          d="M 125 112 L 134 144 L 134 173"
          fill="none"
          stroke="#0f172a"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={
            animateMotion
              ? isBalance
                ? { d: ['M 125 112 L 134 144 L 134 173', 'M 125 112 L 144 134 L 136 154', 'M 125 112 L 134 144 L 134 173'] }
                : animType === 'marching' || animType === 'brisk-walk'
                ? { d: ['M 125 112 L 146 128 L 138 152', 'M 125 112 L 134 144 L 134 173', 'M 125 112 L 146 128 L 138 152'] }
                : {}
              : {}
          }
          transition={transitionLoop}
        />
      </motion.g>
    </svg>
  );
}
