import React from 'react';
import { usePage } from '@inertiajs/react';
import Navbar from '../Components/Navigation/Navbar';
import Footer from '../Components/Navigation/Footer';
import LoadingScreen from '../Components/UI/LoadingScreen';

export default function PublicLayout({ children }) {
    const { flash } = usePage().props;
    const { url } = usePage();
    const pathname = (url || '').split('?')[0].split('#')[0];
    const hasFullBleedHero = pathname === '/' || pathname === '/studio';

    return (
        <div className="min-h-screen flex flex-col bg-[#0D0D0D] text-[#EAFFD0] font-sans selection:bg-[#224F10] selection:text-[#EAFFD0]">
            {/* Initial motion.dev luxury architectural loading entrance */}
            <LoadingScreen />

            <Navbar />

            {flash?.success && (
                <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 mt-20 sm:mt-24">
                    <div
                        role="status"
                        className="bg-[#224F10]/20 text-[#EAFFD0] border border-[#B0E454]/40 rounded-2xl px-6 py-4 text-xs sm:text-sm text-center font-sans tracking-wide"
                    >
                        <span className="font-semibold text-[#B0E454] mr-2">Success:</span>
                        {flash.success}
                    </div>
                </div>
            )}

            {flash?.error && (
                <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 mt-20 sm:mt-24">
                    <div
                        role="alert"
                        className="bg-[#0D0D0D] text-[#EAFFD0] border border-[#EAFFD0]/20 rounded-2xl px-6 py-4 text-xs sm:text-sm text-center font-sans tracking-wide"
                    >
                        <span className="font-semibold text-[#B0E454] mr-2">Error:</span>
                        {flash.error}
                    </div>
                </div>
            )}

            <main className={`flex-1 ${hasFullBleedHero ? '' : 'pt-20 sm:pt-24'}`}>{children}</main>

            <Footer />
        </div>
    );
}
