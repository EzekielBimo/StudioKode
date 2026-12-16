import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Plus,
    Search,
    X,
    Edit3,
    Trash2,
    Images,
    MapPin,
    Calendar,
    Award,
    Layers,
    Filter,
    ChevronDown,
} from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { id } from '../../../lib/id';
import { resolveImageUrl } from '../../../lib/media';
import { getProjectPublishStatus } from '../../../lib/projects';

export default function Index({ projects, filters = {} }) {
    const normalizeAdminCategory = (cat) => {
        if (!cat) return '';
        const lower = String(cat).toLowerCase().trim();
        if (lower === 'design' || lower === 'project design' || lower === 'project-design') return 'Project Design';
        if (lower === 'construction' || lower === 'project construction' || lower === 'project-construction') return 'Project Construction';
        return cat;
    };

    const [search, setSearch] = useState(filters?.search || '');
    const [featured, setFeatured] = useState(filters?.featured ?? '');
    const [category, setCategory] = useState(normalizeAdminCategory(filters?.category ?? ''));
    const [deletingId, setDeletingId] = useState(null);
    const [deleteError, setDeleteError] = useState('');

    useEffect(() => {
        setSearch(filters?.search || '');
    }, [filters?.search]);

    useEffect(() => {
        setFeatured(filters?.featured ?? '');
    }, [filters?.featured]);

    useEffect(() => {
        setCategory(normalizeAdminCategory(filters?.category ?? ''));
    }, [filters?.category]);

    // Normalize projects list whether paginated object or raw collection
    const projectList = Array.isArray(projects)
        ? projects
        : projects?.data || [];
    const paginationLinks = !Array.isArray(projects) ? projects?.links : null;

    const applyFilters = (newSearch, newFeatured, newCategory) => {
        const query = {};
        if (newSearch && newSearch.trim() !== '') {
            query.search = newSearch.trim();
        }
        if (newFeatured !== '' && newFeatured !== null && newFeatured !== undefined) {
            query.featured = newFeatured;
        }
        if (newCategory && newCategory !== 'all') {
            query.category = newCategory;
        }

        router.get('/admin/projects', query, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        applyFilters(search, featured, category);
    };

    const handleClearSearch = () => {
        setSearch('');
        applyFilters('', featured, category);
    };

    const handleFeaturedChange = (val) => {
        setFeatured(val);
        applyFilters(search, val, category);
    };

    const handleCategoryChange = (val) => {
        setCategory(val);
        applyFilters(search, featured, val);
    };

    const handleDelete = (project) => {
        if (!window.confirm(id.projects.confirm_delete_message)) {
            return;
        }

        setDeleteError('');
        setDeletingId(project.id);
        router.delete(`/admin/projects/${project.id}`, {
            preserveScroll: true,
            onError: () => {
                setDeleteError('Gagal menghapus proyek. Silakan coba lagi.');
            },
            onFinish: () => setDeletingId(null),
        });
    };

    return (
        <AdminLayout title={id.projects.title}>
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-[#EAFFD0]/15 gap-4">
                <div>
                    <h1 className="font-serif text-3xl sm:text-4xl tracking-tight text-[#EAFFD0]">
                        {id.projects.title}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#EAFFD0]/70 mt-1.5">
                        {id.projects.subtitle}
                    </p>
                </div>
                <div>
                    <Link
                        href="/admin/projects/create"
                        className="inline-flex items-center space-x-2 px-5 py-2.5 min-h-[44px] bg-[#224F10] hover:bg-[#B0E454] text-[#EAFFD0] hover:text-[#0D0D0D] text-xs font-semibold rounded-full border border-[#B0E454]/40 hover:border-[#B0E454] transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                    >
                        <Plus className="w-4 h-4" />
                        <span>{id.projects.create_button}</span>
                    </Link>
                </div>
            </div>

            {/* Filter Toolbar Card */}
            {deleteError && (
                <div role="alert" className="mb-6 p-4 bg-[#0D0D0D] border border-[#B0E454] rounded-2xl text-xs text-[#EAFFD0] flex items-center justify-between gap-3">
                    <span>{deleteError}</span>
                    <button
                        type="button"
                        onClick={() => setDeleteError('')}
                        aria-label="Tutup pesan gagal"
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-[#EAFFD0]/70 hover:text-[#B0E454] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
            <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 rounded-3xl mb-6 p-4 sm:p-5">
                <div className="flex flex-col xl:flex-row xl:items-center gap-4">
                    {/* Search Form */}
                    <form
                        onSubmit={handleSearchSubmit}
                        className="relative w-full xl:flex-1 xl:min-w-[260px]"
                    >
                        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#B0E454] pointer-events-none" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={id.projects.search_placeholder}
                            aria-label={id.projects.search_placeholder}
                            className="w-full pl-11 pr-12 py-2.5 min-h-[44px] text-xs border border-[#EAFFD0]/15 rounded-full bg-[#0D0D0D] text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#EAFFD0]/70 hover:text-[#B0E454] hover:bg-[#224F10]/20 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                aria-label="Hapus pencarian"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </form>

                    {/* Category & Featured Filter Dropdowns */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:flex xl:items-center gap-3 xl:gap-4 shrink-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
                            <label
                                htmlFor="admin-filter-category"
                                className="inline-flex items-center space-x-1.5 text-xs text-[#EAFFD0]/70 shrink-0"
                            >
                                <Filter className="w-3.5 h-3.5 text-[#B0E454] shrink-0" />
                                <span>Kategori</span>
                            </label>
                            <div className="relative flex-1 xl:flex-initial">
                                <select
                                    id="admin-filter-category"
                                    value={category}
                                    onChange={(e) => handleCategoryChange(e.target.value)}
                                    aria-label={id.projects.table.category || 'Kategori'}
                                    className="w-full xl:w-auto xl:min-w-[180px] appearance-none text-xs pl-4 pr-10 py-2.5 min-h-[44px] border border-[#EAFFD0]/15 rounded-full bg-[#0D0D0D] text-[#EAFFD0] hover:border-[#B0E454]/40 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out cursor-pointer"
                                >
                                    <option value="">{id.projects.filter_all_categories || 'Semua Kategori'}</option>
                                    <option value="Project Design">{id.projects.filter_category_design || 'Project Design'}</option>
                                    <option value="Project Construction">{id.projects.filter_category_construction || 'Project Construction'}</option>
                                </select>
                                <ChevronDown className="w-4 h-4 text-[#B0E454] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 min-w-0">
                            <label
                                htmlFor="admin-filter-featured"
                                className="inline-flex items-center text-xs text-[#EAFFD0]/70 shrink-0"
                            >
                                <span>Unggulan</span>
                            </label>
                            <div className="relative flex-1 xl:flex-initial">
                                <select
                                    id="admin-filter-featured"
                                    value={featured}
                                    onChange={(e) => handleFeaturedChange(e.target.value)}
                                    aria-label={id.projects.table.featured}
                                    className="w-full xl:w-auto xl:min-w-[195px] appearance-none text-xs pl-4 pr-10 py-2.5 min-h-[44px] border border-[#EAFFD0]/15 rounded-full bg-[#0D0D0D] text-[#EAFFD0] hover:border-[#B0E454]/40 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out cursor-pointer"
                                >
                                    <option value="">{id.projects.filter_all_featured}</option>
                                    <option value="1">{id.projects.filter_featured}</option>
                                    <option value="0">{id.projects.filter_standard}</option>
                                </select>
                                <ChevronDown className="w-4 h-4 text-[#B0E454] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Projects Table Card */}
            <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 rounded-3xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[#EAFFD0]/15 bg-[#0D0D0D] text-[11px] uppercase tracking-wider text-[#B0E454] font-semibold">
                                <th className="py-3 px-4 w-20">{id.projects.table.thumbnail}</th>
                                <th className="py-3 px-4">{id.projects.table.title}</th>
                                <th className="py-3 px-4">{id.projects.table.category || 'Kategori'}</th>
                                <th className="py-3 px-4">{id.projects.table.location}</th>
                                <th className="py-3 px-4">{id.projects.table.area}</th>
                                <th className="py-3 px-4 text-center">{id.projects.table.status}</th>
                                <th className="py-3 px-4 text-center">{id.projects.table.featured}</th>
                                <th className="py-3 px-4 text-center">{id.projects.table.images_count}</th>
                                <th className="py-3 px-4 text-right">{id.projects.table.actions}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAFFD0]/10 text-xs">
                            {projectList.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="py-12 text-center text-[#EAFFD0]/70">
                                        <Layers className="w-10 h-10 mx-auto text-[#B0E454]/60 mb-2" />
                                        <p className="text-sm font-medium text-[#EAFFD0]">
                                            {search || featured !== '' || category !== ''
                                                ? id.projects.empty_filtered
                                                : id.projects.empty_state}
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                projectList.map((project) => {
                                    const publishStatus = getProjectPublishStatus(project.published_at);
                                    const isFeatured = Boolean(project.is_featured);
                                    const imagesCount = project.images_count ?? (project.images ? project.images.length : 0);

                                    return (
                                        <tr
                                            key={project.id}
                                            className="hover:bg-[#224F10]/15 transition-colors duration-300 ease-out"
                                        >
                                            {/* Thumbnail */}
                                            <td className="py-3 px-4">
                                                <div className="w-16 h-12 aspect-[4/3] rounded-xl overflow-hidden bg-[#0D0D0D] border border-[#EAFFD0]/15 shrink-0">
                                                    <img
                                                        src={resolveImageUrl(project.cover_image)}
                                                        alt={project.title}
                                                        className="w-full h-full object-cover"
                                                        loading="lazy"
                                                        decoding="async"
                                                    />
                                                </div>
                                            </td>

                                            {/* Title & Client */}
                                            <td className="py-3 px-4">
                                                <div className="font-medium text-[#EAFFD0]">
                                                    <Link
                                                        href={`/admin/projects/${project.id}/edit`}
                                                        className="inline-flex items-center min-h-[44px] hover:text-[#B0E454] rounded-lg transition-colors duration-300 ease-out font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                                    >
                                                        {project.title}
                                                    </Link>
                                                </div>
                                                {project.client ? (
                                                    <div className="text-[11px] text-[#EAFFD0]/70 mt-0.5">
                                                        {project.client}
                                                    </div>
                                                ) : (
                                                    <div className="text-[11px] text-[#EAFFD0]/65 italic mt-0.5">
                                                        Klien privat
                                                    </div>
                                                )}
                                            </td>

                                            {/* Category */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                <span className="px-3 py-1 rounded-full text-[10px] font-medium tracking-wide bg-[#224F10]/20 text-[#EAFFD0] border border-[#EAFFD0]/15">
                                                    {project.category || 'Project Design'}
                                                </span>
                                            </td>

                                            {/* Location & Year */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                <div className="flex items-center space-x-1.5 text-[#EAFFD0]">
                                                    <MapPin className="w-3.5 h-3.5 text-[#B0E454] shrink-0" />
                                                    <span>{project.location}</span>
                                                </div>
                                                <div className="flex items-center space-x-1 text-[11px] text-[#EAFFD0]/70 mt-0.5">
                                                    <Calendar className="w-3 h-3 text-[#EAFFD0]/65 shrink-0" />
                                                    <span>{project.year}</span>
                                                </div>
                                            </td>

                                            {/* Area */}
                                            <td className="py-3 px-4 font-sans tabular-nums text-[11px] text-[#EAFFD0]/75 whitespace-nowrap">
                                                {project.area_size}
                                            </td>

                                            {/* Publication Status */}
                                            <td className="py-3 px-4 text-center whitespace-nowrap">
                                                {publishStatus === 'published' ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#224F10] text-[#EAFFD0] border border-[#B0E454]/40">
                                                        {id.status.terbit}
                                                    </span>
                                                ) : publishStatus === 'scheduled' ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#224F10]/15 text-[#EAFFD0]/75 border border-[#EAFFD0]/15">
                                                        {id.status.terjadwal}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#0D0D0D] text-[#EAFFD0]/70 border border-[#EAFFD0]/20">
                                                        {id.status.draf}
                                                    </span>
                                                )}
                                            </td>

                                            {/* Featured Status */}
                                            <td className="py-3 px-4 text-center whitespace-nowrap">
                                                {isFeatured ? (
                                                    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#B0E454]/15 text-[#B0E454] border border-[#B0E454]/40">
                                                        <Award className="w-3 h-3 text-[#B0E454]" />
                                                        <span>{id.status.unggulan}</span>
                                                    </span>
                                                ) : (
                                                    <span className="text-[#EAFFD0]/65 text-xs">-</span>
                                                )}
                                            </td>

                                            {/* Gallery Count */}
                                            <td className="py-3 px-4 text-center whitespace-nowrap">
                                                <Link
                                                    href={`/admin/projects/${project.id}/edit#gallery`}
                                                    className="inline-flex items-center space-x-1 px-3.5 py-2 min-h-[44px] rounded-full text-[11px] font-medium bg-[#224F10]/20 text-[#EAFFD0] border border-[#EAFFD0]/15 hover:bg-[#224F10]/40 hover:border-[#B0E454]/40 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                                >
                                                    <Images className="w-3 h-3 text-[#B0E454]" />
                                                    <span>{imagesCount} Foto</span>
                                                </Link>
                                            </td>

                                            {/* Actions */}
                                            <td className="py-3 px-4 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end space-x-2">
                                                    <Link
                                                        href={`/admin/projects/${project.id}/edit`}
                                                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#B0E454] hover:bg-[#B0E454] hover:text-[#0D0D0D] rounded-full border border-[#EAFFD0]/15 hover:border-[#B0E454] transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                                        title={id.common.edit}
                                                        aria-label={id.common.edit}
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </Link>
                                                    <Link
                                                        href={`/admin/projects/${project.id}/edit#gallery`}
                                                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#EAFFD0] hover:bg-[#B0E454] hover:text-[#0D0D0D] rounded-full border border-[#EAFFD0]/15 hover:border-[#B0E454] transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                                        title={id.projects.manage_gallery}
                                                        aria-label={id.projects.manage_gallery}
                                                    >
                                                        <Images className="w-3.5 h-3.5" />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(project)}
                                                        disabled={deletingId === project.id}
                                                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#EAFFD0] bg-[#0D0D0D] hover:text-[#B0E454] hover:bg-[#224F10]/20 rounded-full border border-[#EAFFD0]/20 hover:border-[#B0E454] disabled:opacity-50 transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                                        title={id.common.delete}
                                                        aria-label={id.common.delete}
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {paginationLinks && paginationLinks.length > 3 && (
                    <div className="p-4 sm:p-5 border-t border-[#EAFFD0]/15 flex items-center justify-between">
                        <div className="flex items-center space-x-1.5 mx-auto sm:mx-0">
                            {paginationLinks.map((link, idx) =>
                                link.url ? (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-3.5 py-2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-xs rounded-full border transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] ${
                                            link.active
                                                ? 'bg-[#224F10] text-[#EAFFD0] border-[#B0E454]/40'
                                                : 'text-[#EAFFD0]/70 border-[#EAFFD0]/15 hover:bg-[#224F10]/20 hover:text-[#EAFFD0] hover:border-[#B0E454]/40'
                                        }`}
                                    />
                                ) : (
                                    <span
                                        key={idx}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className="px-3.5 py-2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-xs rounded-full border border-transparent text-[#EAFFD0]/65"
                                    />
                                )
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
