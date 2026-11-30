import React from 'react';
import { Link } from '@inertiajs/react';

export default function Footer() {
    return (
        <footer className="mt-auto bg-[#0D0D0D] text-[#EAFFD0] py-16 border-t border-[#EAFFD0]/15">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
                {/* Brand Manifesto */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <picture className="flex items-center">
                            <source srcSet="/assets/logo/kode-logo.webp" type="image/webp" />
                            <img
                                src="/assets/logo/kode-logo.png"
                                alt="StudioKode Logo"
                                className="h-8 sm:h-9 w-auto object-contain flex-shrink-0"
                                width="1024"
                                height="409"
                                loading="lazy"
                            />
                        </picture>
                    </div>
                    <p className="text-sm text-[#EAFFD0]/70 leading-relaxed font-light">
                        Landscape architecture and botanical sanctuaries balancing living topography, tactile materiality, and ecological permanence.
                    </p>
                </div>

                {/* Navigation */}
                <div>
                    <h4 className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold mb-4">
                        Navigation
                    </h4>
                    <ul className="space-y-2.5 text-sm text-[#EAFFD0]/75 font-light">
                        <li>
                            <Link href="/" className="hover:text-[#B0E454] transition-colors duration-300 ease-out rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]">Home</Link>
                        </li>
                        <li>
                            <Link href="/projects" className="hover:text-[#B0E454] transition-colors duration-300 ease-out rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]">Portfolio</Link>
                        </li>
                        <li>
                            <Link href="/studio" className="hover:text-[#B0E454] transition-colors duration-300 ease-out rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]">Studio Philosophy</Link>
                        </li>
                    </ul>
                </div>

                {/* Ateliers */}
                <div>
                    <h4 className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold mb-4">
                        Ateliers
                    </h4>
                    <div className="text-sm text-[#EAFFD0]/75 font-light leading-relaxed space-y-1">
                        <span className="block">Kyoto: Kamigamo Sanctuary</span>
                        <span className="block">Z&uuml;rich: Seestrasse 142</span>
                        <span className="block">Melbourne: Flinders Lane</span>
                    </div>
                </div>

                {/* Consultations */}
                <div>
                    <h4 className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold mb-4">
                        Consultations
                    </h4>
                    <p className="text-sm text-[#EAFFD0]/70 font-light leading-relaxed mb-4">
                        Consultations by private appointment for architectural estates and residences.
                    </p>
                    <Link
                        href="/contact"
                        className="inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-full border border-[#B0E454]/40 text-xs uppercase tracking-wider font-semibold text-[#EAFFD0] bg-[#224F10] hover:bg-[#B0E454] hover:border-[#B0E454] hover:text-[#0D0D0D] active:scale-[0.98] transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                    >
                        Initiate Consultation
                    </Link>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-[#EAFFD0]/10 flex flex-col md:flex-row items-center justify-between text-xs text-[#EAFFD0]/65 font-light">
                <p>&copy; {new Date().getFullYear()} StudioKode Landscape Architecture. All rights reserved.</p>
                <p className="mt-2 md:mt-0">Botanical Architecture &amp; Spatial Ecology</p>
            </div>
        </footer>
    );
}
