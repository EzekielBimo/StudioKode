import React, { useState, useEffect } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import {
    LayoutDashboard,
    Layers,
    ExternalLink,
    LogOut,
    Menu,
    X,
    CheckCircle2,
    AlertCircle,
    User,
    PanelLeftClose,
    PanelLeftOpen,
} from 'lucide-react';
import { id } from '../lib/id';

export default function AdminLayout({ title, children }) {
    const { props, url } = usePage();
    const { auth, flash } = props;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [sidebarHidden, setSidebarHidden] = useState(false);
    const [dismissFlash, setDismissFlash] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        try {
            if (window.localStorage.getItem('studiokode.admin.sidebarHidden') === '1') {
                setSidebarHidden(true);
            }
        } catch {
            // Ignore storage access errors
        }
    }, []);

    const toggleSidebar = () => {
        setSidebarHidden((prev) => {
            const next = !prev;
            if (typeof window !== 'undefined') {
                try {
                    window.localStorage.setItem('studiokode.admin.sidebarHidden', next ? '1' : '0');
                } catch {
                    // Ignore storage access errors
                }
            }
            return next;
        });
    };

    useEffect(() => {
        setDismissFlash(false);
    }, [flash]);

    const currentUrl = (url || (typeof window !== 'undefined' ? window.location.pathname : ''))
        .split('?')[0]
        .split('#')[0];

    useEffect(() => {
        if (!mobileOpen) return undefined;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setMobileOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileOpen]);

    const navItems = [
        {
            name: id.nav.dashboard,
            href: '/admin',
            icon: LayoutDashboard,
            active: currentUrl === '/admin' || currentUrl === '/admin/dashboard',
        },
        {
            name: id.nav.projects,
            href: '/admin/projects',
            icon: Layers,
            active: currentUrl.startsWith('/admin/projects'),
        },
        {
            name: id.nav.profile,
            href: '/admin/profile',
            icon: User,
            active: currentUrl.startsWith('/admin/profile'),
        },
    ];

    const handleLogout = (e) => {
        e.preventDefault();
        if (window.confirm(id.auth.logout_confirm || 'Apakah Anda yakin ingin keluar?')) {
            router.post('/admin/logout');
        }
    };

    return (
        <div className="min-h-screen bg-[#0D0D0D] text-[#EAFFD0] font-sans flex flex-col md:flex-row selection:bg-[#224F10] selection:text-[#EAFFD0]">
            <Head title={title ? `${title} | ${id.brand.admin_panel}` : id.brand.admin_panel} />

            {/* Mobile Top Bar */}
            <div className="md:hidden bg-[#0D0D0D] text-[#EAFFD0] border-b border-[#EAFFD0]/15 rounded-b-2xl px-4 py-3 flex items-center justify-between sticky top-0 z-40">
                <Link
                    href="/admin"
                    className="flex items-center space-x-2.5 min-h-[44px] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                >
                    <picture className="flex items-center">
                        <source srcSet="/assets/logo/kode-logo.webp" type="image/webp" />
                        <img
                            src="/assets/logo/kode-logo.png"
                            alt={id.brand.name}
                            className="h-5 w-auto object-contain"
                            width="1024"
                            height="409"
                        />
                    </picture>
                    <span className="sr-only">{id.brand.name}</span>
                    <span className="text-[9px] uppercase tracking-widest text-[#B0E454] bg-[#224F10]/20 px-2.5 py-0.5 rounded-full border border-[#B0E454]/40">
                        Admin
                    </span>
                </Link>
                <button
                    type="button"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#EAFFD0]/75 hover:text-[#EAFFD0] hover:bg-[#224F10]/20 transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                    aria-label="Toggle Navigation"
                    aria-expanded={mobileOpen}
                >
                    {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Mobile Slide-Over Drawer */}
            {mobileOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={id.brand.admin_panel}
                    className="md:hidden fixed inset-0 z-50 flex"
                >
                    <div
                        className="fixed inset-0 bg-[#0D0D0D]/80"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="relative flex-1 flex flex-col max-w-xs w-full bg-[#0D0D0D] text-[#EAFFD0] p-6 justify-between border-r border-[#EAFFD0]/15 rounded-r-3xl">
                        <div>
                            <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#EAFFD0]/15">
                                <div>
                                    <picture className="block mb-1.5">
                                        <source srcSet="/assets/logo/kode-logo.webp" type="image/webp" />
                                        <img
                                            src="/assets/logo/kode-logo.png"
                                            alt={id.brand.name}
                                            className="h-6 w-auto object-contain"
                                            width="1024"
                                            height="409"
                                        />
                                    </picture>
                                    <span className="sr-only">{id.brand.name}</span>
                                    <p className="text-[9px] uppercase tracking-[0.2em] text-[#B0E454]">
                                        {id.brand.admin_panel}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setMobileOpen(false)}
                                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/20 transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                    aria-label="Close navigation drawer"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <nav className="space-y-1.5">
                                {navItems.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            className={`flex items-center px-4 py-2.5 min-h-[44px] rounded-full text-sm font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] ${
                                                item.active
                                                    ? 'bg-[#224F10] text-[#EAFFD0] border border-[#B0E454]/40'
                                                    : 'text-[#EAFFD0]/70 hover:bg-[#224F10]/20 hover:text-[#EAFFD0] border border-transparent'
                                            }`}
                                        >
                                            <Icon className="w-4 h-4 mr-3 opacity-80" />
                                            {item.name}
                                        </Link>
                                    );
                                })}

                                <a
                                    href="/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center px-4 py-2.5 min-h-[44px] rounded-full text-sm font-medium text-[#EAFFD0]/70 hover:bg-[#224F10]/20 hover:text-[#EAFFD0] border border-transparent transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                >
                                    <ExternalLink className="w-4 h-4 mr-3 opacity-80" />
                                    {id.nav.view_site}
                                </a>
                            </nav>
                        </div>

                        {/* Mobile User Profile & Logout */}
                        <div className="pt-6 border-t border-[#EAFFD0]/15">
                            <Link
                                href="/admin/profile"
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center mb-4 p-2 -mx-1.5 min-h-[44px] rounded-2xl hover:bg-[#224F10]/20 transition-all duration-300 ease-out group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            >
                                <div className="w-8 h-8 rounded-full bg-[#224F10]/20 text-[#B0E454] border border-[#B0E454]/40 flex items-center justify-center mr-3 font-medium text-xs group-hover:border-[#B0E454] transition-colors duration-300 ease-out">
                                    {auth?.user?.name ? auth.user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-sm font-medium text-[#EAFFD0] truncate group-hover:text-[#B0E454] transition-colors duration-300 ease-out">
                                        {auth?.user?.name || 'Administrator'}
                                    </p>
                                    <p className="text-xs text-[#EAFFD0]/65 truncate">
                                        {auth?.user?.email || 'admin@studiokode.com'}
                                    </p>
                                </div>
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-full border border-[#EAFFD0]/15 text-xs uppercase tracking-wider font-medium text-[#EAFFD0] hover:bg-[#224F10]/20 hover:border-[#B0E454]/40 hover:text-[#B0E454] transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            >
                                <LogOut className="w-3.5 h-3.5 mr-2" />
                                {id.auth.logout_button}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Desktop Sidebar */}
            {!sidebarHidden && (
            <aside className="hidden md:flex flex-col w-64 bg-[#0D0D0D] text-[#EAFFD0] border-r border-[#EAFFD0]/15 shrink-0 sticky top-0 h-screen justify-between p-6 z-30 rounded-r-3xl">
                <div>
                    {/* Brand header */}
                    <div className="mb-8 pb-5 border-b border-[#EAFFD0]/15 flex items-start justify-between gap-2">
                        <Link
                            href="/admin"
                            className="block group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                        >
                            <picture className="block mb-2">
                                <source srcSet="/assets/logo/kode-logo.webp" type="image/webp" />
                                <img
                                    src="/assets/logo/kode-logo.png"
                                    alt={id.brand.name}
                                    className="h-7 w-auto object-contain transition-transform duration-300 ease-out group-hover:scale-105"
                                    width="1024"
                                    height="409"
                                />
                            </picture>
                            <span className="sr-only">{id.brand.name}</span>
                            <span className="text-[9px] uppercase tracking-[0.25em] text-[#B0E454] font-medium block mt-1">
                                {id.brand.admin_panel}
                            </span>
                        </Link>
                        <button
                            type="button"
                            onClick={toggleSidebar}
                            title="Sembunyikan panel samping"
                            aria-label="Sembunyikan panel samping"
                            aria-expanded="true"
                            className="min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-full border border-[#EAFFD0]/15 text-[#EAFFD0]/70 hover:text-[#B0E454] hover:bg-[#224F10]/20 hover:border-[#B0E454]/40 transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                        >
                            <PanelLeftClose className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Navigation Links */}
                    <nav className="space-y-1.5">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center px-4 py-2.5 min-h-[44px] rounded-full text-xs uppercase tracking-wider font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] ${
                                        item.active
                                            ? 'bg-[#224F10] text-[#EAFFD0] border border-[#B0E454]/40'
                                            : 'text-[#EAFFD0]/70 hover:bg-[#224F10]/20 hover:text-[#EAFFD0] border border-transparent'
                                    }`}
                                >
                                    <Icon className="w-4 h-4 mr-3 opacity-80" />
                                    {item.name}
                                </Link>
                            );
                        })}

                        <div className="pt-4 mt-4 border-t border-[#EAFFD0]/15">
                            <a
                                href="/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center px-4 py-2.5 min-h-[44px] rounded-full text-xs uppercase tracking-wider font-medium text-[#EAFFD0]/70 hover:bg-[#224F10]/20 hover:text-[#EAFFD0] border border-transparent transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            >
                                <ExternalLink className="w-4 h-4 mr-3 opacity-80" />
                                {id.nav.view_site}
                            </a>
                        </div>
                    </nav>
                </div>

                {/* User Profile & Logout Box */}
                <div className="pt-6 border-t border-[#EAFFD0]/15">
                    <Link
                        href="/admin/profile"
                        className="flex items-center mb-4 p-2 -mx-1.5 min-h-[44px] rounded-2xl hover:bg-[#224F10]/20 transition-all duration-300 ease-out group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                        title={id.nav.profile || 'Profil Admin'}
                    >
                        <div className="w-9 h-9 rounded-full bg-[#224F10]/20 text-[#B0E454] border border-[#B0E454]/40 flex items-center justify-center mr-3 font-medium text-xs shrink-0 group-hover:border-[#B0E454] transition-colors duration-300 ease-out">
                            {auth?.user?.name ? auth.user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-xs font-semibold text-[#EAFFD0] truncate group-hover:text-[#B0E454] transition-colors duration-300 ease-out">
                                {auth?.user?.name || 'Administrator'}
                            </p>
                            <p className="text-[11px] text-[#EAFFD0]/65 truncate">
                                {auth?.user?.email || 'admin@studiokode.com'}
                            </p>
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-full border border-[#EAFFD0]/15 text-xs uppercase tracking-wider font-medium text-[#EAFFD0] hover:bg-[#224F10]/20 hover:border-[#B0E454]/40 hover:text-[#B0E454] transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                    >
                        <LogOut className="w-3.5 h-3.5 mr-2" />
                        {id.auth.logout_button}
                    </button>
                </div>
            </aside>
            )}

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-[#0D0D0D]">
                {sidebarHidden && (
                    <div className="hidden md:flex items-center max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
                        <button
                            type="button"
                            onClick={toggleSidebar}
                            title="Tampilkan panel samping"
                            aria-label="Tampilkan panel samping"
                            aria-expanded="false"
                            className="inline-flex items-center space-x-2 px-4 py-2 min-h-[44px] rounded-full bg-[#224F10]/20 hover:bg-[#224F10] text-[#EAFFD0] border border-[#EAFFD0]/15 hover:border-[#B0E454]/40 text-xs font-medium transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                        >
                            <PanelLeftOpen className="w-4 h-4 text-[#B0E454]" />
                            <span>Tampilkan Panel</span>
                        </button>
                    </div>
                )}
                {/* Global Flash Alerts */}
                {!dismissFlash && flash?.success && (
                    <div
                        role="status"
                        className="mx-4 sm:mx-6 lg:mx-8 mt-4 bg-[#224F10]/20 border border-[#B0E454]/40 text-[#EAFFD0] rounded-2xl px-6 py-3.5 flex items-center justify-between"
                    >
                        <div className="flex items-center space-x-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#B0E454] shrink-0" />
                            <span className="text-xs sm:text-sm font-medium">{flash.success}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/20 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            aria-label="Tutup pemberitahuan"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {!dismissFlash && flash?.error && (
                    <div
                        role="alert"
                        className="mx-4 sm:mx-6 lg:mx-8 mt-4 bg-[#0D0D0D] border border-[#EAFFD0]/20 text-[#EAFFD0] rounded-2xl px-6 py-3.5 flex items-center justify-between"
                    >
                        <div className="flex items-center space-x-2.5">
                            <AlertCircle className="w-4 h-4 text-[#B0E454] shrink-0" />
                            <span className="text-xs sm:text-sm font-medium">
                                <span className="font-semibold text-[#B0E454] mr-1.5">{id.flash.error}:</span>
                                {flash.error}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissFlash(true)}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/20 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            aria-label="Tutup pemberitahuan"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Page Content */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
