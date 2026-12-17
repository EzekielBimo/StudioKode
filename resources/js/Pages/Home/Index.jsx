import React, { useMemo } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import InView from '../../Components/UI/InView';
import Button from '../../Components/UI/Button';
import { resolveImageUrl } from '../../lib/media';

const FALLBACK_IMAGE = '/assets/backgrounds/hero-landscape.webp';

const MARQUEE_ROWS = [
    { direction: 'left', duration: '44s' },
    { direction: 'right', duration: '48s' },
    { direction: 'left', duration: '52s' },
];

function handleImageError(e) {
    const img = e.currentTarget;
    if (img.getAttribute('src') !== FALLBACK_IMAGE && !img.dataset.fallback) {
        img.dataset.fallback = '1';
        img.src = FALLBACK_IMAGE;
    }
}

function PortfolioPhotoRow({ photos, rowIndex }) {
    const cfg = MARQUEE_ROWS[rowIndex % MARQUEE_ROWS.length];
    const halfTrack = useMemo(() => {
        if (photos.length === 0) return [];
        const targetMin = Math.max(photos.length, 6);
        const items = [];
        while (items.length < targetMin) {
            items.push(...photos);
        }
        return items;
    }, [photos]);

    const renderGroup = (isDuplicate) => (
        <div
            aria-hidden={isDuplicate || undefined}
            className="flex shrink-0 items-center gap-4 sm:gap-5 pr-4 sm:pr-5"
        >
            {halfTrack.map((photo, idx) => {
                const tileKey = `${isDuplicate ? 'dup' : 'orig'}-${photo.id || rowIndex}-${idx}`;
                const imgNode = (
                    <img
                        key={tileKey}
                        src={resolveImageUrl(photo.image_path)}
                        alt={isDuplicate ? '' : (photo.project_title || photo.caption || 'StudioKode portfolio photograph')}
                        width="320"
                        height="240"
                        loading="lazy"
                        fetchPriority="low"
                        decoding="async"
                        onError={handleImageError}
                        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
                    />
                );

                if (photo.project_slug) {
                    return (
                        <Link
                            key={tileKey}
                            href={`/projects/${photo.project_slug}`}
                            tabIndex={isDuplicate ? -1 : undefined}
                            title={photo.project_title || 'View project'}
                            aria-label={isDuplicate ? undefined : `View ${photo.project_title || 'project'}`}
                            className="group block w-52 sm:w-64 md:w-72 lg:w-80 aspect-[4/3] shrink-0 rounded-2xl overflow-hidden border border-[#EAFFD0]/15 hover:border-[#B0E454]/60 bg-[#0D0D0D] transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]"
                        >
                            {imgNode}
                        </Link>
                    );
                }

                return (
                    <div
                        key={tileKey}
                        className="w-52 sm:w-64 md:w-72 lg:w-80 aspect-[4/3] shrink-0 rounded-2xl overflow-hidden border border-[#EAFFD0]/15 bg-[#0D0D0D]"
                    >
                        {imgNode}
                    </div>
                );
            })}
        </div>
    );

    return (
        <div className="portfolio-marquee-row overflow-hidden">
            <div
                className={`portfolio-marquee-track ${
                    cfg.direction === 'right' ? 'portfolio-marquee-right' : 'portfolio-marquee-left'
                }`}
                style={{ '--marquee-duration': cfg.duration }}
            >
                {renderGroup(false)}
                {renderGroup(true)}
            </div>
        </div>
    );
}

