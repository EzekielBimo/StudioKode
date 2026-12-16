import React, { useState } from 'react';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Lock, Mail, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowLeft, Shield } from 'lucide-react';
import { id } from '../../../lib/id';

export default function Login() {
    const { flash } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        clearErrors();
        post('/admin/login', {
            preserveScroll: true,
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen bg-[#0D0D0D] text-[#EAFFD0] flex flex-col justify-center items-center px-4 py-12 sm:px-6 lg:px-8 selection:bg-[#224F10] selection:text-[#EAFFD0]">
            <Head title={`${id.auth.title} | ${id.brand.name}`} />

            {/* Back to public site header button */}
            <div className="w-full max-w-md mb-6 flex justify-between items-center gap-3">
                <Link
                    href="/"
                    className="inline-flex items-center px-4 py-2 min-h-[44px] rounded-full border border-[#EAFFD0]/15 hover:border-[#B0E454]/40 bg-[#224F10]/15 text-xs uppercase tracking-widest text-[#EAFFD0]/70 hover:text-[#B0E454] font-medium transition-all duration-300 ease-out group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                >
                    <ArrowLeft className="w-3.5 h-3.5 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                    {id.auth.back_to_site}
                </Link>
                <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full border border-[#EAFFD0]/15 bg-[#224F10]/15 text-xs text-[#EAFFD0]/70">
                    <Shield className="w-3.5 h-3.5 text-[#B0E454]" />
                    <span className="text-[10px] uppercase tracking-wider font-semibold">SSL Terproteksi</span>
                </div>
            </div>

            {/* Login Card with Framer Motion Entrance */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
                className="w-full max-w-md bg-[#224F10]/15 border border-[#EAFFD0]/15 p-8 sm:p-10 relative rounded-3xl"
            >
                {/* Brand Header */}
                <div className="text-center mb-8">
                    <Link
                        href="/"
                        className="inline-block group mb-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                    >
                        <picture className="block">
                            <source srcSet="/assets/logo/kode-logo-mark.webp" type="image/webp" />
                            <img
                                src="/assets/logo/kode-logo-mark.png"
                                alt={id.brand.name}
                                className="h-24 sm:h-28 w-auto object-contain mx-auto transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                                width="320"
                                height="435"
                            />
                        </picture>
                        <span className="sr-only">{id.brand.name}</span>
                        <span className="sr-only">{id.brand.tagline}</span>
                    </Link>
                    <div className="w-12 h-px bg-[#B0E454]/40 mx-auto my-3" />
                    <h1 className="font-serif text-xl sm:text-2xl text-[#EAFFD0] font-medium">
                        {id.auth.heading}
                    </h1>
                    <p className="mt-2 text-xs text-[#EAFFD0]/70 leading-relaxed font-light">
                        {id.auth.subtitle}
                    </p>
                </div>

                {/* Session Flash Alert (Error) */}
                {flash?.error && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 p-3.5 bg-[#0D0D0D] border border-[#EAFFD0]/20 text-[#EAFFD0] text-xs flex items-start gap-2.5 rounded-2xl"
                        role="alert"
                    >
                        <AlertCircle className="w-4 h-4 text-[#B0E454] shrink-0 mt-0.5" />
                        <span className="font-medium">
                            <span className="font-semibold text-[#B0E454] mr-1">{id.flash.error}:</span>
                            {flash.error}
                        </span>
                    </motion.div>
                )}

                {/* Session Flash Alert (Success / Logged out) */}
                {flash?.success && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 p-3.5 bg-[#224F10]/20 border border-[#B0E454]/40 text-[#EAFFD0] text-xs flex items-start gap-2.5 rounded-2xl"
                        role="status"
                    >
                        <CheckCircle2 className="w-4 h-4 text-[#B0E454] shrink-0 mt-0.5" />
                        <span className="font-medium">{flash.success}</span>
                    </motion.div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    {/* Email Field */}
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-xs uppercase tracking-wider font-medium text-[#EAFFD0]/75 mb-1.5"
                        >
                            {id.auth.email_label} <span className="text-[#B0E454]">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#EAFFD0]/65">
                                <Mail className="w-4 h-4" />
                            </div>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                autoComplete="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder={id.auth.email_placeholder}
                                aria-invalid={errors.email ? 'true' : 'false'}
                                aria-describedby={errors.email ? 'email-error' : undefined}
                                className={`w-full pl-11 pr-4 py-2.5 min-h-[44px] bg-[#224F10]/15 border text-sm text-[#EAFFD0] transition-all duration-300 ease-out placeholder:text-[#EAFFD0]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] rounded-2xl ${
                                    errors.email
                                        ? 'border-[#B0E454] focus:border-[#B0E454]'
                                        : 'border-[#EAFFD0]/15 focus:border-[#B0E454]'
                                }`}
                            />
                        </div>
                        {errors.email && (
                            <p id="email-error" className="mt-1.5 text-xs text-[#B0E454] font-medium flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{errors.email}</span>
                            </p>
                        )}
                    </div>

                    {/* Password Field */}
                    <div>
                        <label
                            htmlFor="password"
                            className="block text-xs uppercase tracking-wider font-medium text-[#EAFFD0]/75 mb-1.5"
                        >
                            {id.auth.password_label} <span className="text-[#B0E454]">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#EAFFD0]/65">
                                <Lock className="w-4 h-4" />
                            </div>
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                autoComplete="current-password"
                                required
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder={id.auth.password_placeholder}
                                aria-invalid={errors.password ? 'true' : 'false'}
                                aria-describedby={errors.password ? 'password-error' : undefined}
                                className={`w-full pl-11 pr-12 py-2.5 min-h-[44px] bg-[#224F10]/15 border text-sm text-[#EAFFD0] transition-all duration-300 ease-out placeholder:text-[#EAFFD0]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] rounded-2xl ${
                                    errors.password
                                        ? 'border-[#B0E454] focus:border-[#B0E454]'
                                        : 'border-[#EAFFD0]/15 focus:border-[#B0E454]'
                                }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-[#EAFFD0]/70 hover:text-[#B0E454] hover:bg-[#224F10]/20 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                aria-label={showPassword ? id.auth.toggle_hide_password : id.auth.toggle_show_password}
                            >
                                {showPassword ? (
                                    <EyeOff className="w-4 h-4" />
                                ) : (
                                    <Eye className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                        {errors.password && (
                            <p id="password-error" className="mt-1.5 text-xs text-[#B0E454] font-medium flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{errors.password}</span>
                            </p>
                        )}
                    </div>

                    {/* Remember Me Toggle */}
                    <div className="flex items-center justify-between pt-1">
                        <label htmlFor="remember" className="flex items-center min-h-[44px] cursor-pointer select-none">
                            <input
                                id="remember"
                                type="checkbox"
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="peer sr-only"
                            />
                            <span className="w-4 h-4 rounded-md border border-[#EAFFD0]/20 bg-[#0D0D0D] flex items-center justify-center transition-all duration-300 ease-out peer-checked:bg-[#224F10] peer-checked:border-[#B0E454] peer-focus-visible:ring-2 peer-focus-visible:ring-[#B0E454]">
                                {data.remember && (
                                    <svg className="w-3 h-3 text-[#EAFFD0]" viewBox="0 0 12 12" fill="none">
                                        <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                )}
                            </span>
                            <span className="ml-2.5 text-xs text-[#EAFFD0]/75 font-normal">
                                {id.auth.remember_me}
                            </span>
                        </label>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full inline-flex items-center justify-center bg-[#224F10] border border-[#B0E454]/40 text-[#EAFFD0] hover:bg-[#B0E454] hover:text-[#0D0D0D] transition-all duration-300 ease-out py-3.5 px-6 min-h-[46px] text-xs uppercase tracking-widest font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] disabled:opacity-50 disabled:pointer-events-none select-none rounded-full"
                        >
                            {processing ? (
                                <>
                                    <svg
                                        className="animate-spin -ml-1 mr-2.5 h-4 w-4 text-current"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        />
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        />
                                    </svg>
                                    <span>{id.auth.submitting_button}</span>
                                </>
                            ) : (
                                <span>{id.auth.submit_button}</span>
                            )}
                        </button>
                    </div>
                </form>

                {/* Security Footer Notice */}
                <div className="mt-8 pt-6 border-t border-[#EAFFD0]/15 text-center">
                    <p className="text-[11px] text-[#EAFFD0]/65 leading-relaxed font-light">
                        {id.auth.security_notice}
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
