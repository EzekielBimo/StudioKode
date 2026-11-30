import React from 'react';
import { Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { id } from '../../../lib/id';
import { getProjectPublishStatus } from '../../../lib/projects';
import {
    Layers,
    Award,
    CheckCircle2,
    ArrowUpRight,
    Calendar,
    MapPin,
} from 'lucide-react';

export default function DashboardIndex({ metrics = {}, recent_projects = [] }) {
    const kpiCards = [
        {
            label: id.dashboard.metrics.total_projects,
            value: metrics.total_projects ?? 0,
            icon: Layers,
            href: '/admin/projects',
        },
        {
            label: id.dashboard.metrics.featured_projects,
            value: metrics.featured_projects ?? 0,
            icon: Award,
            href: '/admin/projects?featured=1',
        },
        {
            label: id.dashboard.metrics.published_projects,
            value: metrics.published_projects ?? 0,
            icon: CheckCircle2,
            href: '/admin/projects',
        },
    ];

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            return new Intl.DateTimeFormat('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            }).format(date);
        } catch {
            return dateString;
        }
    };

    return (
        <AdminLayout title={id.dashboard.title}>
            {/* Page Header */}
            <div className="mb-8">
                <h1 className="font-serif text-3xl sm:text-4xl tracking-tight text-[#EAFFD0]">
                    {id.dashboard.title}
                </h1>
                <p className="text-xs sm:text-sm text-[#EAFFD0]/70 mt-1.5 max-w-2xl">
                    {id.dashboard.subtitle}
                </p>
            </div>

            {/* KPI Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-10">
                {kpiCards.map((kpi, idx) => {
                    const Icon = kpi.icon;
                    return (
                        <div
                            key={idx}
                            className="bg-[#224F10]/15 border border-[#EAFFD0]/15 p-6 sm:p-7 hover:border-[#B0E454]/40 transition-all duration-300 ease-out rounded-3xl relative overflow-hidden group"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-[11px] uppercase tracking-wider font-semibold text-[#EAFFD0]/70">
                                    {kpi.label}
                                </span>
                                <div className="p-2.5 rounded-2xl bg-[#224F10]/20 text-[#B0E454] border border-[#B0E454]/40">
                                    <Icon className="w-4 h-4" />
                                </div>
                            </div>
                            <div className="flex items-baseline justify-between">
                                <span className="font-serif text-3xl sm:text-4xl text-[#EAFFD0] font-semibold tracking-tight">
                                    {kpi.value}
                                </span>
                                <Link
                                    href={kpi.href}
                                    aria-label={kpi.label}
                                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-xs font-medium text-[#B0E454] hover:text-[#EAFFD0] group-hover:translate-x-0.5 transition-transform duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                >
                                    <ArrowUpRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Projects Card */}
            <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 rounded-3xl flex flex-col justify-between overflow-hidden">
                <div>
                    <div className="p-5 sm:p-6 border-b border-[#EAFFD0]/15 flex items-center justify-between gap-4">
                        <div>
                            <h2 className="font-serif text-xl tracking-tight text-[#EAFFD0]">
                                {id.dashboard.recent_projects}
                            </h2>
                            <p className="text-[11px] text-[#EAFFD0]/70 mt-0.5">
                                5 proyek portofolio arsitektur terbaru
                            </p>
                        </div>
                        <Link
                            href="/admin/projects"
                            className="min-h-[44px] px-3 rounded-full text-xs font-medium text-[#B0E454] hover:text-[#EAFFD0] inline-flex items-center transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                        >
                            {id.dashboard.view_all_projects}
                            <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                        </Link>
                    </div>

                    {recent_projects.length === 0 ? (
                        <div className="p-8 text-center text-[#EAFFD0]/65 text-xs sm:text-sm">
                            {id.dashboard.no_recent_projects}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-[#0D0D0D] border-b border-[#EAFFD0]/15 text-[#EAFFD0]/70 uppercase text-[10px] tracking-wider">
                                    <tr>
                                        <th className="py-3 px-4 sm:px-6">{id.dashboard.project_columns.title}</th>
                                        <th className="py-3 px-3">{id.dashboard.project_columns.location}</th>
                                        <th className="py-3 px-3">{id.dashboard.project_columns.status}</th>
                                        <th className="py-3 px-4 sm:px-6 text-right">{id.dashboard.project_columns.date}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EAFFD0]/10">
                                    {recent_projects.map((project) => {
                                        const publishStatus = getProjectPublishStatus(project.published_at);

                                        return (
                                            <tr key={project.id} className="hover:bg-[#224F10]/15 transition-colors duration-300 ease-out">
                                                <td className="py-3.5 px-4 sm:px-6">
                                                    <p className="font-medium text-[#EAFFD0]">{project.title}</p>
                                                    {project.is_featured && (
                                                        <span className="inline-flex items-center text-[10px] text-[#B0E454] font-semibold mt-0.5">
                                                            <Award className="w-2.5 h-2.5 mr-1" />
                                                            {id.status.unggulan}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-3 text-[#EAFFD0]/70">
                                                    <div className="flex items-center space-x-1">
                                                        <MapPin className="w-3 h-3 text-[#B0E454]/80 shrink-0" />
                                                        <span className="truncate max-w-[120px]">
                                                            {project.location || '-'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-3">
                                                    {publishStatus === 'published' ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#224F10]/20 text-[#B0E454] border border-[#B0E454]/40">
                                                            {id.status.terbit}
                                                        </span>
                                                    ) : publishStatus === 'scheduled' ? (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#224F10]/15 text-[#EAFFD0]/75 border border-[#EAFFD0]/15">
                                                            {id.status.terjadwal}
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#0D0D0D] text-[#EAFFD0]/70 border border-[#EAFFD0]/20">
                                                            {id.status.draf}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4 sm:px-6 text-right text-[#EAFFD0]/70">
                                                    <div className="inline-flex items-center space-x-1">
                                                        <Calendar className="w-3 h-3 text-[#B0E454]/80" />
                                                        <span>{formatDate(project.created_at)}</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
