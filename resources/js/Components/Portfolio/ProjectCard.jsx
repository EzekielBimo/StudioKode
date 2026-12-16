import React from 'react';
import { Link } from '@inertiajs/react';
import InView from '../UI/InView';
import { resolveImageUrl } from '../../lib/media';

export default function ProjectCard({ project, priority = false, delay = 0 }) {
    if (!project) return null;

    return (
        <InView delay={delay} className="group h-full">
            <Link
                href={`/projects/${project.slug}`}
                className="flex flex-col h-full rounded-3xl bg-[#224F10]/15 border border-[#EAFFD0]/15 hover:border-[#B0E454]/40 p-3.5 sm:p-4 transition-all duration-300 ease-out overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]"
            >
                <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#0D0D0D] border border-[#EAFFD0]/15 group-hover:border-[#B0E454]/40 transition-colors duration-300 ease-out">
                    <img
                        src={resolveImageUrl(project.cover_image)}
                        alt={project.title}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        loading={priority ? 'eager' : 'lazy'}
                        decoding="async"
                    />
                    {project.is_featured && (
                        <span className="sr-only">Featured Sanctuary</span>
                    )}
                    {project.category?.trim() && (
                        <div className="absolute top-2.5 inset-x-2.5 sm:top-3 sm:inset-x-3 z-10 pointer-events-none flex items-center justify-end min-w-0">
                            <span className="inline-block px-2.5 py-0.5 text-[8.5px] sm:text-[9px] leading-tight uppercase tracking-wider font-medium rounded-full bg-[#0D0D0D]/90 text-[#B0E454] border border-[#B0E454]/40 truncate max-w-full min-w-0">
                                {project.category}
                            </span>
                        </div>
                    )}
                </div>

                <div className="px-2 pt-5 pb-2 flex-1 flex flex-col">
                    <div className="flex items-center justify-between text-xs text-[#EAFFD0]/70 uppercase tracking-widest font-medium mb-2 gap-2">
                        <span className="truncate">{project.location}</span>
                        <span className="shrink-0">{project.area_size} &middot; {project.year}</span>
                    </div>
                    <h3 className="font-serif text-2xl leading-[1.25] min-h-[2.5em] line-clamp-2 text-[#EAFFD0] group-hover:text-[#B0E454] transition-colors duration-300 ease-out break-words">
                        {project.title}
                    </h3>
                    <p
                        className="mt-2 text-sm leading-relaxed min-h-[3.25em] text-[#EAFFD0]/75 line-clamp-2 font-light"
                        aria-hidden={!project.excerpt || undefined}
                    >
                        {project.excerpt || ''}
                    </p>
                </div>
            </Link>
        </InView>
    );
}
