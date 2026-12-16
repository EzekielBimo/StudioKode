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
                    {/* Top Row: Address, Copyright & Social Circles */}
                    <div className="mb-12 flex flex-col md:flex-row md:items-start justify-between gap-6">
                        <div className="space-y-4 text-sm text-[#EAFFD0]/85 font-normal max-w-lg">
                            <p className="leading-relaxed">
                                KODE LANDSCAPE STUDIO, Jl. Tanah Lot, Pandak Gede, Kec. Kediri, Kabupaten Tabanan, Bali 82121, Indonesia.
                            </p>
                            <p className="text-xs sm:text-sm text-[#EAFFD0]/75">
                                &copy; {new Date().getFullYear()} KodeLandscape. All rights reserved.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                            <a
                                href="https://instagram.com/kodelandscape"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram KodeLandscape"
                                className={socialClass}
                            >
                                <Instagram className="w-4 h-4" aria-hidden="true" />
                            </a>
                            <a
                                href="https://wa.me/6282188336577"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="WhatsApp KodeLandscape"
                                className={socialClass}
                            >
                                <Phone className="w-4 h-4" aria-hidden="true" />
                            </a>
                            <a
                                href="mailto:kodelandscapestudio@gmail.com"
                                aria-label="Email KodeLandscape"
                                className={socialClass}
                            >
                                <Mail className="w-4 h-4" aria-hidden="true" />
                            </a>
                        </div>
                    </div>

                    {/* Navigation Columns */}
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

                    {/* Bottom Oversized Poppins Bold Brand Watermark (Auto-scaled flush to container edges) */}
                    <div
                        aria-hidden="true"
                        className="w-full overflow-hidden select-none pointer-events-none pt-10 sm:pt-12"
                    >
                        <svg
                            viewBox="0 0 1185 158"
                            className="block w-full h-auto"
                            preserveAspectRatio="xMidYMax meet"
                        >
                            <defs>
                                <linearGradient id="footer-brand-fade" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#EAFFD0" stopOpacity="0.26" />
                                    <stop offset="55%" stopColor="#EAFFD0" stopOpacity="0.10" />
                                    <stop offset="100%" stopColor="#EAFFD0" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            <text
                                x="592.5"
                                y="140"
                                textAnchor="middle"
                                fill="url(#footer-brand-fade)"
                                style={{
                                    fontFamily: "'Poppins', sans-serif",
                                    fontWeight: 700,
                                    fontSize: '148px',
                                    letterSpacing: '-0.03em',
                                }}
                            >
                                KodeLandscape
                            </text>
                        </svg>
                    </div>
            </div>
        </footer>
    );
}
