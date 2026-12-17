import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import ProjectCard from '../../Components/Portfolio/ProjectCard';
import FilterBar from '../../Components/Portfolio/FilterBar';
import InView from '../../Components/UI/InView';
import Button from '../../Components/UI/Button';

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

            <div className="max-w-7xl mx-auto px-6 pt-10 pb-16 sm:pt-14 sm:pb-24">
                <InView className="max-w-2xl mb-10">
                    <span className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                        Our Portfolio
                    </span>
                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.06] text-[#EAFFD0] mt-2 tracking-tight">
                        Botanical Sanctuaries &amp; Living Architecture
                    </h1>
                    <p className="mt-4 text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed">
                        Each garden is conceived as a long-term ecological intervention, responding to microclimates, geological substrates, and contemplative spatial flow.
                    </p>
                </InView>

                {/* Category Switcher Tabs */}
                <div
                    role="tablist"
                    aria-label="Filter projects by discipline"
                    className="mb-6 flex flex-wrap items-center gap-2.5 sm:gap-3"
                >
                    {categoryTabs.map((tab) => {
                        const isSelected = activeCategory === tab.id;
                        return (
                            <Button
                                key={tab.id}
                                role="tab"
                                type="button"
                                aria-selected={isSelected}
                                variant={isSelected ? 'primary' : 'secondary'}
                                size="sm"
                                onClick={() => handleCategoryChange(tab.id)}
                                className="px-5 py-2.5 whitespace-nowrap cursor-pointer"
                            >
                                <span>{tab.label}</span>
                                {typeof tab.count === 'number' && (
                                    <span className="tabular-nums opacity-70">
                                        {tab.count}
                                    </span>
                                )}
                            </Button>
                        );
                    })}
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
                                    priority={idx < 3}
                                    delay={idx * 0.08}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center px-6 py-24 rounded-3xl border border-dashed border-[#EAFFD0]/20 bg-[#224F10]/15">
                            <p className="font-serif text-xl text-[#EAFFD0]">
                                No sanctuaries found matching your criteria.
                            </p>
                            <Button
                                variant="primary"
                                size="md"
                                onClick={() => {
                                    if (searchTimeoutRef.current) {
                                        clearTimeout(searchTimeoutRef.current);
                                    }
                                    setSearchTerm('');
                                    setSortOption('newest');
                                    router.get('/projects', { search: '', sort: 'newest' });
                                }}
                                className="mt-6"
                            >
                                Reset Search &amp; Filters
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
