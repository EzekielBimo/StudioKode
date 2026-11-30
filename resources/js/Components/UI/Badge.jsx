import React from 'react';

export default function Badge({ children, variant = 'neutral', className = '' }) {
    const variants = {
        neutral: 'bg-[#224F10]/15 text-[#EAFFD0]/75 border border-[#EAFFD0]/15',
        foliage: 'bg-[#224F10]/20 text-[#B0E454] border border-[#EAFFD0]/15',
        outline: 'border border-[#EAFFD0]/15 text-[#EAFFD0]/75 hover:text-[#B0E454] bg-[#224F10]/15',
        'outline-light': 'border border-[#EAFFD0]/20 text-[#EAFFD0] bg-[#224F10]/15',
        forest: 'bg-[#224F10] text-[#B0E454] border border-[#B0E454]/40',
        lime: 'bg-[#B0E454]/15 text-[#B0E454] border border-[#B0E454]/40',
    };

    return (
        <span
            className={`inline-flex items-center px-3.5 py-1 rounded-full text-[11px] uppercase tracking-widest font-medium transition-colors duration-300 ease-out ${
                variants[variant] || variants.neutral
            } ${className}`}
        >
            {children}
        </span>
    );
}
