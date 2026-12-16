import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({
    show,
    isOpen,
    onClose,
    children,
    title,
    maxWidth = 'max-w-5xl',
}) {
    const isModalOpen = show ?? isOpen;

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        if (isModalOpen) {
            document.body.style.overflow = 'hidden';
            window.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.body.style.overflow = 'unset';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isModalOpen, onClose]);

    return (
        <AnimatePresence>
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0D0D0D]/90 backdrop-blur-md"
                    onClick={onClose}
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className={`relative w-full ${maxWidth} rounded-3xl bg-[#0D0D0D] text-[#EAFFD0] overflow-hidden border border-[#EAFFD0]/15`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header bar */}
                        <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-[#EAFFD0]/15">
                            {title ? (
                                <h3 className="font-serif text-xl sm:text-2xl tracking-tight text-[#EAFFD0] truncate pr-4">
                                    {title}
                                </h3>
                            ) : (
                                <div />
                            )}
                            <button
                                type="button"
                                onClick={onClose}
                                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/20 border border-transparent hover:border-[#EAFFD0]/15 rounded-full transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]"
                                aria-label="Close modal"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 sm:p-8">{children}</div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
