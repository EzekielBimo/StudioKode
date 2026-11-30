import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createInertiaApp } from '@inertiajs/react';
import { createServer } from 'vite';

const ALLOWED_HEXES = new Set(['#0d0d0d', '#224f10', '#eaffd0', '#b0e454']);
const DISALLOWED_COLOR_UTILITY_RE =
    /(?:^|[\s"'`{])(?:[a-z0-9_/[\]=-]+:)*(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|divide|fill|stroke|from|via|to|placeholder|caret|accent|outline|shadow|decoration)-(?:(?:white|black|emerald|rose|stone|amber|teal|slate|zinc|gray|neutral|red|green|blue|indigo|purple|pink|yellow|orange|cyan|sky|violet|fuchsia)(?:-\d{2,3})?|lime-\d{2,3})(?:\/\d{1,3}|\/\[[^\]]+\])?(?=[\s"'`}]|$)/i;

const mediaUrl = pathToFileURL(path.resolve('resources/js/lib/media.js')).href;
const projectsUrl = pathToFileURL(path.resolve('resources/js/lib/projects.js')).href;
const { resolveImageUrl } = await import(mediaUrl);
const { parsePublishedDate, getProjectPublishStatus, isProjectPublished } = await import(projectsUrl);

describe('resolveImageUrl edge cases and default cover fallback', () => {
    it('returns empty string for null, undefined, whitespace, and non-string values', () => {
        for (const bad of [null, undefined, '', '   \t\n  ', 123, true, {}, []]) {
            assert.equal(resolveImageUrl(bad), '');
        }
    });

    it('preserves external, data, and blob URLs case-insensitively', () => {
        assert.equal(resolveImageUrl('http://example.com/a.jpg'), 'http://example.com/a.jpg');
        assert.equal(resolveImageUrl('  https://example.com//path/a.jpg  '), 'https://example.com//path/a.jpg');
        assert.equal(resolveImageUrl('HTTP://example.com/upper.jpg'), 'HTTP://example.com/upper.jpg');
        assert.equal(resolveImageUrl('HTTPS://example.com/upper.jpg'), 'HTTPS://example.com/upper.jpg');
        assert.equal(resolveImageUrl('data:image/png;base64,abc'), 'data:image/png;base64,abc');
        assert.equal(resolveImageUrl('DATA:image/png;base64,abc'), 'DATA:image/png;base64,abc');
        assert.equal(resolveImageUrl('blob:http://localhost:8000/123'), 'blob:http://localhost:8000/123');
        assert.equal(resolveImageUrl('BLOB:http://localhost:8000/123'), 'BLOB:http://localhost:8000/123');
    });

    it('strips leading ./ and collapses duplicate slashes in local and storage paths', () => {
        assert.equal(resolveImageUrl('/assets/backgrounds/hero.webp'), '/assets/backgrounds/hero.webp');
        assert.equal(resolveImageUrl('  /storage/projects/abc.jpg  '), '/storage/projects/abc.jpg');
        assert.equal(resolveImageUrl('storage/projects/abc.jpg'), '/storage/projects/abc.jpg');
        assert.equal(resolveImageUrl('storage//projects/double.jpg'), '/storage/projects/double.jpg');
        assert.equal(resolveImageUrl('/storage//projects/double.jpg'), '/storage/projects/double.jpg');
        assert.equal(resolveImageUrl('///storage///projects//double.jpg'), '/storage/projects/double.jpg');
        assert.equal(resolveImageUrl('./projects/dot.jpg'), '/storage/projects/dot.jpg');
        assert.equal(resolveImageUrl('././storage//projects/dot.jpg'), '/storage/projects/dot.jpg');
    });

    it('resolves projects/default-cover.jpg to an existing bundled asset without 404', () => {
        const expectedFallback = '/assets/backgrounds/hero-landscape.webp';
        assert.equal(resolveImageUrl('projects/default-cover.jpg'), expectedFallback);
        assert.equal(resolveImageUrl('storage/projects/default-cover.jpg'), expectedFallback);
        assert.equal(resolveImageUrl('/storage/projects/default-cover.jpg'), expectedFallback);
        assert.equal(resolveImageUrl('./projects/default-cover.jpg'), expectedFallback);
        assert.equal(
            fs.existsSync(path.resolve('public', expectedFallback.replace(/^\//, ''))),
            true,
            'Expected fallback asset to exist on disk under public/assets/'
        );
    });
});

describe('project publish status helpers', () => {
    const fixedNow = new Date('2026-06-01T12:00:00Z');

    it('classifies past, exact-now, future, and draft/invalid timestamps accurately', () => {
        assert.equal(getProjectPublishStatus('2026-05-01T00:00:00Z', fixedNow), 'published');
        assert.equal(getProjectPublishStatus('2026-06-01T12:00:00Z', fixedNow), 'published');
        assert.equal(getProjectPublishStatus('2099-01-01T00:00:00Z', fixedNow), 'scheduled');
        assert.equal(getProjectPublishStatus(null, fixedNow), 'draft');
        assert.equal(getProjectPublishStatus('', fixedNow), 'draft');
        assert.equal(getProjectPublishStatus('   ', fixedNow), 'draft');
        assert.equal(getProjectPublishStatus('not-a-valid-date', fixedNow), 'draft');

        assert.equal(isProjectPublished('2026-05-01T00:00:00Z', fixedNow), true);
        assert.equal(isProjectPublished('2099-01-01T00:00:00Z', fixedNow), false);
        assert.equal(isProjectPublished(null, fixedNow), false);
        assert.equal(parsePublishedDate('not-a-date'), null);
    });
});

describe('Admin UI SSR publish status alignment & default cover rendering', () => {
    let vite;

    before(async () => {
        vite = await createServer({
            server: { middlewareMode: true },
            appType: 'custom',
            logLevel: 'silent',
        });
    });

    after(async () => {
        if (vite) {
            await vite.close();
        }
    });

    function assertPaletteClean(html, label) {
        assert.equal(DISALLOWED_COLOR_UTILITY_RE.test(html), false, `Disallowed color utility in ${label}`);
        for (const match of html.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) {
            assert.ok(ALLOWED_HEXES.has(match[0].toLowerCase()), `Disallowed hex ${match[0]} in ${label}`);
        }
    }

    it('renders Terbit, Terjadwal, and Draf consistently in Admin/Projects/Index.jsx and uses fallback cover', async () => {
        const mod = await vite.ssrLoadModule('/resources/js/Pages/Admin/Projects/Index.jsx');
        const ProjectsIndex = mod.default;

        const mockPage = {
            component: 'Admin/Projects/Index',
            url: '/admin/projects',
            version: '1',
            props: {
                auth: { user: { name: 'Admin', email: 'admin@studiokode.com' } },
                flash: {},
                errors: {},
                filters: {},
                projects: {
                    data: [
                        {
                            id: 1,
                            title: 'Published Garden',
                            slug: 'published-garden',
                            location: 'Kyoto',
                            year: 2025,
                            area_size: '300 m²',
                            category: 'Project Design',
                            cover_image: 'projects/default-cover.jpg',
                            is_featured: true,
                            published_at: '2025-01-01T00:00:00Z',
                            images_count: 2,
                        },
                        {
                            id: 2,
                            title: 'Scheduled Garden',
                            slug: 'scheduled-garden',
                            location: 'Bali',
                            year: 2026,
                            area_size: '450 m²',
                            category: 'Project Design',
                            cover_image: 'projects/custom.jpg',
                            is_featured: false,
                            published_at: '2099-01-01T00:00:00Z',
                            images_count: 0,
                        },
                        {
                            id: 3,
                            title: 'Draft Garden',
                            slug: 'draft-garden',
                            location: 'Zurich',
                            year: 2026,
                            area_size: '200 m²',
                            category: 'Project Construction',
                            cover_image: 'projects/draft.jpg',
                            is_featured: false,
                            published_at: null,
                            images_count: 1,
                        },
                    ],
                    links: [],
                },
            },
        };

        const res = await createInertiaApp({
            page: mockPage,
            resolve: () => ProjectsIndex,
            setup: ({ App, props }) => React.createElement(App, props),
            render: renderToStaticMarkup,
        });

        const html = res?.body || '';
        assert.ok(html.includes('>Terbit<'), 'Published project renders Terbit');
        assert.ok(html.includes('>Terjadwal<'), 'Future-scheduled project renders Terjadwal');
        assert.ok(html.includes('>Draf<'), 'Draft project renders Draf');
        assert.ok(html.includes('src="/assets/backgrounds/hero-landscape.webp"'), 'Default cover resolves to bundled fallback');
        assert.equal(html.includes('/storage/projects/default-cover.jpg'), false, 'No 404 default-cover path');
        assertPaletteClean(html, 'Admin/Projects/Index SSR');
    });

    it('renders Terbit, Terjadwal, and Draf consistently in Admin/Dashboard/Index.jsx', async () => {
        const mod = await vite.ssrLoadModule('/resources/js/Pages/Admin/Dashboard/Index.jsx');
        const DashboardIndex = mod.default;

        const mockPage = {
            component: 'Admin/Dashboard/Index',
            url: '/admin',
            version: '1',
            props: {
                auth: { user: { name: 'Admin', email: 'admin@studiokode.com' } },
                flash: {},
                errors: {},
                metrics: { total_projects: 3, featured_projects: 1, published_projects: 1 },
                recent_projects: [
                    { id: 1, title: 'Live One', slug: 'live-one', location: 'Kyoto', is_featured: true, published_at: '2025-01-01T00:00:00Z', created_at: '2025-01-01T00:00:00Z' },
                    { id: 2, title: 'Future One', slug: 'future-one', location: 'Bali', is_featured: false, published_at: '2099-01-01T00:00:00Z', created_at: '2026-01-01T00:00:00Z' },
                    { id: 3, title: 'Draft One', slug: 'draft-one', location: 'Zurich', is_featured: false, published_at: null, created_at: '2026-01-02T00:00:00Z' },
                ],
            },
        };

        const res = await createInertiaApp({
            page: mockPage,
            resolve: () => DashboardIndex,
            setup: ({ App, props }) => React.createElement(App, props),
            render: renderToStaticMarkup,
        });

        const html = res?.body || '';
        assert.ok(html.includes('>Terbit<'), 'Dashboard renders Terbit for live project');
        assert.ok(html.includes('>Terjadwal<'), 'Dashboard renders Terjadwal for future-scheduled project');
        assert.ok(html.includes('>Draf<'), 'Dashboard renders Draf for null published_at');
        assertPaletteClean(html, 'Admin/Dashboard/Index SSR');
    });

    it('renders Terjadwal (Belum Terbit) without Lihat Website for future-scheduled project in Edit.jsx', async () => {
        const mod = await vite.ssrLoadModule('/resources/js/Pages/Admin/Projects/Edit.jsx');
        const ProjectsEdit = mod.default;

        const renderEdit = async (publishedAt) => {
            const res = await createInertiaApp({
                page: {
                    component: 'Admin/Projects/Edit',
                    url: '/admin/projects/1/edit',
                    version: '1',
                    props: {
                        auth: { user: { name: 'Admin', email: 'admin@studiokode.com' } },
                        flash: {},
                        errors: {},
                        project: {
                            id: 1,
                            title: 'Future Sanctuary',
                            slug: 'future-sanctuary',
                            excerpt: '',
                            description: 'Desc',
                            client: '',
                            location: 'Bali',
                            year: 2026,
                            area_size: '500 m²',
                            category: 'Project Design',
                            cover_image: 'projects/default-cover.jpg',
                            masterplan_image: null,
                            is_featured: false,
                            published_at: publishedAt,
                            images: [],
                        },
                    },
                },
                resolve: () => ProjectsEdit,
                setup: ({ App, props }) => React.createElement(App, props),
                render: renderToStaticMarkup,
            });
            return res?.body || '';
        };

        const futureHtml = await renderEdit('2099-01-01T00:00:00Z');
        assert.ok(futureHtml.includes('Terjadwal (Belum Terbit)'), 'Future project shows Terjadwal (Belum Terbit)');
        assert.equal(futureHtml.includes('/projects/future-sanctuary'), false, 'Future project omits public preview link');
        assert.ok(futureHtml.includes('src="/assets/backgrounds/hero-landscape.webp"'), 'Edit preview uses fallback cover');
        assertPaletteClean(futureHtml, 'Admin/Projects/Edit(future) SSR');

        const draftHtml = await renderEdit(null);
        assert.ok(draftHtml.includes('Draf (Belum Terbit)'), 'Draft project shows Draf (Belum Terbit)');
        assert.equal(draftHtml.includes('/projects/future-sanctuary'), false, 'Draft project omits public preview link');

        const liveHtml = await renderEdit('2025-01-01T00:00:00Z');
        assert.ok(liveHtml.includes('href="/projects/future-sanctuary"'), 'Published project includes public preview link');
    });
});
