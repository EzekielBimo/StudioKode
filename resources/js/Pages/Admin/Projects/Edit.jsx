import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import {
    ArrowLeft,
    UploadCloud,
    X,
    Award,
    Calendar,
    Check,
    AlertCircle,
    Info,
    ImageIcon,
    Layers,
    Images,
    RefreshCw,
} from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { id } from '../../../lib/id';
import { resolveImageUrl } from '../../../lib/media';
import {
    getProjectPublishStatus,
    formatLocalDatetimeInput,
    localDatetimeInputToUtcIso,
} from '../../../lib/projects';
import ProjectGalleryManager from '../../../Components/Admin/ProjectGalleryManager';

export default function Edit({ project }) {
    const [activeTab, setActiveTab] = useState('details');
    const [autoSlug, setAutoSlug] = useState(false);
    const [coverPreview, setCoverPreview] = useState(null);
    const [masterplanPreview, setMasterplanPreview] = useState(null);
    const [fileErrors, setFileErrors] = useState({ cover_image: '', masterplan_image: '' });
    const errorSummaryRef = useRef(null);
    const syncedProjectKeyRef = useRef(`${project.id}:${project.updated_at || ''}`);

    // Read URL hash on mount to switch to gallery tab if #gallery
    useEffect(() => {
        if (typeof window !== 'undefined' && window.location.hash === '#gallery') {
            setActiveTab('gallery');
        }
    }, []);

    // Format published_at for datetime-local input
    const formatPublishedAt = (val) => formatLocalDatetimeInput(val);

    const { data, setData, post, processing, errors, transform, clearErrors } = useForm({
        _method: 'PUT',
        title: project.title || '',
        slug: project.slug || '',
        excerpt: project.excerpt || '',
        description: project.description || '',
        client: project.client || '',
        location: project.location || '',
        year: project.year || new Date().getFullYear(),
        area_size: project.area_size || '',
        category: project.category || 'Project Design',
        cover_image: null,
        masterplan_image: null,
        is_featured: Boolean(project.is_featured),
        published_at: formatPublishedAt(project.published_at),
    });

    // Keep form synchronized if project prop refreshes without full remount
    useEffect(() => {
        const nextKey = `${project.id}:${project.updated_at || ''}`;
        if (syncedProjectKeyRef.current === nextKey) return;
        syncedProjectKeyRef.current = nextKey;

        setData({
            _method: 'PUT',
            title: project.title || '',
            slug: project.slug || '',
            excerpt: project.excerpt || '',
            description: project.description || '',
            client: project.client || '',
            location: project.location || '',
            year: project.year || new Date().getFullYear(),
            area_size: project.area_size || '',
            category: project.category || 'Project Design',
            cover_image: null,
            masterplan_image: null,
            is_featured: Boolean(project.is_featured),
            published_at: formatPublishedAt(project.published_at),
        });
        setCoverPreview(null);
        setMasterplanPreview(null);
        setFileErrors({ cover_image: '', masterplan_image: '' });
    }, [project.id, project.updated_at]);

    const slugify = (text) => {
        return text
            .toString()
            .toLowerCase()
            .trim()
            .replace(/\s+/g, '-')
            .replace(/[^\w\-]+/g, '')
            .replace(/\-\-+/g, '-')
            .replace(/^-+/, '')
            .replace(/-+$/, '');
    };

    const handleTitleChange = (e) => {
        const titleVal = e.target.value;
        setData((prev) => ({
            ...prev,
            title: titleVal,
            slug: autoSlug ? slugify(titleVal) : prev.slug,
        }));
    };

    const handleSlugChange = (e) => {
        setAutoSlug(false);
        setData('slug', e.target.value);
    };

    const validateImageFile = (file) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
        if (file.type && !allowedTypes.includes(file.type)) {
            return 'Format gambar harus berupa JPG, JPEG, PNG, atau WEBP.';
        }
        if (file.size > 10 * 1024 * 1024) {
            return 'Ukuran gambar maksimal 10 MB.';
        }
        return '';
    };

    const handleCoverChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const errMsg = validateImageFile(file);
        if (errMsg) {
            setFileErrors((prev) => ({ ...prev, cover_image: errMsg }));
            e.target.value = '';
            return;
        }

        setFileErrors((prev) => ({ ...prev, cover_image: '' }));
        clearErrors('cover_image');
        setData('cover_image', file);
        if (coverPreview) URL.revokeObjectURL(coverPreview);
        setCoverPreview(URL.createObjectURL(file));
    };

    const handleCancelNewCover = () => {
        if (coverPreview) URL.revokeObjectURL(coverPreview);
        setCoverPreview(null);
        setFileErrors((prev) => ({ ...prev, cover_image: '' }));
        setData('cover_image', null);
    };

    const handleMasterplanChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const errMsg = validateImageFile(file);
        if (errMsg) {
            setFileErrors((prev) => ({ ...prev, masterplan_image: errMsg }));
            e.target.value = '';
            return;
        }

        setFileErrors((prev) => ({ ...prev, masterplan_image: '' }));
        clearErrors('masterplan_image');
        setData('masterplan_image', file);
        if (masterplanPreview) URL.revokeObjectURL(masterplanPreview);
        setMasterplanPreview(URL.createObjectURL(file));
    };

    const handleCancelNewMasterplan = () => {
        if (masterplanPreview) URL.revokeObjectURL(masterplanPreview);
        setMasterplanPreview(null);
        setFileErrors((prev) => ({ ...prev, masterplan_image: '' }));
        setData('masterplan_image', null);
    };

    const handlePublishNow = () => {
        setData('published_at', formatLocalDatetimeInput(new Date()));
    };

    const handleSaveDraft = () => {
        setData('published_at', '');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        transform((formData) => {
            const payload = {
                ...formData,
                published_at: localDatetimeInputToUtcIso(formData.published_at),
            };
            if (!payload.cover_image) {
                delete payload.cover_image;
            }
            if (!payload.masterplan_image) {
                delete payload.masterplan_image;
            }
            return payload;
        });
        // Method spoofing via POST to support multipart/form-data with PUT semantics
        post(`/admin/projects/${project.id}`, {
            forceFormData: true,
            onError: () => {
                if (typeof errorSummaryRef.current?.scrollIntoView === 'function') {
                    errorSummaryRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            },
        });
    };

    const errorEntries = Object.entries(errors).filter(([, msg]) => Boolean(msg));

    const galleryCount = project.images ? project.images.length : (project.images_count ?? 0);
    const publishStatus = getProjectPublishStatus(project.published_at);
    const isPublished = publishStatus === 'published';

    return (
        <AdminLayout title={`${id.projects.edit_title}: ${project.title}`}>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-[#EAFFD0]/15 gap-4">
                <div className="flex items-center space-x-3">
                    <Link
                        href="/admin/projects"
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#EAFFD0]/70 hover:text-[#0D0D0D] hover:bg-[#B0E454] border border-[#EAFFD0]/15 hover:border-[#B0E454] rounded-full transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                        title={id.common.back}
                        aria-label={id.common.back}
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <div className="flex items-center space-x-2">
                            <h1 className="font-serif text-2xl sm:text-3xl tracking-tight text-[#EAFFD0]">
                                {project.title}
                            </h1>
                            {project.is_featured && (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#B0E454]/15 text-[#B0E454] border border-[#B0E454]/40">
                                    <Award className="w-3 h-3 text-[#B0E454]" />
                                    <span>{id.status.unggulan}</span>
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-[#EAFFD0]/70 mt-1">
                            {id.projects.edit_subtitle}
                        </p>
                    </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-auto">
                    {isPublished ? (
                        <a
                            href={`/projects/${project.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] text-xs text-[#EAFFD0] bg-[#224F10]/20 border border-[#EAFFD0]/15 rounded-full hover:bg-[#224F10]/40 hover:border-[#B0E454]/40 transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                        >
                            {id.nav.view_site}
                        </a>
                    ) : (
                        <span className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] text-xs text-[#EAFFD0]/75 bg-[#224F10]/15 border border-[#EAFFD0]/15 rounded-full">
                            {publishStatus === 'scheduled'
                                ? `${id.status.terjadwal} (Belum Terbit)`
                                : `${id.status.draf} (Belum Terbit)`}
                        </span>
                    )}
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center space-x-2 border-b border-[#EAFFD0]/15 mb-6 pb-3">
                <button
                    type="button"
                    onClick={() => {
                        setActiveTab('details');
                        if (typeof window !== 'undefined') window.history.replaceState(null, '', window.location.pathname + window.location.search);
                    }}
                    className={`px-4 py-2 min-h-[44px] text-xs font-semibold rounded-full border transition-all duration-300 ease-out flex items-center space-x-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] ${
                        activeTab === 'details'
                            ? 'bg-[#224F10] border-[#B0E454]/40 text-[#EAFFD0]'
                            : 'border-transparent text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/20'
                    }`}
                >
                    <Layers className="w-4 h-4" />
                    <span>{id.projects.tabs.details}</span>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setActiveTab('gallery');
                        if (typeof window !== 'undefined') window.location.hash = 'gallery';
                    }}
                    className={`px-4 py-2 min-h-[44px] text-xs font-semibold rounded-full border transition-all duration-300 ease-out flex items-center space-x-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] ${
                        activeTab === 'gallery'
                            ? 'bg-[#224F10] border-[#B0E454]/40 text-[#EAFFD0]'
                            : 'border-transparent text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/20'
                    }`}
                >
                    <Images className="w-4 h-4" />
                    <span>{id.projects.tabs.gallery}</span>
                    <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-[#224F10]/20 text-[#B0E454] border border-[#B0E454]/40">
                        {galleryCount}
                    </span>
                </button>
            </div>

            {/* Tab 1: Project Details Form */}
            {activeTab === 'details' && (
                <form onSubmit={handleSubmit}>
                    {errorEntries.length > 0 && (
                        <div
                            ref={errorSummaryRef}
                            id="form-error-summary"
                            role="alert"
                            className="mb-6 p-5 bg-[#0D0D0D] border border-[#B0E454] rounded-3xl text-[#EAFFD0]"
                        >
                            <div className="flex items-start space-x-3">
                                <AlertCircle className="w-5 h-5 text-[#B0E454] shrink-0 mt-0.5" />
                                <div className="space-y-1.5">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B0E454]">
                                        Gagal memperbarui proyek. Periksa data berikut:
                                    </p>
                                    <ul className="list-disc list-inside text-xs text-[#EAFFD0] space-y-1">
                                        {errorEntries.map(([field, message]) => (
                                            <li key={field}>{message}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Details (2 Cols) */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Title & Slug Card */}
                            <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 p-6 sm:p-8 rounded-3xl space-y-5">
                                <div>
                                    <label htmlFor="project-title" className="block text-xs font-semibold uppercase tracking-wider text-[#EAFFD0]/75 mb-1.5">
                                        {id.projects.fields.title} <span className="text-[#B0E454]">*</span>
                                    </label>
                                    <input
                                        id="project-title"
                                        type="text"
                                        value={data.title}
                                        onChange={handleTitleChange}
                                        placeholder={id.projects.fields.title_placeholder}
                                        className={`w-full text-sm px-4 py-2.5 min-h-[44px] border rounded-2xl bg-[#224F10]/15 text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                            errors.title
                                                ? 'border-[#B0E454]'
                                                : 'border-[#EAFFD0]/15'
                                        }`}
                                    />
                                    {errors.title && (
                                        <p role="alert" className="text-xs text-[#B0E454] font-medium mt-1">{errors.title}</p>
                                    )}
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label htmlFor="project-slug" className="block text-xs font-semibold uppercase tracking-wider text-[#EAFFD0]/75">
                                            {id.projects.fields.slug}
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const nextVal = !autoSlug;
                                                setAutoSlug(nextVal);
                                                if (nextVal) {
                                                    setData('slug', slugify(data.title));
                                                }
                                            }}
                                            className="text-[11px] text-[#EAFFD0]/75 hover:text-[#B0E454] px-3.5 py-2 min-h-[44px] rounded-full bg-[#0D0D0D] border border-[#EAFFD0]/15 hover:border-[#B0E454]/40 flex items-center space-x-1.5 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                        >
                                            <span className={`w-2 h-2 rounded-full ${autoSlug ? 'bg-[#B0E454]' : 'bg-[#EAFFD0]/40'}`} />
                                            <span>{autoSlug ? id.projects.fields.auto_slug : id.projects.fields.manual_slug}</span>
                                        </button>
                                    </div>
                                    <input
                                        id="project-slug"
                                        type="text"
                                        value={data.slug}
                                        onChange={handleSlugChange}
                                        placeholder={id.projects.fields.slug_placeholder}
                                        className={`w-full text-xs font-sans px-4 py-2.5 min-h-[44px] border rounded-2xl bg-[#0D0D0D] text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                            errors.slug
                                                ? 'border-[#B0E454]'
                                                : 'border-[#EAFFD0]/15'
                                        }`}
                                    />
                                    {errors.slug && (
                                        <p role="alert" className="text-xs text-[#B0E454] font-medium mt-1">{errors.slug}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="project-excerpt" className="block text-xs font-semibold uppercase tracking-wider text-[#EAFFD0]/75 mb-1.5">
                                        {id.projects.fields.excerpt}
                                    </label>
                                    <textarea
                                        id="project-excerpt"
                                        rows="2"
                                        value={data.excerpt}
                                        onChange={(e) => setData('excerpt', e.target.value)}
                                        placeholder={id.projects.fields.excerpt_placeholder}
                                        aria-invalid={Boolean(errors.excerpt)}
                                        aria-describedby={errors.excerpt ? 'project-excerpt-error' : undefined}
                                        className={`w-full text-xs px-4 py-3 min-h-[44px] border rounded-2xl bg-[#224F10]/15 text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                            errors.excerpt
                                                ? 'border-[#B0E454]'
                                                : 'border-[#EAFFD0]/15'
                                        }`}
                                    />
                                    {errors.excerpt && (
                                        <p id="project-excerpt-error" role="alert" className="text-xs text-[#B0E454] font-medium mt-1">
                                            {errors.excerpt}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="project-description" className="block text-xs font-semibold uppercase tracking-wider text-[#EAFFD0]/75 mb-1.5">
                                        {id.projects.fields.description} <span className="text-[#B0E454]">*</span>
                                    </label>
                                    <textarea
                                        id="project-description"
                                        rows="6"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder={id.projects.fields.description_placeholder}
                                        className={`w-full text-xs px-4 py-3 min-h-[44px] border rounded-2xl bg-[#224F10]/15 text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                            errors.description
                                                ? 'border-[#B0E454]'
                                                : 'border-[#EAFFD0]/15'
                                        }`}
                                    />
                                    {errors.description && (
                                        <p role="alert" className="text-xs text-[#B0E454] font-medium mt-1">{errors.description}</p>
                                    )}
                                </div>
                            </div>

                            {/* Architectural Metadata Grid */}
                            <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 p-6 sm:p-8 rounded-3xl">
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#B0E454] pb-3 border-b border-[#EAFFD0]/15 mb-5">
                                    Parameter Arsitektur & Spesifikasi Lahan
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="project-location" className="block text-xs font-medium text-[#EAFFD0]/75 mb-1.5">
                                        {id.projects.fields.location} <span className="text-[#B0E454]">*</span>
                                    </label>
                                    <input
                                        id="project-location"
                                        type="text"
                                        value={data.location}
                                        onChange={(e) => setData('location', e.target.value)}
                                        placeholder={id.projects.fields.location_placeholder}
                                        className={`w-full text-xs px-4 py-2.5 min-h-[44px] border rounded-2xl bg-[#224F10]/15 text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                            errors.location
                                                ? 'border-[#B0E454]'
                                                : 'border-[#EAFFD0]/15'
                                        }`}
                                    />
                                    {errors.location && (
                                        <p role="alert" className="text-xs text-[#B0E454] font-medium mt-1">{errors.location}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="project-area-size" className="block text-xs font-medium text-[#EAFFD0]/75 mb-1.5">
                                        {id.projects.fields.area_size} <span className="text-[#B0E454]">*</span>
                                    </label>
                                    <input
                                        id="project-area-size"
                                        type="text"
                                        value={data.area_size}
                                        onChange={(e) => setData('area_size', e.target.value)}
                                        placeholder={id.projects.fields.area_size_placeholder}
                                        className={`w-full text-xs px-4 py-2.5 min-h-[44px] border rounded-2xl bg-[#224F10]/15 text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                            errors.area_size
                                                ? 'border-[#B0E454]'
                                                : 'border-[#EAFFD0]/15'
                                        }`}
                                    />
                                    {errors.area_size && (
                                        <p role="alert" className="text-xs text-[#B0E454] font-medium mt-1">{errors.area_size}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="project-year" className="block text-xs font-medium text-[#EAFFD0]/75 mb-1.5">
                                        {id.projects.fields.year} <span className="text-[#B0E454]">*</span>
                                    </label>
                                    <input
                                        id="project-year"
                                        type="number"
                                        min="1900"
                                        max="2100"
                                        value={data.year}
                                        onChange={(e) => setData('year', e.target.value)}
                                        placeholder={id.projects.fields.year_placeholder}
                                        className={`w-full text-xs px-4 py-2.5 min-h-[44px] border rounded-2xl bg-[#224F10]/15 text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                            errors.year
                                                ? 'border-[#B0E454]'
                                                : 'border-[#EAFFD0]/15'
                                        }`}
                                    />
                                    {errors.year && (
                                        <p role="alert" className="text-xs text-[#B0E454] font-medium mt-1">{errors.year}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="project-client" className="block text-xs font-medium text-[#EAFFD0]/75 mb-1.5">
                                        {id.projects.fields.client}
                                    </label>
                                    <input
                                        id="project-client"
                                        type="text"
                                        value={data.client}
                                        onChange={(e) => setData('client', e.target.value)}
                                        placeholder={id.projects.fields.client_placeholder}
                                        aria-invalid={Boolean(errors.client)}
                                        aria-describedby={errors.client ? 'project-client-error' : undefined}
                                        className={`w-full text-xs px-4 py-2.5 min-h-[44px] border rounded-2xl bg-[#224F10]/15 text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                            errors.client
                                                ? 'border-[#B0E454]'
                                                : 'border-[#EAFFD0]/15'
                                        }`}
                                    />
                                    {errors.client && (
                                        <p id="project-client-error" role="alert" className="text-xs text-[#B0E454] font-medium mt-1">
                                            {errors.client}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Settings & Visual Assets (1 Col) */}
                    <div className="space-y-6">
                        {/* Publish & Featured Status Card */}
                        <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 p-6 sm:p-7 rounded-3xl space-y-5">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#B0E454] pb-3 border-b border-[#EAFFD0]/15">
                                Status & Pengaturan
                            </h2>

                            {/* Category Selector */}
                            <div>
                                <label htmlFor="project-category" className="block text-xs font-semibold text-[#EAFFD0]/75 mb-1.5">
                                    {id.projects.fields.category || 'Kategori Proyek'} <span className="text-[#B0E454]">*</span>
                                </label>
                                <select
                                    id="project-category"
                                    value={data.category}
                                    onChange={(e) => setData('category', e.target.value)}
                                    aria-invalid={Boolean(errors.category)}
                                    aria-describedby={errors.category ? 'project-category-error' : undefined}
                                    className={`w-full text-xs px-4 py-2.5 min-h-[44px] border rounded-2xl bg-[#0D0D0D] text-[#EAFFD0] focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] transition-all duration-300 ease-out ${
                                        errors.category
                                            ? 'border-[#B0E454]'
                                            : 'border-[#EAFFD0]/15'
                                    }`}
                                >
                                    <option value="Project Design">Project Design</option>
                                    <option value="Project Construction">Project Construction</option>
                                </select>
                                {errors.category && (
                                    <p id="project-category-error" role="alert" className="text-xs text-[#B0E454] font-medium mt-1">
                                        {errors.category}
                                    </p>
                                )}
                            </div>

                            {/* Featured Toggle */}
                            <div className="flex items-start space-x-3 pt-1">
                                <label htmlFor="is_featured_edit" className="flex items-start space-x-3 text-xs cursor-pointer select-none min-h-[44px] py-1">
                                    <input
                                        type="checkbox"
                                        id="is_featured_edit"
                                        checked={Boolean(data.is_featured)}
                                        onChange={(e) => setData('is_featured', e.target.checked)}
                                        className="peer sr-only"
                                    />
                                    <span className="mt-0.5 w-4 h-4 shrink-0 rounded-md border border-[#EAFFD0]/20 bg-[#0D0D0D] flex items-center justify-center transition-all duration-300 ease-out peer-checked:bg-[#224F10] peer-checked:border-[#B0E454] peer-focus-visible:ring-2 peer-focus-visible:ring-[#B0E454]">
                                        {Boolean(data.is_featured) && (
                                            <svg className="w-3 h-3 text-[#EAFFD0]" viewBox="0 0 12 12" fill="none">
                                                <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </span>
                                    <div>
                                        <div className="font-semibold text-[#EAFFD0] flex items-center space-x-1">
                                            <Award className="w-3.5 h-3.5 text-[#B0E454]" />
                                            <span>{id.projects.fields.is_featured}</span>
                                        </div>
                                        <p className="text-[11px] text-[#EAFFD0]/70 mt-0.5">
                                            {id.projects.fields.is_featured_hint}
                                        </p>
                                    </div>
                                </label>
                            </div>

                            {/* Publication Date */}
                            <div className="pt-3 border-t border-[#EAFFD0]/15">
                                <label htmlFor="project-published-at" className="block text-xs font-semibold text-[#EAFFD0]/75 mb-1.5">
                                    {id.projects.fields.published_at}
                                </label>
                                <input
                                    id="project-published-at"
                                    type="datetime-local"
                                    value={data.published_at}
                                    onChange={(e) => setData('published_at', e.target.value)}
                                    aria-invalid={Boolean(errors.published_at)}
                                    aria-describedby={errors.published_at ? 'project-published-at-error' : undefined}
                                    className={`w-full text-xs px-4 py-2.5 min-h-[44px] border rounded-2xl bg-[#0D0D0D] text-[#EAFFD0] focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] [color-scheme:dark] transition-all duration-300 ease-out ${
                                        errors.published_at
                                            ? 'border-[#B0E454]'
                                            : 'border-[#EAFFD0]/15'
                                    }`}
                                />
                                {errors.published_at && (
                                    <p id="project-published-at-error" role="alert" className="text-xs text-[#B0E454] font-medium mt-1">
                                        {errors.published_at}
                                    </p>
                                )}
                                <div className="flex flex-wrap items-center gap-2 mt-3">
                                    <button
                                        type="button"
                                        onClick={handlePublishNow}
                                        className="text-[11px] text-[#EAFFD0] hover:text-[#0D0D0D] px-3.5 py-2 min-h-[44px] rounded-full border border-[#B0E454]/40 bg-[#224F10] hover:bg-[#B0E454] hover:border-[#B0E454] transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                    >
                                        {id.projects.fields.publish_now}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSaveDraft}
                                        className="text-[11px] text-[#EAFFD0]/75 hover:text-[#EAFFD0] px-3.5 py-2 min-h-[44px] rounded-full border border-[#EAFFD0]/15 bg-[#0D0D0D] hover:bg-[#224F10]/20 hover:border-[#B0E454]/40 transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                    >
                                        {id.projects.fields.set_as_draft}
                                    </button>
                                </div>
                                <p className="text-[11px] text-[#EAFFD0]/70 mt-1.5">
                                    {id.projects.fields.published_at_help}
                                </p>
                            </div>
                        </div>

                        {/* Cover Image Replacement Card */}
                        <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 p-6 sm:p-7 rounded-3xl space-y-3">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#B0E454]">
                                {id.projects.fields.cover_image}
                            </h2>

                            {coverPreview ? (
                                <div className="space-y-2">
                                    <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#EAFFD0]/15 bg-[#0D0D0D]">
                                        <img
                                            src={coverPreview}
                                            alt="Pratinjau Gambar Baru"
                                            className="w-full h-full object-cover"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleCancelNewCover}
                                            aria-label="Batalkan gambar sampul baru"
                                            className="absolute top-2.5 right-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#0D0D0D]/90 text-[#EAFFD0] border border-[#EAFFD0]/20 rounded-full hover:bg-[#B0E454] hover:text-[#0D0D0D] transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <p className="text-[11px] text-[#EAFFD0] bg-[#224F10]/20 p-2.5 rounded-2xl border border-[#B0E454]/40">
                                        Berkas baru dipilih dan siap diperbarui.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {project.cover_image && (
                                        <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#EAFFD0]/15 bg-[#0D0D0D]">
                                            <img
                                                src={resolveImageUrl(project.cover_image)}
                                                alt="Gambar Sampul Saat Ini"
                                                className="w-full h-full object-cover"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        </div>
                                    )}
                                    <label className="flex items-center justify-center min-h-[44px] border border-[#EAFFD0]/15 rounded-full p-2.5 text-center cursor-pointer bg-[#224F10]/20 hover:bg-[#224F10]/40 hover:border-[#B0E454]/40 focus-within:ring-2 focus-within:ring-[#B0E454] transition-all duration-300 ease-out">
                                        <span className="text-xs font-medium text-[#EAFFD0] flex items-center justify-center space-x-1.5">
                                            <RefreshCw className="w-3.5 h-3.5 text-[#B0E454]" />
                                            <span>{id.projects.fields.replace_image}</span>
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp,image/jpg"
                                            onChange={handleCoverChange}
                                            className="sr-only"
                                        />
                                    </label>
                                </div>
                            )}
                            {(fileErrors.cover_image || errors.cover_image) && (
                                <p role="alert" className="text-xs text-[#B0E454] font-medium">
                                    {fileErrors.cover_image || errors.cover_image}
                                </p>
                            )}
                        </div>

                        {/* Masterplan Image Replacement Card */}
                        <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 p-6 sm:p-7 rounded-3xl space-y-3">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#B0E454]">
                                {id.projects.fields.masterplan_image}
                            </h2>

                            {masterplanPreview ? (
                                <div className="space-y-2">
                                    <div className="relative aspect-video rounded-2xl overflow-hidden border border-[#EAFFD0]/15 bg-[#0D0D0D]">
                                        <img
                                            src={masterplanPreview}
                                            alt="Pratinjau Masterplan Baru"
                                            className="w-full h-full object-cover"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleCancelNewMasterplan}
                                            aria-label="Batalkan gambar masterplan baru"
                                            className="absolute top-2.5 right-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#0D0D0D]/90 text-[#EAFFD0] border border-[#EAFFD0]/20 rounded-full hover:bg-[#B0E454] hover:text-[#0D0D0D] transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <p className="text-[11px] text-[#EAFFD0] bg-[#224F10]/20 p-2.5 rounded-2xl border border-[#B0E454]/40">
                                        Berkas masterplan baru dipilih dan siap diperbarui.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {project.masterplan_image ? (
                                        <div className="aspect-video rounded-2xl overflow-hidden border border-[#EAFFD0]/15 bg-[#0D0D0D]">
                                            <img
                                                src={resolveImageUrl(project.masterplan_image)}
                                                alt="Masterplan Saat Ini"
                                                className="w-full h-full object-cover"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        </div>
                                    ) : (
                                        <div className="py-5 text-center border border-dashed border-[#EAFFD0]/20 bg-[#0D0D0D] rounded-2xl text-xs text-[#EAFFD0]/70">
                                            Belum ada gambar masterplan.
                                        </div>
                                    )}
                                    <label className="flex items-center justify-center min-h-[44px] border border-[#EAFFD0]/15 rounded-full p-2.5 text-center cursor-pointer bg-[#224F10]/20 hover:bg-[#224F10]/40 hover:border-[#B0E454]/40 focus-within:ring-2 focus-within:ring-[#B0E454] transition-all duration-300 ease-out">
                                        <span className="text-xs font-medium text-[#EAFFD0] flex items-center justify-center space-x-1.5">
                                            <UploadCloud className="w-3.5 h-3.5 text-[#B0E454]" />
                                            <span>
                                                {project.masterplan_image
                                                    ? id.projects.fields.replace_image
                                                    : 'Unggah Gambar Masterplan'}
                                            </span>
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp,image/jpg"
                                            onChange={handleMasterplanChange}
                                            className="sr-only"
                                        />
                                    </label>
                                </div>
                            )}
                            {(fileErrors.masterplan_image || errors.masterplan_image) && (
                                <p role="alert" className="text-xs text-[#B0E454] font-medium">
                                    {fileErrors.masterplan_image || errors.masterplan_image}
                                </p>
                            )}
                        </div>

                        {/* Submit Button Bar */}
                        <div className="space-y-2.5 pt-2">
                            {errorEntries.length > 0 && (
                                <p role="alert" className="text-xs text-[#B0E454] bg-[#0D0D0D] border border-[#B0E454]/60 rounded-2xl px-4 py-2.5">
                                    Terdapat {errorEntries.length} kolom yang perlu diperbaiki sebelum disimpan.
                                </p>
                            )}
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full py-3.5 px-6 min-h-[44px] bg-[#224F10] hover:bg-[#B0E454] text-[#EAFFD0] hover:text-[#0D0D0D] text-xs font-semibold rounded-full border border-[#B0E454]/40 hover:border-[#B0E454] disabled:opacity-50 transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            >
                                {processing ? id.projects.updating_button : id.projects.update_button}
                            </button>
                            <Link
                                href="/admin/projects"
                                className="flex items-center justify-center w-full py-3 px-6 min-h-[44px] text-center text-xs text-[#EAFFD0]/75 hover:text-[#EAFFD0] rounded-full border border-[#EAFFD0]/15 bg-[#224F10]/20 hover:bg-[#224F10]/40 hover:border-[#B0E454]/40 transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            >
                                {id.common.cancel}
                            </Link>
                        </div>
                    </div>
                </div>
            </form>
            )}

            {/* Tab 2: Gallery Management */}
            {activeTab === 'gallery' && (
                <ProjectGalleryManager
                    project={project}
                    images={project.images || []}
                />
            )}
        </AdminLayout>
    );
}
