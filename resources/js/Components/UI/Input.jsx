import React from 'react';

export default function Input({
    label,
    error,
    id,
    name,
    type = 'text',
    multiline = false,
    rows = 4,
    required = false,
    className = '',
    ...props
}) {
    const inputId = id || name;
    const baseClasses = `w-full px-4 py-2.5 min-h-[44px] rounded-2xl bg-[#224F10]/15 border text-[#EAFFD0] text-sm focus:outline-none transition-all duration-300 ease-out placeholder:text-[#EAFFD0]/65 ${
        error
            ? 'border-[#B0E454] focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454]/50'
            : 'border-[#EAFFD0]/15 focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454]/50'
    } ${className}`;

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={inputId}
                    className="block text-xs uppercase tracking-wider font-medium text-[#EAFFD0]/75 mb-2"
                >
                    {label}
                    {required && <span className="text-[#B0E454] ml-1">*</span>}
                </label>
            )}

            {multiline || type === 'textarea' ? (
                <textarea
                    id={inputId}
                    name={name}
                    rows={rows}
                    required={required}
                    className={baseClasses}
                    {...props}
                />
            ) : (
                <input
                    id={inputId}
                    name={name}
                    type={type}
                    required={required}
                    className={baseClasses}
                    {...props}
                />
            )}

            {error && (
                <p role="alert" className="mt-1.5 text-xs text-[#B0E454] font-medium">
                    {error}
                </p>
            )}
        </div>
    );
}