export default function HomeIndex({
    philosophyHighlights = [],
    portfolioPhotos = [],
}) {
    const photos = useMemo(() => {
        if (!Array.isArray(portfolioPhotos)) return [];
        return portfolioPhotos.filter((photo) => photo && resolveImageUrl(photo.image_path));
    }, [portfolioPhotos]);

    const photoRows = useMemo(() => {
        if (photos.length === 0) return [];
        const rowCount = Math.min(3, photos.length);
        const rows = Array.from({ length: rowCount }, () => []);
        photos.forEach((photo, index) => {
            rows[index % rowCount].push(photo);
        });
        return rows;
    }, [photos]);

    return (
        <PublicLayout>
            <Head title="Architectural Sanctuaries & Botanical Landscape Design">
                <link
                    rel="preload"
                    as="image"
                    href="/assets/backgrounds/hero-landscape.webp?v=sanctuary_v2"
                    fetchPriority="high"
                />
            </Head>

            {/* 1. Hero Section */}
            <section className="relative min-h-[100svh] flex items-center justify-center bg-[#0D0D0D] text-[#EAFFD0] px-6 overflow-hidden rounded-b-3xl">
                <div className="absolute inset-0 overflow-hidden rounded-b-3xl">
                    <img
                        src="/assets/backgrounds/hero-landscape.webp?v=sanctuary_v2"
                        alt="Sanctuary landscape"
                        className="w-full h-full object-cover object-center"
                        width="1920"
                        height="1080"
                        fetchpriority="high"
                        loading="eager"
                        decoding="async"
                    />
                    {/* Darkening layer for enhanced headline legibility */}
                    <div className="absolute inset-0 bg-[#0D0D0D]/55 pointer-events-none" aria-hidden="true" />
                    {/* Atmospheric gradient overlay calibrated for image vibrancy & high text legibility */}
                    <div className="absolute inset-0 bg-gradient-to-b from-[#0D0D0D]/70 via-[#224F10]/20 to-[#0D0D0D]/95 pointer-events-none" aria-hidden="true" />
                </div>
                <div className="relative max-w-4xl mx-auto text-center space-y-8 pt-24 pb-16 sm:pt-28 sm:pb-20">
                    <InView initial="visible">
                        <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Kode Landscape Studio
                        </span>
                    </InView>
                    <InView delay={0.1} initial="visible">
                        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-[1.05] tracking-tight text-[#EAFFD0]">
                            Mediating between architectural form and untamed nature.
                        </h1>
                    </InView>
                    <InView delay={0.2} initial="visible">
                        <p className="text-base sm:text-lg text-[#EAFFD0]/75 font-light max-w-3xl mx-auto leading-relaxed">
                            Crafting living topographies, dry-stone masonry, and biodiverse botanical tapestries for generational private estates.
                        </p>
                    </InView>
                    <InView delay={0.3} initial="visible">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 pt-2">
                            <Button href="/contact" variant="primary" size="lg" className="w-full sm:w-auto">
                                Consultation
                            </Button>
                            <Button href="/projects" variant="secondary" size="lg" className="w-full sm:w-auto">
                                View Sanctuaries
                            </Button>
                        </div>
                    </InView>
                </div>
            </section>

            {/* 2. About Us Section (Above Scrolling Portfolio) */}
            <section className="bg-[#0D0D0D] text-[#EAFFD0] py-20 sm:py-28">
                <div className="max-w-7xl mx-auto px-6">
                    <InView className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                        <div className="lg:col-span-5 space-y-4">
                            <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                                About Us &middot; Bali, Indonesia
                            </span>
                            <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl tracking-tight text-[#EAFFD0] leading-[1.06]">
                                Kode Landscape Studio
                            </h2>
                            <p className="text-xs uppercase tracking-widest text-[#EAFFD0]/65 font-medium pt-1">
                                Founded 2025 &middot; Unified Design &amp; Build
                            </p>
                        </div>
                        <div className="lg:col-span-7 space-y-5 lg:pt-6">
                            <p className="text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed max-w-2xl">
                                Kode Landscape Studio is a landscape design and build studio based in Bali, founded in 2025. We specialize in crafting warm tropical outdoor environments across coastal, hillside, and natural settings for resorts, hotels, villas, commercial spaces, private residences, and landscape renovation projects.
                            </p>
                            <p className="text-sm sm:text-base text-[#EAFFD0]/70 font-light leading-relaxed max-w-2xl">
                                Our work blends creative vision with hands-on execution, delivering landscapes that feel natural, well-curated, and enduring; rooted in the richness of nature and local cultural heritage.
                            </p>
                            <div className="pt-2">
                                <Button href="/studio" variant="primary" size="md" className="w-full sm:w-auto">
                                    Read Studio Profile
                                </Button>
                            </div>
                        </div>
                    </InView>
                </div>
            </section>

            {/* 3. Full-Brightness Clickable Infinite Marquee Portfolio Photos */}
            {photoRows.length > 0 && (
                <section
                    aria-label="Portfolio photographs"
                    className="relative overflow-hidden bg-[#0D0D0D] py-10 sm:py-14 border-y border-[#EAFFD0]/15"
                >
                    <div className="flex flex-col justify-center gap-4 sm:gap-5">
                        {photoRows.map((row, rowIndex) => (
                            <PortfolioPhotoRow
                                key={`portfolio-row-${rowIndex}`}
                                photos={row}
                                rowIndex={rowIndex}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* 4. Studio Philosophy Section (Below Scrolling Portfolio) */}
            <section className="bg-[#0D0D0D] text-[#EAFFD0] py-20 sm:py-28">
                <div className="max-w-7xl mx-auto px-6 space-y-14 sm:space-y-16">
                    <InView className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                        <div className="lg:col-span-5 space-y-3">
                            <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                                Studio Philosophy &middot; Bali, Indonesia
                            </span>
                            <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl tracking-tight text-[#EAFFD0] leading-[1.06]">
                                Our Studio Philosophy
                            </h2>
                        </div>
                        <div className="lg:col-span-7 lg:pt-6">
                            <p className="text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed max-w-2xl">
                                We believe in design and build as a unified process, creating landscapes that grow naturally from their environment. Beginning each project with a deep understanding of the land; its form, climate, and natural rhythms; we do not impose design, we allow the landscape to guide the process.
                            </p>
                        </div>
                    </InView>

                    {philosophyHighlights?.length > 0 && (
                        <div className="border-t border-[#EAFFD0]/15 pt-10 sm:pt-12 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#EAFFD0]/15">
                            {philosophyHighlights.map((pillar, i) => (
                                <InView
                                    key={i}
                                    delay={i * 0.08}
                                    className="space-y-3 py-7 first:pt-0 last:pb-0 md:py-0 md:px-8 first:md:pl-0 last:md:pr-0"
                                >
                                    <span className="font-serif text-2xl text-[#B0E454] font-normal block">
                                        {pillar.number}
                                    </span>
                                    <h3 className="font-serif text-xl sm:text-2xl tracking-tight text-[#EAFFD0] leading-snug">
                                        {pillar.title}
                                    </h3>
                                    <p className="text-sm text-[#EAFFD0]/70 font-light leading-relaxed">
                                        {pillar.description}
                                    </p>
                                </InView>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* 5. Correspondence CTA */}
            <section className="border-t border-[#EAFFD0]/15 bg-[#0D0D0D] py-20 sm:py-28">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <InView>
                        <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Begin A Conversation
                        </span>
                        <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-[#EAFFD0] mt-2">
                            Let us envision your living landscape.
                        </h2>
                        <p className="mt-4 text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed max-w-xl mx-auto">
                            Whether an alpine estate, urban microclimate courtyard, or coastal woodland sanctuary, our partners personally guide each inquiry.
                        </p>
                        <div className="pt-8">
                            <Button href="/contact" variant="primary" size="lg" className="w-full sm:w-auto">
                                Consultation
                            </Button>
                        </div>
                    </InView>
                </div>
            </section>
        </PublicLayout>
    );
}
