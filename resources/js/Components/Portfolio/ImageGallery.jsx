import React, { useState, useEffect } from 'react';
import InView from '../UI/InView';
import Modal from '../UI/Modal';
import { resolveImageUrl } from '../../lib/media';
import { Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ImageGallery({ images = [] }) {
    const safeImages = Array.isArray(images)
        ? images.filter(
              (img) =>
                  img &&
                  typeof img === 'object' &&
                  !Array.isArray(img) &&
                  typeof img.image_path === 'string' &&
                  img.image_path.trim() !== ''
          )
        : [];
    const [selectedIndex, setSelectedIndex] = useState(null);

    useEffect(() => {
        if (selectedIndex !== null && (selectedIndex < 0 || selectedIndex >= safeImages.length)) {
            setSelectedIndex(null);
        }
    }, [selectedIndex, safeImages.length]);

    useEffect(() => {
        if (
            selectedIndex === null ||
            selectedIndex < 0 ||
            selectedIndex >= safeImages.length ||
            safeImages.length <= 1
        ) {
            return;
        }

        const handleKeyDown = (e) => {
            if (e.key === 'ArrowLeft') {
                setSelectedIndex((prev) =>
                    prev === null || prev < 0 || prev >= safeImages.length || safeImages.length <= 1
                        ? null
                        : (prev - 1 + safeImages.length) % safeImages.length
                );
            } else if (e.key === 'ArrowRight') {
                setSelectedIndex((prev) =>
                    prev === null || prev < 0 || prev >= safeImages.length || safeImages.length <= 1
                        ? null
                        : (prev + 1) % safeImages.length
                );
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedIndex, safeImages.length]);

    if (safeImages.length === 0) return null;

    const currentImage =
        selectedIndex !== null && selectedIndex >= 0 && selectedIndex < safeImages.length
            ? safeImages[selectedIndex]
            : null;

    return (
        <div>
            {/* Gallery Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {safeImages.map((img, idx) => (
                    <InView key={img.id || idx} delay={idx * 0.08} className="group relative">
                        <button
                            type="button"
                            onClick={() => setSelectedIndex(idx)}
                            aria-label={img.caption ? `Open gallery image: ${img.caption}` : `Open gallery image ${idx + 1}`}
                            className="aspect-[4/3] w-full block text-left rounded-2xl overflow-hidden bg-[#0D0D0D] border border-[#EAFFD0]/15 group-hover:border-[#B0E454]/40 cursor-pointer relative transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]"
                        >
                            <img
                                src={resolveImageUrl(img.image_path)}
                                alt={img.caption || 'Project visual'}
                                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                loading="lazy"
                                decoding="async"
                            />
                            <span className="absolute inset-0 bg-[#0D0D0D]/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out flex items-center justify-center">
                                <span className="p-3.5 bg-[#0D0D0D]/90 border border-[#EAFFD0]/15 group-hover:border-[#B0E454]/40 rounded-full text-[#EAFFD0] transform scale-90 group-hover:scale-100 transition-all duration-300 ease-out">
                                    <Maximize2 className="w-5 h-5" />
                                </span>
                            </span>
                        </button>
                        {img.caption && (
                            <p className="mt-2.5 text-xs text-[#EAFFD0]/70 font-light italic">
                                {img.caption}
                            </p>
                        )}
                    </InView>
                ))}
            </div>

            {/* High-Resolution Lightbox Modal */}
            <Modal
                isOpen={Boolean(currentImage)}
                onClose={() => setSelectedIndex(null)}
                title={currentImage?.caption || 'Sanctuary Architectural Archive'}
                maxWidth="max-w-6xl"
            >
                {currentImage && (
                    <div className="relative flex flex-col items-center">
                        {/* Lightbox Image Container */}
                        <div className="relative w-full aspect-[16/10] max-h-[70vh] rounded-2xl bg-[#0D0D0D] border border-[#EAFFD0]/15 flex items-center justify-center overflow-hidden">
                            <img
                                key={currentImage.image_path}
                                src={resolveImageUrl(currentImage.image_path)}
                                alt={currentImage.caption || 'Expanded image'}
                                className="w-full h-full object-contain"
                                decoding="async"
                            />

                            {/* Left / Right Navigation Buttons */}
                            {safeImages.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedIndex((prev) =>
                                                prev === null || prev < 0 || prev >= safeImages.length || safeImages.length <= 1
                                                    ? null
                                                    : (prev - 1 + safeImages.length) % safeImages.length
                                            );
                                        }}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#0D0D0D]/90 hover:bg-[#224F10] border border-[#EAFFD0]/15 hover:border-[#B0E454]/40 text-[#EAFFD0] rounded-full transition-all duration-300 ease-out active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]"
                                        aria-label="Previous Image"
                                    >
                                        <ChevronLeft className="w-6 h-6" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedIndex((prev) =>
                                                prev === null || prev < 0 || prev >= safeImages.length || safeImages.length <= 1
                                                    ? null
                                                    : (prev + 1) % safeImages.length
                                            );
                                        }}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#0D0D0D]/90 hover:bg-[#224F10] border border-[#EAFFD0]/15 hover:border-[#B0E454]/40 text-[#EAFFD0] rounded-full transition-all duration-300 ease-out active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]"
                                        aria-label="Next Image"
                                    >
                                        <ChevronRight className="w-6 h-6" />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Caption & Counter */}
                        <div className="w-full mt-4 flex items-center justify-between text-xs text-[#EAFFD0]/70 tracking-wider uppercase font-medium">
                            <span className="font-light italic text-[#EAFFD0] normal-case text-sm">
                                {currentImage.caption || 'Archival Record'}
                            </span>
                            <span className="font-sans tabular-nums text-[#B0E454]">
                                {String(selectedIndex + 1).padStart(2, '0')} / {String(safeImages.length).padStart(2, '0')}
                            </span>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
