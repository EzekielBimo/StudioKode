import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import InView from '../../Components/UI/InView';
import Button from '../../Components/UI/Button';

const defaultPhilosophy = [
    {
        number: '01',
        title: 'Unified Design & Build',
        description: 'We believe in design and build as a unified process, creating landscapes that grow naturally from their environment through integrated execution, sustainable practices, and locally sourced materials.',
    },
    {
        number: '02',
        title: 'Land-First Sensitivity',
        description: 'Beginning each project with a deep understanding of the land; its form, climate, and natural rhythms. We do not impose design; we allow the landscape to guide the process.',
    },
    {
        number: '03',
        title: 'Rooted in Culture & Materiality',
        description: 'Rooted in the essence of place, local culture, and the people who inhabit it, using natural and locally sourced materials to create functional outdoor spaces that feel alive, meaningful, and timeless.',
    },
    {
        number: '04',
        title: 'Enduring Ecological Harmony',
        description: 'Every detail is crafted with care, ensuring beauty and function evolve together over time. Our landscapes are made to belong, to endure, and to grow alongside the lives within them.',
    },
];

const defaultConceptSteps = [
    {
        number: '01',
        title: 'Contact Us',
        description: 'Clients can reach us via WhatsApp, email, or Instagram. We listen to your needs and gather initial information about the project.',
    },
    {
        number: '02',
        title: 'Project Meeting & Site Assessment',
        description: 'We visit the project site to evaluate existing conditions, take precise measurements, and discuss the client’s vision, preferences, and functional requirements for the landscape design.',
    },
    {
        number: '03',
        title: 'Moodboard & Landscape Concept',
        description: 'A moodboard is developed to capture the style, materials, planting approach, and overall design direction of the landscape project in line with the client’s vision.',
    },
    {
        number: '04',
        title: 'Project Collaboration Agreement',
        description: 'Once the concept is approved, we finalize a design agreement covering the scope, schedule, design fee, and terms, ensuring clear understanding between our team and the client before design and execution begin.',
    },
    {
        number: '05',
        title: 'Design & Build',
        description: 'Our team carries out the design and build process, including 3D renderings, technical plans, planting schemes, and site execution, bringing the concept to life.',
    },
];

