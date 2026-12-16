import React from 'react';

export default function Badge({ children, variant = 'neutral', size = 'default', className = '' }) {
    const variants = {
        neutral: 'bg-[#224F10]/15 text-[#EAFFD0]/75 border border-[#EAFFD0]/15',
        foliage: 'bg-[#224F10]/20 text-[#B0E454] border border-[#EAFFD0]/15',
        outline: 'border border-[#EAFFD0]/15 text-[#EAFFD0]/75 bg-[#224F10]/15',
        'outline-light': 'border border-[#EAFFD0]/20 text-[#EAFFD0] bg-[#224F10]/15',
        forest: 'bg-[#224F10] text-[#B0E454] border border-[#B0E454]/40',
        lime: 'bg-[#B0E454]/15 text-[#B0E454] border border-[#B0E454]/40',
    };

    const sizes = {
        default: 'px-3.5 py-1 text-[11px] tracking-widest',
        compact: 'px-2.5 py-0.5 text-[9px] leading-tight tracking-wider',
    };

    return (
        <span
            className={`inline-flex items-center rounded-full uppercase font-medium transition-colors duration-300 ease-out ${
                sizes[size] || sizes.default
            } ${
                variants[variant] || variants.neutral
            } ${className}`}
        >
            {children}
        </span>
    );
}
