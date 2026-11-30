const DEFAULT_COVER_FALLBACK_URL = '/assets/backgrounds/hero-landscape.webp';

export function resolveImageUrl(path) {
    if (!path || typeof path !== 'string') return '';

    const trimmed = path.trim();
    if (!trimmed) return '';

    if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) {
        return trimmed;
    }

    const cleaned = trimmed
        .replace(/^(?:\.\/)+/, '')
        .replace(/\/{2,}/g, '/');

    if (!cleaned) return '';

    let resolved;
    if (cleaned.startsWith('/')) {
        resolved = cleaned;
    } else if (cleaned.startsWith('storage/')) {
        resolved = `/${cleaned}`;
    } else {
        resolved = `/storage/${cleaned}`;
    }

    if (resolved === '/storage/projects/default-cover.jpg') {
        return DEFAULT_COVER_FALLBACK_URL;
    }

    return resolved;
}
