export function parsePublishedDate(publishedAt) {
    if (!publishedAt) return null;
    if (typeof publishedAt === 'string' && !publishedAt.trim()) return null;

    const date = publishedAt instanceof Date ? publishedAt : new Date(publishedAt);
    return Number.isNaN(date.getTime()) ? null : date;
}

export function getProjectPublishStatus(publishedAt, now = new Date()) {
    const date = parsePublishedDate(publishedAt);
    if (!date) return 'draft';

    return date <= now ? 'published' : 'scheduled';
}

export function isProjectPublished(publishedAt, now = new Date()) {
    return getProjectPublishStatus(publishedAt, now) === 'published';
}

export function formatLocalDatetimeInput(val) {
    const date = parsePublishedDate(val);
    if (!date) return '';

    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
}

export function localDatetimeInputToUtcIso(val) {
    if (typeof val !== 'string') return val;
    const trimmed = val.trim();
    if (!trimmed) return '';

    const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (!match) {
        return val;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = match[6] ? Number(match[6]) : 0;

    // Guard against calendar rollover on invalid dates like 2026-02-30T10:00
    const utcCheck = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
    if (
        Number.isNaN(utcCheck.getTime()) ||
        utcCheck.getUTCFullYear() !== year ||
        utcCheck.getUTCMonth() !== month - 1 ||
        utcCheck.getUTCDate() !== day ||
        utcCheck.getUTCHours() !== hour ||
        utcCheck.getUTCMinutes() !== minute ||
        utcCheck.getUTCSeconds() !== second
    ) {
        return val;
    }

    const localProbe = new Date(year, month - 1, day, hour, minute, second);
    if (
        Number.isNaN(localProbe.getTime()) ||
        localProbe.getFullYear() !== year ||
        localProbe.getMonth() !== month - 1 ||
        localProbe.getDate() !== day ||
        localProbe.getHours() !== hour ||
        localProbe.getMinutes() !== minute ||
        localProbe.getSeconds() !== second
    ) {
        return val;
    }

    const utcMs = Date.UTC(year, month - 1, day, hour, minute, second) + localProbe.getTimezoneOffset() * 60000;
    return new Date(utcMs).toISOString();
}
