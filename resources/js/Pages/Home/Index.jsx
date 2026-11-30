import React from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import ProjectCard from '../../Components/Portfolio/ProjectCard';
import InView from '../../Components/UI/InView';
import Button from '../../Components/UI/Button';
import { ArrowRight } from 'lucide-react';

export default function HomeIndex({
    featuredProjects = [],
    statistics = [],
    philosophyHighlights = [],
}) {
    return (
        <PublicLayout>
            <Head title="Architectural Sanctuaries & Botanical Landscape Design" />

            {/* Hero Section */}
            <section className="relative min-h-[85vh] flex items-center justify-center bg-[#0D0D0D] text-[#EAFFD0] px-6 overflow-hidden rounded-b-3xl">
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
                <div className="relative max-w-4xl mx-auto text-center space-y-8 py-20">
                    <InView initial="visible">
                        <span className="inline-flex items-center gap-2 text-[#B0E454] text-xs uppercase tracking-widest-plus font-medium">
                            StudioKode Landscape Architecture
                        </span>
                    </InView>
                    <InView delay={0.1} initial="visible">
                        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-[1.05] tracking-tight text-[#EAFFD0]">
                            Mediating between architectural form and untamed nature.
                        </h1>
                    </InView>
                    <InView delay={0.2} initial="visible">
                        <p className="text-base sm:text-lg text-[#EAFFD0]/75 font-light max-w-2xl mx-auto leading-relaxed">
                            Crafting living topographies, dry-stone masonry, and biodiverse botanical tapestries for generational private estates.
                        </p>
                    </InView>
                    <InView delay={0.3} initial="visible">
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                            <Button href="/projects" variant="secondary" size="lg">
                                View Sanctuaries
                            </Button>
                            <Button href="/contact" variant="outline-light" size="lg">
                                Commission Project
                            </Button>
                        </div>
                    </InView>
                </div>
            </section>

            {/* Statistics Bar */}
            {statistics?.length > 0 && (
                <section className="max-w-7xl mx-auto px-6 pt-12">
                    <div className="rounded-3xl border border-[#EAFFD0]/15 bg-[#224F10]/15 px-6 sm:px-10 py-10 sm:py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        {statistics.map((stat, i) => (
                            <InView key={i} delay={i * 0.08} className="space-y-1.5">
                                <div className="font-serif text-3xl md:text-5xl text-[#B0E454] font-normal tracking-tight">
                                    {stat.value}
                                </div>
                                <div className="text-xs uppercase tracking-widest text-[#EAFFD0]/70 font-medium">
                                    {stat.label}
                                </div>
                            </InView>
                        ))}
                    </div>
                </section>
            )}

            {/* Featured Projects Showcase */}
            <section className="max-w-7xl mx-auto px-6 py-24 sm:py-32">
                <InView className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div>
                        <span className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Selected Works
                        </span>
                        <h2 className="font-serif text-3xl md:text-5xl tracking-tight text-[#EAFFD0] mt-2">
                            Curated Sanctuaries
                        </h2>
                    </div>
                    <Link
                        href="/projects"
                        className="mt-2 md:mt-0 inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-full border border-[#EAFFD0]/15 hover:border-[#B0E454]/40 bg-[#224F10]/15 hover:bg-[#224F10]/30 text-xs uppercase tracking-widest font-semibold text-[#EAFFD0] hover:text-[#B0E454] transition-all duration-300 ease-out self-start md:self-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                    >
                        View Full Portfolio <ArrowRight className="w-4 h-4 ml-2 text-[#B0E454]" />
                    </Link>
                </InView>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {(featuredProjects || []).map((project, i) => (
                        <ProjectCard
                            key={project.id || i}
                            project={project}
                            priority={i === 0}
                            delay={i * 0.1}
                        />
                    ))}
                </div>
            </section>

            {/* Philosophy Highlights */}
            {philosophyHighlights?.length > 0 && (
                <section className="bg-[#224F10]/15 border-y border-[#EAFFD0]/15 text-[#EAFFD0] py-24 sm:py-32 rounded-3xl mx-3 sm:mx-6">
                    <div className="max-w-7xl mx-auto px-6">
                        <InView className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                            <span className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                                Our Approach
                            </span>
                            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl tracking-tight text-[#EAFFD0]">
                                The Three Botanical Pillars
                            </h2>
                        </InView>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
                            {philosophyHighlights.map((pillar, i) => (
                                <InView
                                    key={i}
                                    delay={i * 0.12}
                                    className="space-y-4 rounded-3xl border border-[#EAFFD0]/15 bg-[#0D0D0D] p-8 sm:p-10 hover:border-[#B0E454]/40 transition-all duration-500 ease-out"
                                >
                                    <span className="font-serif text-2xl text-[#B0E454] font-normal block">
                                        {pillar.number}
                                    </span>
                                    <h3 className="font-serif text-2xl tracking-tight text-[#EAFFD0]">
                                        {pillar.title}
                                    </h3>
                                    <p className="text-sm text-[#EAFFD0]/70 font-light leading-relaxed">
                                        {pillar.description}
                                    </p>
                                </InView>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Correspondence CTA */}
            <section className="max-w-4xl mx-auto px-6 py-28 text-center space-y-6">
                <InView>
                    <span className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                        Begin A Conversation
                    </span>
                    <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl tracking-tight text-[#EAFFD0] mt-2">
                        Let us envision your living landscape.
                    </h2>
                    <p className="mt-4 text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed max-w-xl mx-auto">
                        Whether an alpine estate, urban microclimate courtyard, or coastal woodland sanctuary, our partners personally guide each inquiry.
                    </p>
                    <div className="pt-8">
                        <Button href="/contact" variant="primary" size="lg">
                            Initiate Commission
                        </Button>
                    </div>
                </InView>
            </section>
        </PublicLayout>
    );
}
