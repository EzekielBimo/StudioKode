import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// In-memory runtime session flag: ensures loading animation plays on fresh site landing / reload,
// but prevents repetitive blocking on client-side Inertia SPA link navigation.
let hasLoadedInSession = false;

export default function LoadingScreen({ onComplete }) {
    // Determine visibility synchronously on initial render pass to prevent 1-frame page flash during hydration.
    const [isVisible, setIsVisible] = useState(() => {
        if (typeof window === 'undefined') return false;
        const isPreview = window.location.search.includes('loader');
        if (hasLoadedInSession && !isPreview) return false;
        return true;
    });

    // Tracks final DOM unmount after AnimatePresence exit transition finishes.
    const [isExited, setIsExited] = useState(!isVisible);
    const [progress, setProgress] = useState(0);
    const [stageIndex, setStageIndex] = useState(0);

    const stages = [
        { label: '01 / READING THE LAND', telemetry: 'KODE LANDSCAPE STUDIO · BALI, INDONESIA' },
        { label: '02 / TRACING BOTANICAL CONTOURS', telemetry: 'TROPICAL DESIGN & BUILD' },
        { label: '03 / SHAPING LIVING TOPOGRAPHY', telemetry: 'ROOTED IN PLACE & NATURE' },
        { label: '04 / SANCTUARY READY', telemetry: 'KODE LANDSCAPE STUDIO' },
    ];

    useEffect(() => {
        if (!isVisible) {
            return;
        }

        const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
            hasLoadedInSession = true;
            setIsVisible(false);
            setIsExited(true);
            if (onComplete) {
                onComplete();
            }
            return;
        }

        const startTime = Date.now();
        const TOTAL_DURATION = 5000; // Total 5.0 seconds loading screen duration
        const STUCK_START = 1600;    // Smooth ramp reaching 80% at 1.6s
        const STUCK_END = 3600;      // Stuck at 80% for 2.0 seconds (1.6s to 3.6s)
        const COMPLETE_TIME = 4500;  // Advance from 80% to 100% by 4.5s (0.9s sprint)

        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;

            if (elapsed >= TOTAL_DURATION) {
                setProgress(100);
                setStageIndex(3);
                clearInterval(interval);
                setIsVisible(false);
                return;
            }

            let nextProgress = 0;
            if (elapsed < STUCK_START) {
                // Phase 1: Smooth organic ramp to 80% (0ms - 1600ms)
                const ratio = elapsed / STUCK_START;
                const eased = 1 - Math.pow(1 - ratio, 2.2);
                nextProgress = Math.min(80, Math.round(80 * eased));
            } else if (elapsed < STUCK_END) {
                // Phase 2: Intentionally paused / stuck at 80% (1600ms - 3600ms)
                nextProgress = 80;
            } else if (elapsed < COMPLETE_TIME) {
                // Phase 3: Resume swiftly from 80% to 100% (3600ms - 4500ms)
                const ratio = (elapsed - STUCK_END) / (COMPLETE_TIME - STUCK_END);
                const eased = Math.pow(ratio, 0.9);
                nextProgress = Math.min(100, Math.round(80 + 20 * eased));
            } else {
                // Phase 4: Savor completion at 100% before exit transition (4500ms - 5000ms)
                nextProgress = 100;
            }

            setProgress((prev) => (prev !== nextProgress ? nextProgress : prev));

            let nextStage = 0;
            if (nextProgress < 28) {
                nextStage = 0;
            } else if (nextProgress < 58) {
                nextStage = 1;
            } else if (nextProgress < 85) {
                nextStage = 2;
            } else {
                nextStage = 3;
            }
            setStageIndex((prev) => (prev !== nextStage ? nextStage : prev));
        }, 25);

        return () => clearInterval(interval);
    }, [isVisible]);

    const handleExitComplete = () => {
        hasLoadedInSession = true;
        setIsExited(true);
        if (onComplete) {
            onComplete();
        }
    };

    if (isExited) {
        return null;
    }

    const currentStage = stages[stageIndex];

    const isComplete = progress >= 100;

    return (
        <AnimatePresence onExitComplete={handleExitComplete}>
            {isVisible && (
                <motion.div
                    key="studiokode-loading-sanctuary"
                    role="status"
                    aria-label="StudioKode Initializing Sanctuary"
                    aria-live="polite"
                    initial={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
                    exit={{
                        clipPath: 'inset(0% 0% 100% 0%)',
                        opacity: 0.96,
                        transition: { duration: 0.78, ease: [0.23, 1, 0.32, 1] },
                    }}
                    style={{ willChange: 'clip-path, opacity' }}
                    className="fixed inset-0 z-50 pointer-events-auto exit:pointer-events-none flex flex-col items-center justify-center bg-[#0D0D0D] text-[#EAFFD0] selection:bg-[#224F10] selection:text-[#EAFFD0] select-none overflow-hidden"
                >
                    {/* Living Topographic Contour Layer (GPU-composited SVG path draw + slow counter-orbital drift) */}
                    <div
                        className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden"
                        aria-hidden="true"
                    >
                        {/* Focused Ambient Forest Canopy Aura behind Emblem */}
                        <motion.div
                            initial={{ opacity: 0, transform: 'scale(0.9)' }}
                            animate={{
                                opacity: isComplete ? [0.28, 0.42] : [0.16, 0.28, 0.16],
                                transform: isComplete
                                    ? ['scale(1)', 'scale(1.16)']
                                    : ['scale(0.94)', 'scale(1.06)', 'scale(0.94)'],
                            }}
                            transition={{
                                duration: isComplete ? 0.45 : 3.4,
                                repeat: isComplete ? 0 : Infinity,
                                ease: [0.77, 0, 0.175, 1],
                            }}
                            className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#224F10]/20 blur-3xl"
                        />

                        {/* Expanding Topographic Pulse Ripple */}
                        <motion.div
                            initial={{ opacity: 0, transform: 'scale(0.85)' }}
                            animate={{
                                opacity: [0, 0.32, 0],
                                transform: ['scale(0.85)', 'scale(1.38)', 'scale(1.55)'],
                            }}
                            transition={{
                                duration: 3.2,
                                repeat: Infinity,
                                ease: [0.23, 1, 0.32, 1],
                            }}
                            className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-[#B0E454]/25"
                        />

                        <motion.svg
                            initial={{ opacity: 0, transform: 'scale(0.93) rotate(-6deg)' }}
                            animate={{
                                opacity: 0.28,
                                transform: ['scale(1) rotate(0deg)', 'scale(1.02) rotate(8deg)', 'scale(1) rotate(0deg)'],
                            }}
                            transition={{
                                opacity: { duration: 1.1, ease: [0.23, 1, 0.32, 1] },
                                transform: { duration: 12, repeat: Infinity, ease: [0.77, 0, 0.175, 1] },
                            }}
                            className="w-[340px] h-[340px] sm:w-[760px] sm:h-[760px] md:w-[1040px] md:h-[1040px] text-[#B0E454]"
                            viewBox="0 0 800 800"
                            fill="none"
                            stroke="currentColor"
                        >
                            {/* Inner Topographic Elevation Contour Rings */}
                            <motion.circle
                                cx="400"
                                cy="400"
                                r="92"
                                strokeWidth="1.2"
                                strokeDasharray="3 5"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 0.55 }}
                                transition={{ duration: 1.1, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
                            />
                            <motion.ellipse
                                cx="400"
                                cy="400"
                                rx="158"
                                ry="136"
                                strokeWidth="1.2"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 0.65 }}
                                transition={{ duration: 1.3, delay: 0.18, ease: [0.23, 1, 0.32, 1] }}
                            />
                            <motion.path
                                d="M 210 400 C 260 290, 350 270, 400 270 C 460 270, 540 300, 590 400 C 550 510, 450 530, 400 530 C 340 530, 250 500, 210 400 Z"
                                strokeWidth="1.4"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 0.72 }}
                                transition={{ duration: 1.5, delay: 0.28, ease: [0.23, 1, 0.32, 1] }}
                            />
                            <motion.path
                                d="M 140 400 C 210 230, 330 210, 400 210 C 490 210, 590 250, 660 400 C 600 570, 480 590, 400 590 C 310 590, 190 550, 140 400 Z"
                                strokeWidth="1.2"
                                strokeDasharray="5 7"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 0.5 }}
                                transition={{ duration: 1.7, delay: 0.38, ease: [0.23, 1, 0.32, 1] }}
                            />
                            <motion.path
                                d="M 70 400 C 150 160, 310 140, 400 140 C 530 140, 650 180, 730 400 C 670 640, 510 660, 400 660 C 270 660, 130 620, 70 400 Z"
                                strokeWidth="1.0"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 0.34 }}
                                transition={{ duration: 1.9, delay: 0.48, ease: [0.23, 1, 0.32, 1] }}
                            />
                        </motion.svg>
                    </div>

                    {/* Architectural Hero Container (lifts cleanly ahead of exit curtain) */}
                    <motion.div
                        exit={{
                            opacity: 0,
                            transform: 'translateY(-28px) scale(0.97)',
                            transition: { duration: 0.42, ease: [0.23, 1, 0.32, 1] },
                        }}
                        className="relative z-10 flex flex-col items-center text-center px-6 max-w-md w-full"
                    >
                        {/* Official Kode Landscape Studio Leaf Emblem with Botanical Bloom + Living Breath */}
                        <motion.div
                            initial={{
                                opacity: 0,
                                clipPath: 'inset(18% 0% 0% 0%)',
                                transform: 'translateY(14px) scale(0.92)',
                            }}
                            animate={{
                                opacity: 1,
                                clipPath: 'inset(0% 0% 0% 0%)',
                                transform: isComplete
                                    ? 'translateY(-4px) scale(1.04)'
                                    : 'translateY(0px) scale(1)',
                            }}
                            transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
                            className="relative mb-9"
                        >
                            {/* Subtle Botanical Float & Sway (keeps emblem alive across 80% calibration pause) */}
                            <motion.div
                                animate={
                                    isComplete
                                        ? { transform: 'translateY(0px) rotate(0deg) scale(1)' }
                                        : {
                                              transform: [
                                                  'translateY(0px) rotate(0deg) scale(1)',
                                                  'translateY(-5px) rotate(1.4deg) scale(1.022)',
                                                  'translateY(1px) rotate(-1deg) scale(0.995)',
                                                  'translateY(0px) rotate(0deg) scale(1)',
                                              ],
                                          }
                                }
                                transition={{
                                    duration: 3.8,
                                    repeat: isComplete ? 0 : Infinity,
                                    ease: [0.77, 0, 0.175, 1],
                                }}
                                style={{ willChange: 'transform' }}
                            >
                                <picture className="relative z-10 block">
                                    <source srcSet="/assets/logo/kode-logo-mark.webp" type="image/webp" />
                                    <img
                                        src="/assets/logo/kode-logo-mark.png"
                                        alt="Kode Landscape Studio Leaf Emblem"
                                        className="h-36 sm:h-44 w-auto object-contain mx-auto"
                                        width="320"
                                        height="435"
                                        loading="eager"
                                    />
                                </picture>
                            </motion.div>
                        </motion.div>

                        {/* Precision Architectural Progress Meter */}
                        <motion.div
                            initial={{ opacity: 0, transform: 'translateY(12px)' }}
                            animate={{ opacity: 1, transform: 'translateY(0px)' }}
                            transition={{ duration: 0.75, delay: 0.22, ease: [0.23, 1, 0.32, 1] }}
                            className="w-full max-w-xs space-y-3"
                        >
                            {/* Hairline Progress Track with Live Leading Pulse */}
                            <div className="relative h-[3px] w-full bg-[#224F10]/20 rounded-full overflow-hidden border border-[#EAFFD0]/15">
                                <motion.div
                                    className="relative h-full bg-gradient-to-r from-[#224F10] via-[#B0E454] to-[#EAFFD0] rounded-full"
                                    initial={{ width: '0%' }}
                                    animate={{ width: `${progress}%` }}
                                    transition={{ ease: [0.23, 1, 0.32, 1], duration: 0.16 }}
                                >
                                    {/* Traveling Specular Highlight along Active Bar */}
                                    <motion.div
                                        aria-hidden="true"
                                        animate={{ transform: ['translateX(-120%)', 'translateX(240%)'] }}
                                        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                                        className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#EAFFD0]/60 to-transparent"
                                    />
                                </motion.div>
                            </div>

                            {/* Masked Phase Transition & Tabular Percentage Readout */}
                            <div className="flex items-center justify-between text-[10px] font-sans tracking-widest text-[#EAFFD0]/70 min-h-[16px]">
                                <div className="overflow-hidden text-left">
                                    <AnimatePresence mode="wait">
                                        <motion.span
                                            key={currentStage.label}
                                            initial={{ opacity: 0, transform: 'translateY(8px)' }}
                                            animate={{ opacity: 1, transform: 'translateY(0px)' }}
                                            exit={{ opacity: 0, transform: 'translateY(-8px)' }}
                                            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                                            className="block text-[#B0E454]"
                                        >
                                            {currentStage.label}
                                        </motion.span>
                                    </AnimatePresence>
                                </div>
                                <span className="text-[#EAFFD0] tabular-nums font-semibold ml-3 shrink-0">
                                    {String(progress).padStart(2, '0')}%
                                </span>
                            </div>

                            {/* Masked Studio Identity Caption */}
                            <div className="overflow-hidden min-h-[16px] pt-1">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={currentStage.telemetry}
                                        initial={{ opacity: 0, transform: 'translateY(6px)' }}
                                        animate={{ opacity: 1, transform: 'translateY(0px)' }}
                                        exit={{ opacity: 0, transform: 'translateY(-6px)' }}
                                        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                                        className="text-[9px] font-sans tracking-[0.22em] text-[#EAFFD0]/65 uppercase text-center"
                                    >
                                        {currentStage.telemetry}
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
