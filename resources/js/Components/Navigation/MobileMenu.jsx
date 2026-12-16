import React from 'react';
import { Link } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MobileMenu({ isOpen, onClose, navItems = [], currentUrl = '' }) {
    const pathname = (currentUrl || '').split('?')[0].split('#')[0];

    const currentCategory = (() => {
        if (!currentUrl) return null;
        const [rawPath, rawSearch] = currentUrl.split('?');
        const path = rawPath.split('#')[0];
        if (path !== '/projects') return null;
        const search = (rawSearch || '').split('#')[0];
        if (!search) return 'all';
        const params = new URLSearchParams(search);
        const cat = (params.get('category') || '').toLowerCase().trim();
        if (cat === 'design' || cat === 'project design' || cat === 'project-design') return 'design';
        if (cat === 'construction' || cat === 'project construction' || cat === 'project-construction') return 'construction';
        return 'all';
    })();

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    id="mobile-navigation"
                    aria-label="Mobile Navigation"
                    initial={{ opacity: 0, y: -10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }}
                    className="pointer-events-auto md:hidden w-full max-w-lg mt-2 mx-auto rounded-3xl border border-[#EAFFD0]/15 bg-[#0D0D0D] px-6 py-6 overflow-hidden"
                >
                    <nav className="flex flex-col space-y-2 text-sm font-medium">
                        {navItems.map((item) => {
                            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                            return (
                                <React.Fragment key={item.name}>
                                    <Link
                                        href={item.href}
                                        onClick={onClose}
                                        className={`py-2.5 px-4 min-h-[44px] flex items-center rounded-2xl transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D] ${
                                            active
                                                ? 'text-[#B0E454] font-semibold bg-[#224F10]/20 border border-[#B0E454]/40'
                                                : 'text-[#EAFFD0]/75 hover:text-[#EAFFD0] hover:bg-[#224F10]/15 border border-transparent'
                                        }`}
                                    >
                                        {item.name}
                                    </Link>
                                    {item.name === 'Projects' && (
                                        <div className="pl-4 pr-1 py-1 flex flex-col space-y-1.5">
                                            <Link
                                                href="/projects?category=design"
                                                onClick={onClose}
                                                className={`py-2 px-3.5 min-h-[44px] rounded-xl text-xs transition-all duration-300 ease-out flex items-center justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D] ${
                                                    currentCategory === 'design'
                                                        ? 'text-[#B0E454] font-semibold bg-[#224F10]/20 border border-[#B0E454]/40'
                                                        : 'text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/15 border border-transparent'
                                                }`}
                                            >
                                                <span>Project Design</span>
                                                <span className="text-[10px] uppercase tracking-wider text-[#B0E454]">Concept</span>
                                            </Link>
                                            <Link
                                                href="/projects?category=construction"
                                                onClick={onClose}
                                                className={`py-2 px-3.5 min-h-[44px] rounded-xl text-xs transition-all duration-300 ease-out flex items-center justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D] ${
                                                    currentCategory === 'construction'
                                                        ? 'text-[#B0E454] font-semibold bg-[#224F10]/20 border border-[#B0E454]/40'
                                                        : 'text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/15 border border-transparent'
                                                }`}
                                            >
                                                <span>Project Construction</span>
                                                <span className="text-[10px] uppercase tracking-wider text-[#B0E454]">Build</span>
                                            </Link>
                                        </div>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </nav>

                    <div className="mt-6 pt-5 border-t border-[#EAFFD0]/15 flex flex-col space-y-3">
                        <span className="text-xs text-[#EAFFD0]/65 font-light text-center">
                            Kode Landscape Studio &middot; Bali, Indonesia
                        </span>
                        <Link
                            href="/contact"
                            onClick={onClose}
                            className="w-full text-center min-h-[44px] flex items-center justify-center py-3 px-6 rounded-full bg-[#224F10] text-[#EAFFD0] border border-[#B0E454]/40 font-semibold text-xs sm:text-sm hover:bg-[#B0E454] hover:text-[#0D0D0D] hover:border-[#B0E454] transition-all duration-300 ease-out active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]"
                        >
                            Consultation
                        </Link>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