export default function StudioIndex({
    studio = {},
    philosophy = [],
    team = [],
    process = [],
    conceptSteps = [],
}) {
    const activePhilosophy = (Array.isArray(philosophy) && philosophy.length > 0) ? philosophy : defaultPhilosophy;
    const activeConceptSteps = (Array.isArray(conceptSteps) && conceptSteps.length > 0) ? conceptSteps : defaultConceptSteps;

    return (
        <PublicLayout>
            <Head title="Studio Profile | Kode Landscape Studio | Tropical Design & Build">
                <link
                    rel="preload"
                    as="image"
                    href="/assets/backgrounds/studio-hero.jpg"
                    fetchPriority="high"
                />
            </Head>

            {/* Header / Hero */}
            <section className="relative min-h-[100svh] flex items-center bg-[#0D0D0D] text-[#EAFFD0] overflow-hidden rounded-b-3xl">
                <div className="absolute inset-0 overflow-hidden rounded-b-3xl">
                    <img
                        src="/assets/backgrounds/studio-hero.jpg"
                        alt="Kode Landscape Studio tropical courtyard"
                        className="w-full h-full object-cover object-center"
                        width="1024"
                        height="576"
                        fetchpriority="high"
                        loading="eager"
                        decoding="async"
                    />
                    {/* Darkening layer for enhanced headline legibility */}
                    <div className="absolute inset-0 bg-[#0D0D0D]/55 pointer-events-none" aria-hidden="true" />
                    {/* Atmospheric gradient overlay calibrated for image vibrancy & high text legibility */}
                    <div className="absolute inset-0 bg-gradient-to-b from-[#0D0D0D]/70 via-[#224F10]/20 to-[#0D0D0D]/95 pointer-events-none" aria-hidden="true" />
                </div>
                <div className="relative w-full max-w-7xl mx-auto px-6 pt-14 pb-16 sm:pt-16 sm:pb-20">
                    <InView initial="visible" className="w-full max-w-4xl space-y-8 pt-10 sm:pt-14">
                        <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Kode Landscape Studio &middot; Bali, Indonesia
                        </span>
                        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-[#EAFFD0] tracking-tight leading-[1.05]">
                            Architecture Born From Ground, Climate &amp; Tropical Topography
                        </h1>
                        <p className="text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed max-w-3xl">
                            {studio?.manifesto || 'We believe in design and build as a unified process, creating landscapes that grow naturally from their environment. Rooted in the essence of place, local culture, and the people who inhabit it, our landscapes are made to belong, to endure, and to grow alongside the lives within them.'}
                        </p>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                            <Button href="/contact" variant="primary" size="lg" className="w-full sm:w-auto">
                                Consultation
                            </Button>
                            <Button href="/projects" variant="secondary" size="lg" className="w-full sm:w-auto">
                                View Selected Works
                            </Button>
                        </div>
                    </InView>
                </div>
            </section>

            {/* About Us Section */}
            <section className="bg-[#0D0D0D] text-[#EAFFD0] py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-6">
                    <InView className="max-w-2xl mb-12 sm:mb-14">
                        <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            About Us
                        </span>
                        <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-[#EAFFD0] mt-2">
                            Kode Landscape Studio
                        </h2>
                    </InView>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-start">
                        {/* Narrative Column */}
                        <InView delay={0.1} className="space-y-6 text-[#EAFFD0]/75 font-light leading-relaxed text-base sm:text-lg">
                            <p>
                                Kode Landscape Studio is a small, growing landscape design and build studio based in Bali, founded in 2025. We specialize in crafting warm tropical outdoor environments across coastal, hillside, and diverse natural settings for resorts, hotels, villas, commercial spaces, private residences, and landscape renovation projects.
                            </p>
                            <p>
                                Our work blends creative vision with hands-on execution, allowing us to deliver landscapes that feel natural, well-curated, and thoughtfully designed to realize each client’s dream; rooted in the richness of nature and cultural heritage.
                            </p>
                            <p>
                                We believe that every outdoor space should tell a story, reflecting both the spirit of its surroundings and the lifestyle of those who inhabit it. By integrating sustainable practices and locally inspired design elements, we create landscapes that are not only beautiful but also enduring and meaningful.
                            </p>
                        </InView>

                        {/* Dossier Card Column */}
                        <InView delay={0.2} className="rounded-3xl border border-[#EAFFD0]/15 bg-[#224F10]/15 p-7 sm:p-8 space-y-6">
                            <div className="border-b border-[#EAFFD0]/15 pb-6">
                                <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">Studio Dossier</span>
                                <h3 className="font-serif text-xl sm:text-2xl tracking-tight text-[#EAFFD0] mt-1 leading-snug">Tropical Practice &amp; Build</h3>
                            </div>

                            <dl className="space-y-4 text-sm">
                                <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-[#EAFFD0]/10 gap-1">
                                    <dt className="text-xs uppercase tracking-wider text-[#B0E454] font-medium">Headquarters</dt>
                                    <dd className="text-[#EAFFD0] font-light">Bali, Indonesia</dd>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-[#EAFFD0]/10 gap-1">
                                    <dt className="text-xs uppercase tracking-wider text-[#B0E454] font-medium">Founded</dt>
                                    <dd className="text-[#EAFFD0] font-light">2025</dd>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-[#EAFFD0]/10 gap-1">
                                    <dt className="text-xs uppercase tracking-wider text-[#B0E454] font-medium">Specialization</dt>
                                    <dd className="text-[#EAFFD0] font-light">Warm Tropical Outdoor Environments</dd>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-[#EAFFD0]/10 gap-1">
                                    <dt className="text-xs uppercase tracking-wider text-[#B0E454] font-medium">Settings</dt>
                                    <dd className="text-[#EAFFD0] font-light sm:text-right">Coastal, Hillside &amp; Natural Contexts</dd>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:justify-between py-2 border-b border-[#EAFFD0]/10 gap-1">
                                    <dt className="text-xs uppercase tracking-wider text-[#B0E454] font-medium">Typologies</dt>
                                    <dd className="text-[#EAFFD0] font-light sm:text-right">Resorts, Hotels, Villas, Commercial, Private Residences &amp; Renovations</dd>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:justify-between py-2 gap-1">
                                    <dt className="text-xs uppercase tracking-wider text-[#B0E454] font-medium">Delivery Model</dt>
                                    <dd className="text-[#B0E454] font-medium">Unified Design &amp; Build</dd>
                                </div>
                            </dl>
                        </InView>
                    </div>
                </div>
            </section>

            {/* Our Philosophy Section */}
            <section className="bg-[#224F10]/15 border-y border-[#EAFFD0]/15 text-[#EAFFD0] py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-6">
                    <InView className="max-w-3xl mb-12 sm:mb-14">
                        <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Core Principles
                        </span>
                        <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-[#EAFFD0] mt-2">
                            Our Philosophy
                        </h2>
                        <p className="mt-4 text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed">
                            We believe in design and build as a unified process, creating landscapes that grow naturally from their environment, beginning each project with a deep understanding of the land; its form, climate, and natural rhythms. Rooted in the essence of place, local culture, and the people who inhabit it, every landscape is shaped with its own identity and soul.
                        </p>
                    </InView>

                    {/* Featured Credo Banner */}
                    <InView delay={0.1} className="rounded-3xl border border-[#B0E454]/40 bg-[#0D0D0D] p-7 sm:p-10 mb-12 sm:mb-14 text-[#EAFFD0]">
                        <blockquote className="font-serif text-xl sm:text-2xl md:text-3xl text-[#EAFFD0] italic leading-relaxed">
                            &ldquo;We do not impose design; we allow the landscape to guide the process. Every detail is crafted with care, ensuring beauty and function evolve together over time. Our landscapes are made to belong, to endure, and to grow alongside the lives within them.&rdquo;
                        </blockquote>
                        <p className="mt-5 text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Kode Landscape Studio Creed
                        </p>
                    </InView>

                    {/* Philosophy Pillars Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                        {activePhilosophy.map((item, i) => (
                            <InView key={i} delay={i * 0.1} className="rounded-3xl border border-[#EAFFD0]/15 bg-[#0D0D0D] p-7 sm:p-8 space-y-3 hover:border-[#B0E454]/40 transition-all duration-300 ease-out">
                                <span className="font-serif text-3xl text-[#B0E454] font-normal block">{item.number}</span>
                                <h3 className="font-serif text-xl sm:text-2xl tracking-tight text-[#EAFFD0] leading-snug">{item.title}</h3>
                                <p className="text-sm text-[#EAFFD0]/75 font-light leading-relaxed">{item.description}</p>
                            </InView>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why Quality Landscape is Essential for Property Value Section */}
            <section className="bg-[#0D0D0D] text-[#EAFFD0] py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-6">
                    <InView className="max-w-3xl mb-12 sm:mb-14">
                        <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Strategic Investment
                        </span>
                        <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-[#EAFFD0] mt-2">
                            Why Quality Landscape is Essential for Property Value
                        </h2>
                        <p className="mt-4 text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed">
                            Quality landscape design is essential as it directly enhances a property’s value, identity, and long-term performance. Beyond aesthetics, a thoughtfully designed landscape creates strong first impressions, reinforces architectural character, and establishes a coherent relationship between the built environment and its natural context.
                        </p>
                    </InView>

                    {/* Three Core Dimensions of Value */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                        <InView delay={0.08} className="rounded-3xl border border-[#EAFFD0]/15 bg-[#224F10]/15 p-7 sm:p-8 space-y-4 hover:border-[#B0E454]/40 transition-all duration-300 ease-out flex flex-col justify-between">
                            <div className="space-y-4">
                                <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">01 &middot; Asset &amp; Identity</span>
                                <h3 className="font-serif text-xl sm:text-2xl tracking-tight text-[#EAFFD0] leading-snug">Property Value &amp; Identity</h3>
                                <p className="text-sm text-[#EAFFD0]/75 font-light leading-relaxed">
                                    Strategic landscaping increases property value by elevating visual appeal, optimizing outdoor functionality, and strengthening environmental performance. For residential, hospitality, and commercial developments, landscape is not merely an enhancement; it is a strategic investment. It elevates user experience, promotes well-being, and establishes a distinctive sense of place that differentiates the property within a competitive market.
                                </p>
                            </div>
                        </InView>

                        <InView delay={0.16} className="rounded-3xl border border-[#EAFFD0]/15 bg-[#224F10]/15 p-7 sm:p-8 space-y-4 hover:border-[#B0E454]/40 transition-all duration-300 ease-out flex flex-col justify-between">
                            <div className="space-y-4">
                                <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">02 &middot; Microclimate &amp; Hydrology</span>
                                <h3 className="font-serif text-xl sm:text-2xl tracking-tight text-[#EAFFD0] leading-snug">Environmental Performance</h3>
                                <p className="text-sm text-[#EAFFD0]/75 font-light leading-relaxed">
                                    Carefully planned vegetation helps reduce heat, improve air quality, manage stormwater runoff, prevent erosion, support groundwater recharge, and create a comfortable microclimate; all while maintaining aesthetic harmony with the architecture and existing surroundings.
                                </p>
                            </div>
                        </InView>

                        <InView delay={0.24} className="rounded-3xl border border-[#EAFFD0]/15 bg-[#224F10]/15 p-7 sm:p-8 space-y-4 hover:border-[#B0E454]/40 transition-all duration-300 ease-out flex flex-col justify-between">
                            <div className="space-y-4">
                                <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">03 &middot; Ecological Balance</span>
                                <h3 className="font-serif text-xl sm:text-2xl tracking-tight text-[#EAFFD0] leading-snug">Sustainable Landscape Approach</h3>
                                <p className="text-sm text-[#EAFFD0]/75 font-light leading-relaxed">
                                    Furthermore, a sustainable landscape approach prioritizes the use of native plants, water-efficient systems, and environmentally responsible materials to support long-term ecological balance.
                                </p>
                            </div>
                        </InView>
                    </div>
                </div>
            </section>

            {/* From Concept to Creation Section (5 Steps) */}
            <section className="bg-[#224F10]/15 border-y border-[#EAFFD0]/15 text-[#EAFFD0] py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-6">
                    <InView className="max-w-3xl mb-12 sm:mb-14">
                        <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Methodology &amp; Workflow
                        </span>
                        <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-[#EAFFD0] mt-2">
                            From Concept to Creation
                        </h2>
                        <p className="mt-4 text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed">
                            Our disciplined, five-step collaborative methodology ensures complete clarity, artistic integrity, and rigorous execution from first consultation to final site handover.
                        </p>
                    </InView>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                        {activeConceptSteps.map((step, i) => (
                            <InView
                                key={i}
                                delay={i * 0.08}
                                className="rounded-3xl border border-[#EAFFD0]/15 bg-[#0D0D0D] p-7 sm:p-8 space-y-4 hover:border-[#B0E454]/40 transition-all duration-300 ease-out flex flex-col justify-start group"
                            >
                                <div>
                                    <span className="font-serif text-3xl sm:text-4xl text-[#B0E454] block mb-3 group-hover:translate-x-1 transition-transform duration-300 ease-out">{step.number}</span>
                                    <h3 className="font-serif text-lg sm:text-xl text-[#EAFFD0] leading-snug min-h-[2.75em]">{step.title}</h3>
                                </div>
                                <p className="text-xs sm:text-sm text-[#EAFFD0]/75 font-light leading-relaxed">
                                    {step.description}
                                </p>
                            </InView>
                        ))}
                    </div>
                </div>
            </section>

            {/* Leadership Team (Temporarily hidden; props preserved) */}
            {false && team && team.length > 0 && (
                <section className="bg-[#0D0D0D] text-[#EAFFD0] py-16 sm:py-24">
                    <div className="max-w-7xl mx-auto px-6">
                        <InView className="max-w-2xl mb-12 sm:mb-14">
                            <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                                Studio Leadership
                            </span>
                            <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-[#EAFFD0] mt-2">
                                Principal Practitioners
                            </h2>
                        </InView>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {team.map((member, i) => (
                                <InView key={i} delay={i * 0.08} className="space-y-4">
                                    <div className="aspect-[4/5] rounded-t-full rounded-b-2xl overflow-hidden bg-[#224F10]/15 border border-[#EAFFD0]/15">
                                        <img
                                            src={member.image}
                                            alt={member.name}
                                            className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500 ease-out scale-100 hover:scale-105"
                                            loading="lazy"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="font-serif text-xl text-[#EAFFD0] leading-snug">{member.name}</h3>
                                        <p className="text-xs uppercase tracking-wider text-[#B0E454] font-medium mt-1">{member.role}</p>
                                        <p className="text-xs text-[#EAFFD0]/70 font-light mt-2.5 leading-relaxed">{member.bio}</p>
                                    </div>
                                </InView>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Call to Action */}
            <section className="bg-[#0D0D0D] py-16 sm:py-24">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <InView className="space-y-6">
                        <span className="block text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Begin Your Collaboration
                        </span>
                        <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl leading-[1.06] text-[#EAFFD0] tracking-tight mt-2">
                            Let the Landscape Guide the Process
                        </h2>
                        <p className="text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed max-w-2xl mx-auto">
                            Whether creating a secluded private residence, hospitality resort, or landscape renovation in Bali, we bring creative vision and unified build craft to every terrain.
                        </p>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 pt-4">
                            <Button href="/contact" variant="primary" size="lg" className="w-full sm:w-auto">
                                Initiate Project Consultation
                            </Button>
                            <Button href="/projects" variant="outline-light" size="lg" className="w-full sm:w-auto">
                                View Completed Sanctuaries
                            </Button>
                        </div>
                    </InView>
                </div>
            </section>
        </PublicLayout>
    );
}
