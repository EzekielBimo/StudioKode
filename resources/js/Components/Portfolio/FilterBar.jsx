import React from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';

export default function FilterBar({
    search = '',
    sort = 'newest',
    onSearchChange,
    onSortChange,
    totalCount = 0,
    filteredCount = 0,
}) {
    return (
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 py-6 border-b border-[#EAFFD0]/15">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#B0E454] pointer-events-none" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search sanctuaries by name, location, or material..."
                    className="w-full pl-11 pr-12 py-2.5 min-h-[44px] rounded-2xl bg-[#224F10]/15 border border-[#EAFFD0]/15 text-sm text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D] transition-all duration-300 ease-out"
                />
                {search && (
                    <button
                        type="button"
                        onClick={() => onSearchChange('')}
                        className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/20 transition-all duration-300 ease-out active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D]"
                        aria-label="Clear search"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>

            {/* Sort & Count Controls */}
            <div className="flex items-center justify-between md:justify-end space-x-4">
                {filteredCount > 0 && totalCount > 0 && (
                    <span className="text-xs uppercase tracking-widest text-[#EAFFD0]/70 hidden sm:inline">
                        Showing {filteredCount} of {totalCount} Works
                    </span>
                )}

                <div className="flex items-center space-x-2.5">
                    <SlidersHorizontal className="w-4 h-4 text-[#B0E454]" />
                    <label htmlFor="sort-select" className="text-xs uppercase tracking-widest text-[#EAFFD0]/75 font-medium">
                        Sort By:
                    </label>
                    <select
                        id="sort-select"
                        value={sort}
                        onChange={(e) => onSortChange(e.target.value)}
                        className="px-4 py-2.5 min-h-[44px] rounded-2xl bg-[#224F10]/15 border border-[#EAFFD0]/15 text-xs uppercase tracking-wider text-[#EAFFD0] focus:outline-none focus:border-[#B0E454] focus-visible:ring-2 focus-visible:ring-[#B0E454] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D0D] transition-all duration-300 ease-out cursor-pointer"
                    >
                        <option value="newest" className="bg-[#0D0D0D] text-[#EAFFD0]">Newest First</option>
                        <option value="oldest" className="bg-[#0D0D0D] text-[#EAFFD0]">Oldest First</option>
                        <option value="area_desc" className="bg-[#0D0D0D] text-[#EAFFD0]">Largest Area (m²)</option>
                    </select>
                </div>
            </div>
        </div>
    );
}
