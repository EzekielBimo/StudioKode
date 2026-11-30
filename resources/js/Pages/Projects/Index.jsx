import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import ProjectCard from '../../Components/Portfolio/ProjectCard';
import FilterBar from '../../Components/Portfolio/FilterBar';
import InView from '../../Components/UI/InView';

export default function ProjectsIndex({
    projects = [],
    filters = { search: '', sort: 'newest' },
    activeCategory: propCategory,
    categoryCounts = {},
    totalCount = 0,
}) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [sortOption, setSortOption] = useState(filters.sort || 'newest');
    const searchTimeoutRef = useRef(null);

    // Normalize category slug for active state: 'all' | 'design' | 'construction'
    const normalizeCategory = (cat) => {
        if (!cat || cat === 'all') return 'all';
        const lower = String(cat).toLowerCase().trim();
        if (lower === 'design' || lower === 'project design' || lower === 'project-design') return 'design';
        if (lower === 'construction' || lower === 'project construction' || lower === 'project-construction') return 'construction';
        return lower;
    };

    const activeCategory = useMemo(() => {
        return normalizeCategory(propCategory || filters.category);
    }, [propCategory, filters.category]);

    useEffect(() => {
        setSearchTerm(filters.search || '');
    }, [filters.search]);

    useEffect(() => {
        setSortOption(filters.sort || 'newest');
    }, [filters.sort]);

    useEffect(() => {
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, []);

    const executeNavigation = (newSearch, newSort, newCategory) => {
        const query = {};
        if (newSearch && newSearch.trim() !== '') {
            query.search = newSearch.trim();
        }
        if (newSort && newSort !== 'newest') {
            query.sort = newSort;
        }
        if (newCategory && newCategory !== 'all') {
            query.category = newCategory;
        }

        router.get('/projects', query, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSearchChange = (val) => {
        setSearchTerm(val);
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }
        searchTimeoutRef.current = setTimeout(() => {
            executeNavigation(val, sortOption, activeCategory);
        }, 300);
    };

    const handleSortChange = (val) => {
        setSortOption(val);
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }
        executeNavigation(searchTerm, val, activeCategory);
    };

    const handleCategoryChange = (catSlug) => {
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }
        executeNavigation(searchTerm, sortOption, catSlug);
    };

    const categoryTabs = [
        {
            id: 'all',
            label: 'All Works',
            count: categoryCounts?.all ?? totalCount,
        },
        {
            id: 'design',
            label: 'Project Design',
            count: categoryCounts?.design,
        },
        {
            id: 'construction',
            label: 'Project Construction',
            count: categoryCounts?.construction,
        },
    ];

    return (
        <PublicLayout>
            <Head title="Architectural Sanctuaries Portfolio" />

            <div className="max-w-7xl mx-auto px-6 py-16 sm:py-20">
                <InView className="max-w-2xl mb-10">
                    <span className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                        Our Portfolio
                    </span>
                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#EAFFD0] mt-2 tracking-tight">
                        Botanical Sanctuaries &amp; Living Architecture
                    </h1>
                    <p className="mt-4 text-base text-[#EAFFD0]/75 font-light leading-relaxed">
                        Each garden is conceived as a long-term ecological intervention, responding to microclimates, geological substrates, and contemplative spatial flow.
                    </p>
                </InView>

                {/* Category Switcher Tabs */}
                <div className="mb-6 flex flex-wrap items-center gap-3">
                    <div
                        role="tablist"
                        aria-label="Filter projects by discipline"
                        className="inline-flex p-1.5 rounded-full bg-[#224F10]/15 border border-[#EAFFD0]/15 max-w-full overflow-x-auto no-scrollbar scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden overscroll-x-contain"
                    >
                        {categoryTabs.map((tab) => {
                            const isSelected = activeCategory === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    role="tab"
                                    type="button"
                                    aria-selected={isSelected}
                                    onClick={() => handleCategoryChange(tab.id)}
                                    className={`relative px-5 py-2.5 min-h-[44px] rounded-full text-xs uppercase tracking-widest transition-all duration-300 ease-out whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] flex items-center gap-2 cursor-pointer shrink-0 ${
                                        isSelected
                                            ? 'bg-[#224F10] text-[#EAFFD0] border border-[#B0E454]/40 font-semibold'
                                            : 'text-[#EAFFD0]/70 hover:text-[#EAFFD0] hover:bg-[#224F10]/20 border border-transparent font-medium'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    {typeof tab.count === 'number' && (
                                        <span
                                            className={`text-[10px] px-2 py-0.5 rounded-full transition-colors duration-300 ease-out ${
                                                isSelected
                                                    ? 'bg-[#B0E454]/20 text-[#B0E454] font-semibold'
                                                    : 'bg-[#224F10]/20 text-[#EAFFD0]/70'
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <FilterBar
                    search={searchTerm}
                    sort={sortOption}
                    onSearchChange={handleSearchChange}
                    onSortChange={handleSortChange}
                    totalCount={totalCount}
                    filteredCount={projects?.length || 0}
                />

                <div className="mt-12">
                    {(projects?.length || 0) > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {(projects || []).map((project, idx) => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    delay={idx * 0.08}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center px-6 py-24 rounded-3xl border border-dashed border-[#EAFFD0]/20 bg-[#224F10]/15">
                            <p className="font-serif text-xl text-[#EAFFD0]">
                                No sanctuaries found matching your criteria.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    if (searchTimeoutRef.current) {
                                        clearTimeout(searchTimeoutRef.current);
                                    }
                                    setSearchTerm('');
                                    setSortOption('newest');
                                    router.get('/projects', { search: '', sort: 'newest' });
                                }}
                                className="mt-6 inline-flex items-center min-h-[44px] px-6 py-2.5 rounded-full border border-[#B0E454]/40 hover:border-[#B0E454] bg-[#224F10] hover:bg-[#B0E454] text-xs uppercase tracking-widest font-semibold text-[#EAFFD0] hover:text-[#0D0D0D] transition-all duration-300 ease-out cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                            >
                                Reset Search &amp; Filters
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
