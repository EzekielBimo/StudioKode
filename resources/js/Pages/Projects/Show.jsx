import React from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import ImageGallery from '../../Components/Portfolio/ImageGallery';
import ProjectCard from '../../Components/Portfolio/ProjectCard';
import InView from '../../Components/UI/InView';
import Badge from '../../Components/UI/Badge';
import Button from '../../Components/UI/Button';
import { resolveImageUrl } from '../../lib/media';
import { ArrowLeft, MapPin, Calendar, Maximize2, UserCheck } from 'lucide-react';

export default function ProjectsShow({ project, images = [], relatedProjects = [] }) {
    if (!project) return null;

    return (
        <PublicLayout>
            <Head title={`${project.title} | Garden Architecture Sanctuary`} />

            {/* Back Navigation & Breadcrumb */}
            <div className="max-w-7xl mx-auto px-6 pt-10 pb-6 sm:pt-14">
                <Button href="/projects" variant="secondary" size="sm">
                    <ArrowLeft className="w-4 h-4 text-[#B0E454]" /> Back to Portfolio
                </Button>
            </div>

            {/* Title & Metadata Section */}
            <div className="max-w-7xl mx-auto px-6 pb-10 sm:pb-12">
                <InView>
                    <div className="flex flex-wrap items-center gap-2.5 mb-4">
                        {project.is_featured && <span className="sr-only">Featured Sanctuary</span>}
                        {project.category && <Badge variant="lime" size="compact">{project.category}</Badge>}
                        {project.area_size && <Badge variant="outline" size="compact">{project.area_size}</Badge>}
                    </div>
                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.06] text-[#EAFFD0] tracking-tight">
                        {project.title}
                    </h1>
                </InView>

                {/* Metadata Grid */}
                <InView
                    delay={0.1}
                    className="grid grid-cols-2 md:grid-cols-4 gap-6 px-6 sm:px-8 py-7 mt-8 rounded-3xl border border-[#EAFFD0]/15 bg-[#224F10]/15 text-xs uppercase tracking-widest font-medium text-[#EAFFD0]"
                >
                    <div className="min-w-0 break-words">
                        <span className="text-[#EAFFD0]/70 block mb-1">Location</span>
                        <div className="flex items-center min-w-0">
                            <MapPin className="w-3.5 h-3.5 mr-1.5 text-[#B0E454] shrink-0" />
                            <span className="min-w-0 break-words">{project.location}</span>
                        </div>
                    </div>
                    <div className="min-w-0 break-words">
                        <span className="text-[#EAFFD0]/70 block mb-1">Year Completed</span>
                        <div className="flex items-center min-w-0">
                            <Calendar className="w-3.5 h-3.5 mr-1.5 text-[#B0E454] shrink-0" />
                            <span className="min-w-0 break-words">{project.year}</span>
                        </div>
                    </div>
                    <div className="min-w-0 break-words">
                        <span className="text-[#EAFFD0]/70 block mb-1">Grounds Scale</span>
                        <div className="flex items-center min-w-0">
                            <Maximize2 className="w-3.5 h-3.5 mr-1.5 text-[#B0E454] shrink-0" />
                            <span className="min-w-0 break-words">{project.area_size}</span>
                        </div>
                    </div>
                    <div className="min-w-0 break-words">
                        <span className="text-[#EAFFD0]/70 block mb-1">Client / Trust</span>
                        <div className="flex items-center min-w-0">
                            <UserCheck className="w-3.5 h-3.5 mr-1.5 text-[#B0E454] shrink-0" />
                            <span className="min-w-0 break-words">{project.client || 'Private Commission'}</span>
                        </div>
                    </div>
                </InView>
            </div>

            {/* Hero Cover Image */}
            <section className="max-w-7xl mx-auto px-6 pb-4 sm:pb-6">
                <InView className="aspect-[16/10] sm:aspect-[21/9] rounded-3xl overflow-hidden bg-[#0D0D0D] border border-[#EAFFD0]/15">
                    <img
                        src={resolveImageUrl(project.cover_image)}
                        alt={project.title}
                        className="w-full h-full object-cover"
                    />
                </InView>
            </section>

            {/* Narrative & Masterplan */}
            <section className="max-w-7xl mx-auto px-6 py-14 sm:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                    <div className="lg:col-span-2 space-y-6">
                        <InView>
                            <span className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                                Architectural Narrative
                            </span>
                            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.06] text-[#EAFFD0] mt-2 mb-6">
                                Ecological Intent &amp; Spatial Choreography
                            </h2>
                            <div className="max-w-none text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed space-y-4 whitespace-pre-line">
                                {project.description}
                            </div>
                        </InView>
                    </div>

                    {/* Masterplan Sidebar */}
                    <div className="space-y-6">
                        {project.masterplan_image && (
                            <InView delay={0.15} className="rounded-3xl border border-[#EAFFD0]/15 bg-[#224F10]/15 p-6 sm:p-8 space-y-4">
                                <span className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                                    Territorial Drawing
                                </span>
                                <h3 className="font-serif text-xl text-[#EAFFD0]">
                                    Masterplan Schematic
                                </h3>
                                <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#0D0D0D] border border-[#EAFFD0]/15">
                                    <img
                                        src={resolveImageUrl(project.masterplan_image)}
                                        alt={`${project.title} masterplan schematic`}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <p className="text-xs text-[#EAFFD0]/70 font-light leading-relaxed">
                                    Hydrological contours, dry-creek drainage runnels, and specimen canopy placement.
                                </p>
                            </InView>
                        )}
                    </div>
                </div>
            </section>

            {/* Visual Archive / ImageGallery */}
            {images?.length > 0 && (
                <section className="max-w-7xl mx-auto px-6 py-14 sm:py-20 border-t border-[#EAFFD0]/15">
                    <InView className="mb-10">
                        <span className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Visual Documentation
                        </span>
                        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.06] text-[#EAFFD0] mt-2">
                            Atmospheric &amp; Material Archives
                        </h2>
                    </InView>
                    <ImageGallery images={images} />
                </section>
            )}

            {/* Related Sanctuaries */}
            {relatedProjects?.length > 0 && (
                <section className="max-w-7xl mx-auto px-6 py-14 sm:py-20 border-t border-[#EAFFD0]/15">
                    <InView className="mb-10">
                        <span className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                            Further Sanctuaries
                        </span>
                        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.06] text-[#EAFFD0] mt-2">
                            Related Works
                        </h2>
                    </InView>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {relatedProjects.map((p, idx) => (
                            <ProjectCard key={p.id} project={p} delay={idx * 0.1} />
                        ))}
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
