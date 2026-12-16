import React from 'react';
import { Link } from '@inertiajs/react';
import { Instagram, Mail, Phone } from 'lucide-react';

export default function Footer() {
    const linkClass =
        'inline-block py-1 text-sm text-[#EAFFD0]/75 hover:text-[#B0E454] transition-colors duration-300 ease-out rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]';

    const socialClass =
        'min-h-[44px] min-w-[44px] w-11 h-11 rounded-full bg-[#EAFFD0] text-[#0D0D0D] hover:bg-[#B0E454] inline-flex items-center justify-center transition-all duration-300 ease-out active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]';

    return (
        <footer className="mt-auto bg-[#0D0D0D] text-[#EAFFD0] border-t border-[#EAFFD0]/15 overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 pt-16 sm:pt-20 pb-0">
                    {/* Top Columns (Matched to Reference Layout) */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
                        {/* Studio */}
                        <div>
                            <h4 className="text-sm font-semibold text-[#EAFFD0] mb-4">
                                Studio
                            </h4>
                            <ul className="space-y-1.5 font-light">
                                <li>
                                    <Link href="/" className={linkClass}>Home</Link>
                                </li>
                                <li>
                                    <Link href="/studio" className={linkClass}>About Us</Link>
                                </li>
                                <li>
                                    <Link href="/studio" className={linkClass}>Philosophy</Link>
                                </li>
                                <li>
                                    <Link href="/contact" className={linkClass}>Contact</Link>
                                </li>
                            </ul>
                        </div>

                        {/* Portfolio */}
                        <div>
                            <h4 className="text-sm font-semibold text-[#EAFFD0] mb-4">
                                Portfolio
                            </h4>
                            <ul className="space-y-1.5 font-light">
                                <li>
                                    <Link href="/projects" className={linkClass}>All Works</Link>
                                </li>
                                <li>
                                    <Link href="/projects?category=design" className={linkClass}>Project Design</Link>
                                </li>
                                <li>
                                    <Link href="/projects?category=construction" className={linkClass}>Project Construction</Link>
                                </li>
                            </ul>
                        </div>

                        {/* Practice */}
                        <div>
                            <h4 className="text-sm font-semibold text-[#EAFFD0] mb-4">
                                Practice
                            </h4>
                            <ul className="space-y-1.5 font-light">
                                <li>
                                    <Link href="/studio" className={linkClass}>Design &amp; Build</Link>
                                </li>
                                <li>
                                    <Link href="/studio" className={linkClass}>Concept to Creation</Link>
                                </li>
                                <li>
                                    <Link href="/contact" className={linkClass}>Consultation</Link>
                                </li>
                            </ul>
                        </div>

                        {/* Contact */}
                        <div>
                            <h4 className="text-sm font-semibold text-[#EAFFD0] mb-4">
                                Contact
                            </h4>
                            <ul className="space-y-1.5 font-light">
                                <li>
                                    <a
                                        href="mailto:kodelandscapestudio@gmail.com"
                                        className={`${linkClass} break-all sm:break-normal`}
                                    >
                                        kodelandscapestudio@gmail.com
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="https://wa.me/6282188336577"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={linkClass}
                                    >
                                        082188336577 (Fransisco Richardo)
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="https://instagram.com/kodelandscape"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={linkClass}
                                    >
                                        @kodelandscape
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Hairline Divider + Address, Copyright & Social Circles */}
                    <div className="mt-14 pt-8 border-t border-[#EAFFD0]/20 flex flex-col md:flex-row md:items-start justify-between gap-6">
                        <div className="space-y-4 text-sm text-[#EAFFD0]/85 font-normal max-w-lg">
                            <p className="leading-relaxed">
                                KODE LANDSCAPE STUDIO, Jl. Tanah Lot, Pandak Gede, Kec. Kediri, Kabupaten Tabanan, Bali 82121, Indonesia.
                            </p>
                            <p className="text-xs sm:text-sm text-[#EAFFD0]/75">
                                &copy; {new Date().getFullYear()} StudioKode. All rights reserved.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                            <a
                                href="https://instagram.com/kodelandscape"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram StudioKode"
                                className={socialClass}
                            >
                                <Instagram className="w-4 h-4" aria-hidden="true" />
                            </a>
                            <a
                                href="https://wa.me/6282188336577"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="WhatsApp StudioKode"
                                className={socialClass}
                            >
                                <Phone className="w-4 h-4" aria-hidden="true" />
                            </a>
                            <a
                                href="mailto:kodelandscapestudio@gmail.com"
                                aria-label="Email StudioKode"
                                className={socialClass}
                            >
                                <Mail className="w-4 h-4" aria-hidden="true" />
                            </a>
                        </div>
                    </div>

                    {/* Bottom Oversized Poppins Bold Brand Watermark (Matched to Reference) */}
                    <div
                        aria-hidden="true"
                        className="w-full overflow-hidden select-none pointer-events-none pt-10 sm:pt-12"
                    >
                        <span
                            style={{ fontFamily: "'Poppins', sans-serif" }}
                            className="block w-full text-center font-bold tracking-[-0.03em] leading-[1.08] pt-2 bg-gradient-to-b from-[#EAFFD0]/25 via-[#EAFFD0]/10 to-transparent bg-clip-text text-transparent text-[15vw] xl:text-[202px] whitespace-nowrap -mb-[0.14em]"
                        >
                            StudioKode
                        </span>
                    </div>
            </div>
        </footer>
    );
}
