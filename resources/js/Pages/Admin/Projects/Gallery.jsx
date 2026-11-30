import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Layers } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { id } from '../../../lib/id';
import ProjectGalleryManager from '../../../Components/Admin/ProjectGalleryManager';

export default function Gallery({ project }) {
    return (
        <AdminLayout title={`${id.gallery.title}: ${project.title}`}>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-[#EAFFD0]/15 gap-4">
                <div className="flex items-center space-x-3">
                    <Link
                        href={`/admin/projects/${project.id}/edit`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#EAFFD0]/70 hover:text-[#0D0D0D] hover:bg-[#B0E454] border border-[#EAFFD0]/15 hover:border-[#B0E454] rounded-full transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                        title={id.common.back}
                        aria-label={id.common.back}
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <div className="flex items-center space-x-2">
                            <h1 className="font-serif text-2xl sm:text-3xl tracking-tight text-[#EAFFD0]">
                                {id.gallery.title}
                            </h1>
                            <span className="text-xs text-[#B0E454]">
                                ({project.title})
                            </span>
                        </div>
                        <p className="text-xs text-[#EAFFD0]/70 mt-1">
                            {id.gallery.subtitle}
                        </p>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <Link
                        href={`/admin/projects/${project.id}/edit`}
                        className="px-4 py-2 min-h-[44px] text-xs text-[#EAFFD0] bg-[#224F10]/20 border border-[#EAFFD0]/15 rounded-full hover:bg-[#224F10]/40 hover:border-[#B0E454]/40 transition-all duration-300 ease-out inline-flex items-center space-x-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                    >
                        <Layers className="w-3.5 h-3.5" />
                        <span>{id.projects.tabs.details}</span>
                    </Link>
                </div>
            </div>

            {/* Embedded Gallery Manager */}
            <ProjectGalleryManager
                project={project}
                images={project.images || []}
            />
        </AdminLayout>
    );
}
