import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Reorder, useDragControls } from 'framer-motion';
import {
    GripVertical,
    UploadCloud,
    Trash2,
    Check,
    X,
    Edit2,
    ImageIcon,
    AlertCircle,
    ArrowUpDown,
    CheckCircle2,
} from 'lucide-react';
import { id } from '../../lib/id';
import { resolveImageUrl } from '../../lib/media';

export { resolveImageUrl };

function GalleryItemRow({
    item,
    index,
    onSaveCaption,
    onDelete,
    onClearCaptionError,
    isUpdatingCaption,
    isDeleting,
}) {
    const controls = useDragControls();
    const [isEditing, setIsEditing] = useState(false);
    const [captionText, setCaptionText] = useState(item.caption || '');

    useEffect(() => {
        setCaptionText(item.caption || '');
    }, [item.caption]);

    const handleSave = () => {
        onSaveCaption(item.id, captionText, () => {
            setIsEditing(false);
        });
    };

    const handleStartEdit = () => {
        if (onClearCaptionError) onClearCaptionError();
        setIsEditing(true);
    };

    const handleCancel = () => {
        if (onClearCaptionError) onClearCaptionError();
        setCaptionText(item.caption || '');
        setIsEditing(false);
    };

    return (
        <Reorder.Item
            value={item}
            dragListener={false}
            dragControls={controls}
            className="bg-[#0D0D0D] border border-[#EAFFD0]/15 hover:border-[#B0E454]/40 p-3.5 sm:p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-300 ease-out select-none"
        >
            <div className="flex items-center space-x-3 w-full sm:w-auto flex-1 min-w-0">
                {/* Drag Handle */}
                <button
                    type="button"
                    onPointerDown={(e) => controls.start(e)}
                    aria-label={id.gallery.drag_handle}
                    title={id.gallery.drag_handle}
                    className="cursor-grab active:cursor-grabbing min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#EAFFD0]/70 hover:text-[#B0E454] hover:bg-[#224F10]/20 rounded-full touch-none shrink-0 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                >
                    <GripVertical className="w-5 h-5" />
                </button>

                {/* Sequence badge */}
                <span className="font-sans tabular-nums text-xs font-semibold text-[#B0E454] w-6 text-center shrink-0">
                    #{index + 1}
                </span>

                {/* Image Thumbnail with Fixed Aspect Ratio (prevent CLS) */}
                <div className="w-20 h-15 aspect-[4/3] rounded-xl overflow-hidden bg-[#0D0D0D] border border-[#EAFFD0]/15 shrink-0 relative">
                    <img
                        src={resolveImageUrl(item.image_path)}
                        alt={item.caption || `Foto ${index + 1}`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                    />
                </div>

                {/* Caption / Editable Field */}
                <div className="flex-1 min-w-0 pr-2">
                    {isEditing ? (
                        <div className="flex items-center space-x-2">
                            <input
                                type="text"
                                value={captionText}
                                onChange={(e) => setCaptionText(e.target.value)}
                                placeholder={id.gallery.caption_placeholder}
                                aria-label={id.gallery.caption_label}
                                className="w-full text-xs px-3.5 py-2 min-h-[44px] border border-[#EAFFD0]/15 bg-[#224F10]/15 text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 rounded-2xl focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSave();
                                    if (e.key === 'Escape') handleCancel();
                                }}
                            />
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={isUpdatingCaption}
                                aria-label={id.gallery.caption_save}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center bg-[#224F10] hover:bg-[#B0E454] text-[#EAFFD0] hover:text-[#0D0D0D] border border-[#B0E454]/40 rounded-full disabled:opacity-50 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                title={id.gallery.caption_save}
                            >
                                <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={handleCancel}
                                aria-label={id.common.cancel}
                                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center bg-[#0D0D0D] hover:bg-[#224F10]/30 text-[#EAFFD0] border border-[#EAFFD0]/20 rounded-full transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                title={id.common.cancel}
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center space-x-2 group">
                            <p className="text-xs sm:text-sm text-[#EAFFD0] truncate">
                                {item.caption ? (
                                    <span>{item.caption}</span>
                                ) : (
                                    <span className="italic text-[#EAFFD0]/65 text-xs">
                                        (Belum ada takarir)
                                    </span>
                                )}
                            </p>
                            <button
                                type="button"
                                onClick={handleStartEdit}
                                aria-label={id.common.edit}
                                className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-300 ease-out min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#EAFFD0]/70 hover:text-[#B0E454] rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                title={id.common.edit}
                            >
                                <Edit2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2 self-end sm:self-center shrink-0">
                {!isEditing && (
                    <button
                        type="button"
                        onClick={handleStartEdit}
                        className="px-3.5 py-2 min-h-[44px] text-xs text-[#EAFFD0] hover:text-[#0D0D0D] hover:bg-[#B0E454] rounded-full border border-[#EAFFD0]/15 hover:border-[#B0E454] flex items-center space-x-1.5 transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                    >
                        <Edit2 className="w-3 h-3" />
                        <span>{id.common.edit}</span>
                    </button>
                )}
                <button
                    type="button"
                    onClick={() => onDelete(item)}
                    disabled={isDeleting}
                    className="px-3.5 py-2 min-h-[44px] text-xs text-[#EAFFD0] bg-[#0D0D0D] hover:text-[#B0E454] hover:bg-[#224F10]/20 rounded-full border border-[#EAFFD0]/20 hover:border-[#B0E454] flex items-center space-x-1.5 disabled:opacity-50 transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                >
                    <Trash2 className="w-3 h-3" />
                    <span>{id.common.delete}</span>
                </button>
            </div>
        </Reorder.Item>
    );
}

export default function ProjectGalleryManager({ project, images: initialImages = [] }) {
    const [items, setItems] = useState(initialImages);
    const [hasOrderChanged, setHasOrderChanged] = useState(false);
    const [isSavingOrder, setIsSavingOrder] = useState(false);

    // Upload state
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const [isDraggingOver, setIsDraggingOver] = useState(false);
    const [uploadError, setUploadError] = useState(null);

    // Mutation states
    const [updatingCaptionId, setUpdatingCaptionId] = useState(null);
    const [captionError, setCaptionError] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // Keep items synced if prop changes
    useEffect(() => {
        setItems(initialImages);
        setHasOrderChanged(false);
    }, [initialImages]);

    const handleReorder = (newItems) => {
        setItems(newItems);
        setHasOrderChanged(true);
    };

    const handleSaveOrder = () => {
        if (!hasOrderChanged || isSavingOrder) return;
        setIsSavingOrder(true);

        const orders = items.map((item, index) => ({
            id: item.id,
            sort_order: index + 1,
        }));
        const image_ids = items.map((item) => item.id);

        router.post(
            `/admin/projects/${project.id}/images/reorder`,
            { orders, image_ids },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setHasOrderChanged(false);
                    setIsSavingOrder(false);
                },
                onError: () => {
                    setIsSavingOrder(false);
                },
            }
        );
    };

    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        queueFiles(files);
        e.target.value = '';
    };

    const queueFiles = (files) => {
        setUploadError(null);
        const validExtensions = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
        const newQueue = [];

        for (const file of files) {
            if (!validExtensions.includes(file.type)) {
                setUploadError('Hanya berkas gambar JPG, JPEG, PNG, atau WEBP yang diperbolehkan.');
                continue;
            }
            if (file.size > 5 * 1024 * 1024) {
                setUploadError('Ukuran gambar tidak boleh melebihi 5 MB per berkas.');
                continue;
            }
            newQueue.push({
                file,
                previewUrl: URL.createObjectURL(file),
                caption: '',
            });
        }

        setSelectedFiles((prev) => [...prev, ...newQueue]);
    };

    const handleRemoveQueuedFile = (index) => {
        setSelectedFiles((prev) => {
            const copy = [...prev];
            if (copy[index]?.previewUrl) {
                URL.revokeObjectURL(copy[index].previewUrl);
            }
            copy.splice(index, 1);
            return copy;
        });
    };

    const handleQueuedCaptionChange = (index, value) => {
        setSelectedFiles((prev) => {
            const copy = [...prev];
            copy[index].caption = value;
            return copy;
        });
    };

    const handleUploadQueued = () => {
        if (selectedFiles.length === 0 || isUploading) return;
        setIsUploading(true);
        setUploadError(null);

        const formData = new FormData();
        selectedFiles.forEach((item) => {
            formData.append('images[]', item.file);
            formData.append('captions[]', item.caption || '');
        });

        router.post(`/admin/projects/${project.id}/images`, formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                // Clear previews
                selectedFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
                setSelectedFiles([]);
                setIsUploading(false);
            },
            onError: (err) => {
                setIsUploading(false);
                const firstMsg = Object.values(err)[0];
                setUploadError(firstMsg || 'Gagal mengunggah foto.');
            },
        });
    };

    const handleSaveCaption = (imageId, captionText, callback) => {
        setCaptionError(null);
        setUpdatingCaptionId(imageId);
        router.put(
            `/admin/project-images/${imageId}`,
            { caption: captionText },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setUpdatingCaptionId(null);
                    setCaptionError(null);
                    if (callback) callback();
                },
                onError: (err) => {
                    setUpdatingCaptionId(null);
                    const firstMsg = err && typeof err === 'object' ? Object.values(err)[0] : null;
                    setCaptionError(err?.caption || firstMsg || 'Gagal memperbarui takarir foto.');
                },
            }
        );
    };

    const handleDeleteImage = (item) => {
        if (!window.confirm(id.gallery.delete_confirm_message)) {
            return;
        }

        setDeletingId(item.id);
        router.delete(`/admin/project-images/${item.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeletingId(null);
            },
            onError: () => {
                setDeletingId(null);
            },
        });
    };

    return (
        <div className="space-y-8">
            {/* Multi-upload Dropzone Card */}
            <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 p-6 sm:p-8 rounded-3xl">
                <div className="mb-4">
                    <h2 className="font-serif text-xl tracking-tight text-[#EAFFD0]">
                        {id.gallery.upload_title}
                    </h2>
                    <p className="text-xs text-[#EAFFD0]/70 mt-1">
                        {id.gallery.file_hint}
                    </p>
                </div>

                {uploadError && (
                    <div role="alert" className="mb-4 p-3.5 bg-[#0D0D0D] border border-[#EAFFD0]/20 text-[#EAFFD0] text-xs rounded-2xl flex items-center space-x-2">
                        <AlertCircle className="w-4 h-4 shrink-0 text-[#B0E454]" />
                        <span>{uploadError}</span>
                    </div>
                )}

                {/* Dropzone Container */}
                <div
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingOver(true);
                    }}
                    onDragLeave={() => setIsDraggingOver(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingOver(false);
                        const files = Array.from(e.dataTransfer.files || []);
                        queueFiles(files);
                    }}
                    className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all duration-300 ease-out ${
                        isDraggingOver
                            ? 'border-[#B0E454] bg-[#224F10]/20'
                            : 'border-[#EAFFD0]/20 hover:border-[#B0E454] bg-[#0D0D0D]'
                    }`}
                >
                    <UploadCloud className="w-10 h-10 mx-auto text-[#B0E454] mb-3" />
                    <p className="text-sm font-medium text-[#EAFFD0]">
                        {id.gallery.dropzone_prompt}
                    </p>
                    <p className="text-xs text-[#EAFFD0]/70 mt-1">
                        JPG, PNG, WEBP (maks. 5MB)
                    </p>

                    <label className="mt-4 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 bg-[#224F10] hover:bg-[#B0E454] text-[#EAFFD0] hover:text-[#0D0D0D] text-xs font-semibold rounded-full cursor-pointer border border-[#B0E454]/40 hover:border-[#B0E454] focus-within:ring-2 focus-within:ring-[#B0E454] transition-all duration-300 ease-out">
                        <span>{id.projects.fields.browse_file}</span>
                        <input
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp,image/jpg"
                            onChange={handleFileSelect}
                            className="sr-only"
                        />
                    </label>
                </div>

                {/* Staged Upload Queue */}
                {selectedFiles.length > 0 && (
                    <div className="mt-6 border-t border-[#EAFFD0]/15 pt-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B0E454]">
                                {id.gallery.selected_queue} ({selectedFiles.length})
                            </h3>
                            <button
                                type="button"
                                onClick={() => {
                                    selectedFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
                                    setSelectedFiles([]);
                                }}
                                className="text-xs text-[#EAFFD0]/75 hover:text-[#B0E454] underline transition-colors duration-300 ease-out rounded-full px-3 py-2 min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            >
                                Kosongkan Antrean
                            </button>
                        </div>

                        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                            {selectedFiles.map((staged, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-center space-x-3 p-3.5 bg-[#0D0D0D] border border-[#EAFFD0]/15 rounded-2xl"
                                >
                                    <div className="w-16 h-12 aspect-[4/3] rounded-xl overflow-hidden bg-[#0D0D0D] border border-[#EAFFD0]/15 shrink-0">
                                        <img
                                            src={staged.previewUrl}
                                            alt={`Preview ${idx + 1}`}
                                            className="w-full h-full object-cover"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-[#EAFFD0] truncate">
                                            {staged.file.name}
                                        </p>
                                        <input
                                            type="text"
                                            value={staged.caption}
                                            onChange={(e) => handleQueuedCaptionChange(idx, e.target.value)}
                                            placeholder={id.gallery.caption_placeholder}
                                            aria-label={id.gallery.caption_label}
                                            className="mt-1.5 w-full text-xs px-3.5 py-2 min-h-[44px] border border-[#EAFFD0]/15 rounded-2xl bg-[#224F10]/15 text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                        />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleRemoveQueuedFile(idx)}
                                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#EAFFD0]/70 hover:text-[#B0E454] hover:bg-[#224F10]/20 rounded-full transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                        title={id.common.delete}
                                        aria-label={id.common.delete}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="button"
                                onClick={handleUploadQueued}
                                disabled={isUploading}
                                className="px-6 py-2.5 min-h-[44px] bg-[#224F10] hover:bg-[#B0E454] text-[#EAFFD0] hover:text-[#0D0D0D] text-xs font-semibold rounded-full border border-[#B0E454]/40 hover:border-[#B0E454] disabled:opacity-50 transition-all duration-300 ease-out flex items-center space-x-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            >
                                {isUploading ? (
                                    <>
                                        <div className="w-3.5 h-3.5 border-2 border-[#EAFFD0]/20 border-t-[#EAFFD0] rounded-full animate-spin" />
                                        <span>{id.gallery.uploading_button}</span>
                                    </>
                                ) : (
                                    <>
                                        <UploadCloud className="w-4 h-4" />
                                        <span>{id.gallery.upload_button}</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Gallery Sorting & List Card */}
            <div className="bg-[#224F10]/15 border border-[#EAFFD0]/15 p-6 sm:p-8 rounded-3xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-[#EAFFD0]/15 gap-3">
                    <div>
                        <div className="flex items-center space-x-2">
                            <h2 className="font-serif text-xl tracking-tight text-[#EAFFD0]">
                                {id.gallery.reorder_title}
                            </h2>
                            <span className="px-2.5 py-0.5 rounded-full text-xs bg-[#224F10]/20 text-[#B0E454] border border-[#B0E454]/40">
                                {id.gallery.total_photos} {items.length}
                            </span>
                        </div>
                        <p className="text-xs text-[#EAFFD0]/70 mt-1">
                            {id.gallery.reorder_instruction}
                        </p>
                    </div>

                    {hasOrderChanged && (
                        <div className="flex items-center space-x-2">
                            <span className="text-xs text-[#B0E454] bg-[#224F10]/20 border border-[#B0E454]/40 px-3 py-1 rounded-full">
                                Urutan berubah
                            </span>
                            <button
                                type="button"
                                onClick={handleSaveOrder}
                                disabled={isSavingOrder}
                                className="px-5 py-2 min-h-[44px] bg-[#224F10] hover:bg-[#B0E454] text-[#EAFFD0] hover:text-[#0D0D0D] text-xs font-semibold rounded-full border border-[#B0E454]/40 hover:border-[#B0E454] disabled:opacity-50 transition-all duration-300 ease-out flex items-center space-x-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            >
                                <ArrowUpDown className="w-3.5 h-3.5" />
                                <span>
                                    {isSavingOrder
                                        ? id.gallery.saving_order_button
                                        : id.gallery.save_order_button}
                                </span>
                            </button>
                        </div>
                    )}
                </div>

                {captionError && (
                    <div role="alert" className="mb-4 p-3.5 bg-[#0D0D0D] border border-[#EAFFD0]/20 text-[#EAFFD0] text-xs rounded-2xl flex items-center justify-between gap-3">
                        <div className="flex items-center space-x-2">
                            <AlertCircle className="w-4 h-4 shrink-0 text-[#B0E454]" />
                            <span>{captionError}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setCaptionError(null)}
                            aria-label="Tutup pemberitahuan"
                            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/20 transition-colors duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {items.length === 0 ? (
                    <div className="py-12 text-center">
                        <ImageIcon className="w-12 h-12 mx-auto text-[#B0E454]/60 mb-3" />
                        <p className="text-sm text-[#EAFFD0]/70">
                            {id.gallery.empty_state}
                        </p>
                    </div>
                ) : (
                    <Reorder.Group
                        axis="y"
                        values={items}
                        onReorder={handleReorder}
                        className="space-y-3"
                    >
                        {items.map((item, index) => (
                            <GalleryItemRow
                                key={item.id}
                                item={item}
                                index={index}
                                onSaveCaption={handleSaveCaption}
                                onDelete={handleDeleteImage}
                                onClearCaptionError={() => setCaptionError(null)}
                                isUpdatingCaption={updatingCaptionId === item.id}
                                isDeleting={deletingId === item.id}
                            />
                        ))}
                    </Reorder.Group>
                )}
            </div>
        </div>
    );
}
