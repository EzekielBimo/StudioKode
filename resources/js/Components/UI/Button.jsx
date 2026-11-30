import React from 'react';
import { Link } from '@inertiajs/react';

export default function Button({
    children,
    variant = 'primary',
    size = 'md',
    href,
    className = '',
    disabled = false,
    type = 'button',
    ...props
}) {
    const base = 'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none';

    const variants = {
        primary: 'bg-[#224F10] hover:bg-[#B0E454] text-[#EAFFD0] hover:text-[#0D0D0D] border border-[#B0E454]/40 hover:border-[#B0E454]',
        secondary: 'bg-[#224F10]/20 hover:bg-[#224F10]/40 text-[#EAFFD0] border border-[#EAFFD0]/15 hover:border-[#B0E454]/40',
        outline: 'border border-[#B0E454]/40 hover:border-[#B0E454] text-[#B0E454] hover:text-[#0D0D0D] hover:bg-[#B0E454]',
        'outline-light': 'border border-[#EAFFD0]/20 text-[#EAFFD0] hover:text-[#B0E454] hover:bg-[#224F10]/20 hover:border-[#B0E454]/40',
        ghost: 'text-[#EAFFD0]/75 hover:text-[#EAFFD0] hover:bg-[#224F10]/20',
    };

    const sizes = {
        sm: 'px-3.5 py-1.5 min-h-[44px] text-xs tracking-widest uppercase',
        md: 'px-5 py-2.5 min-h-[44px] text-xs sm:text-sm tracking-widest uppercase',
        lg: 'px-7 py-3.5 min-h-[48px] text-sm tracking-widest uppercase',
    };

    const combinedClasses = `${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;

    if (href) {
        return (
            <Link href={href} className={combinedClasses} {...props}>
                {children}
            </Link>
        );
    }

    return (
        <button
            type={type}
            disabled={disabled}
            className={combinedClasses}
            {...props}
        >
            {children}
        </button>
    );
}
