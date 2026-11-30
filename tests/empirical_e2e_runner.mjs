const failClosedFetch = async (url) => {
    throw new Error(`NETWORK_ISOLATION_VIOLATION: Unmocked fetch() attempted to ${url}`);
};
globalThis.fetch = failClosedFetch;

import fs from 'fs';
import path from 'path';

const LEGACY_HEX_TOKENS = [
    '#0B0E0C', '#F4F6F0', '#F4F2ED', '#F5F2EB', '#F9F8F6', '#E6E2DD',
    '#1C3024', '#1C2A21', '#142018', '#121814', '#0E1310', '#080B09',
    '#152319', '#16221A', '#23382B', '#283C2F', '#284433',
    '#88B896', '#A8B0A6', '#C4C9C3', '#C5C8C0', '#A7ACA0', '#7C8375',
    '#34D399', '#6EE7B7', '#A7F3D0', '#FB7185', '#FECDD3', '#4C0519',
    '#1A1A1A', '#6E6B65', '#D8D3CD',
];

const LEGACY_RGBA_PATTERNS = [
    'rgba(20, 32, 24', 'rgba(20,32,24',
    'rgba(14, 19, 16', 'rgba(14,19,16',
    'rgba(16, 185, 129', 'rgba(16,185,129',
    'rgba(244, 246, 240', 'rgba(244,246,240',
    'rgba(136, 184, 150', 'rgba(136,184,150',
];

const ALLOWED_BRAND_HEXES = new Set(['#0D0D0D', '#224F10', '#EAFFD0', '#B0E454']);
const ALLOWED_BRAND_RGB_TUPLES = new Set(['13,13,13', '34,79,16', '234,255,208', '176,228,84']);

const DISALLOWED_COLOR_UTILITY_REGEX = /(?:^|[\s"'`{])(?:[a-z0-9_\/[\]=-]+:)*(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|divide|fill|stroke|from|via|to|placeholder|caret|accent|outline|shadow|decoration)-(?:(?:white|black|emerald|rose|stone|amber|teal|slate|zinc|gray|neutral|red|green|blue|indigo|purple|pink|yellow|orange|cyan|sky|violet|fuchsia)(?:-\d{2,3})?|lime-\d{2,3})(?:\/\d{1,3}|\/\[[^\]]+\])?(?=[\s"'`}]|$)/gi;

const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/kodelandscapestudio@gmail.com';

function parseSuiteArg() {
    const suiteArg = process.argv.find((arg) => arg.startsWith('--suite='));
    return suiteArg ? suiteArg.slice('--suite='.length).trim() : 'all';
}

function parseHex(hex) {
    let clean = hex.replace('#', '');
    if (clean.length === 3) {
        clean = clean.split('').map((c) => c + c).join('');
    }
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function alphaComposite(fgRgb, bgRgb, alpha) {
    return [
        Math.round(alpha * fgRgb[0] + (1 - alpha) * bgRgb[0]),
        Math.round(alpha * fgRgb[1] + (1 - alpha) * bgRgb[1]),
        Math.round(alpha * fgRgb[2] + (1 - alpha) * bgRgb[2]),
    ];
}

function srgbToLinear(c) {
    const val = c / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
}

function relativeLuminance(rgb) {
    return (
        0.2126 * srgbToLinear(rgb[0]) +
        0.7152 * srgbToLinear(rgb[1]) +
        0.0722 * srgbToLinear(rgb[2])
    );
}

function contrastRatio(rgb1, rgb2) {
    const l1 = relativeLuminance(rgb1);
    const l2 = relativeLuminance(rgb2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

async function runEmpiricalE2ERunner() {
    const suite = parseSuiteArg();

    console.log('=================================================================');
    console.log(`  StudioKode Empirical E2E Runner (--suite=${suite})`);
    console.log('=================================================================\n');

    let passed = 0;
    let failed = 0;

    function assert(condition, message) {
        if (condition) {
            passed++;
            console.log(`  ✓ PASS: ${message}`);
        } else {
            failed++;
            console.error(`  ✗ FAIL: ${message}`);
        }
    }

    function assertStrictFourColors(content, label) {
        const lower = content.toLowerCase();
        const foundHexes = LEGACY_HEX_TOKENS.filter((hex) => lower.includes(hex.toLowerCase()));
        assert(
            foundHexes.length === 0,
            `${label} contains zero legacy hex tokens (found: ${foundHexes.join(', ') || 'none'})`
        );

        const foundRgba = LEGACY_RGBA_PATTERNS.filter((pat) => lower.includes(pat.toLowerCase()));
        assert(
            foundRgba.length === 0,
            `${label} contains zero legacy rgba tints (found: ${foundRgba.join(', ') || 'none'})`
        );

        const matches = content.match(DISALLOWED_COLOR_UTILITY_REGEX) || [];
        const unique = [...new Set(matches.map((m) => m.trim()))];
        assert(
            unique.length === 0,
            `${label} contains zero disallowed Tailwind color utilities (found: ${unique.join(', ') || 'none'})`
        );

        const offBrandHexes = [];
        const hexRe = /(?<!href=["'])(?:\[|:\s*|['"])(#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?|#[0-9a-fA-F]{3})\b/g;
        let hm;
        while ((hm = hexRe.exec(content)) !== null) {
            if (!ALLOWED_BRAND_HEXES.has(hm[1].toUpperCase())) {
                offBrandHexes.push(hm[1]);
            }
        }
        const metaHexRe = /(?<!href=["'])content="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/gi;
        while ((hm = metaHexRe.exec(content)) !== null) {
            if (!ALLOWED_BRAND_HEXES.has(hm[1].toUpperCase())) {
                offBrandHexes.push(hm[1]);
            }
        }
        const uniqueHexes = [...new Set(offBrandHexes)];
        assert(
            uniqueHexes.length === 0,
            `${label} contains zero off-brand hex color literals (found: ${uniqueHexes.join(', ') || 'none'})`
        );

        const offBrandFns = [];
        const fnRe = /\b(rgba?|hsla?)\(\s*([^)]+)\)/gi;
        let fm;
        while ((fm = fnRe.exec(content)) !== null) {
            const fn = fm[1].toLowerCase();
            if (fn.startsWith('hsl')) {
                offBrandFns.push(fm[0]);
                continue;
            }
            const nums = fm[2].split(/[\s,/]+/).filter(Boolean).slice(0, 3).map(Number);
            if (nums.length < 3 || nums.some(Number.isNaN) || !ALLOWED_BRAND_RGB_TUPLES.has(nums.join(','))) {
                offBrandFns.push(fm[0]);
            }
        }
        const uniqueFns = [...new Set(offBrandFns)];
        assert(
            uniqueFns.length === 0,
            `${label} contains zero off-brand rgb/rgba/hsl color functions (found: ${uniqueFns.join(', ') || 'none'})`
        );
    }

    function installNodeDomShim() {
        const prev = {};
        const setGlobal = (k, v) => {
            prev[k] = Object.getOwnPropertyDescriptor(globalThis, k);
            Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
        };

        class Event {
            constructor(type, init = {}) {
                this.type = type;
                this.bubbles = Boolean(init.bubbles);
                this.cancelable = Boolean(init.cancelable);
                this.defaultPrevented = false;
                this.propagationStopped = false;
                this.target = null;
                this.currentTarget = null;
                this.timeStamp = Date.now();
            }
            preventDefault() { if (this.cancelable) this.defaultPrevented = true; }
            stopPropagation() { this.propagationStopped = true; }
            stopImmediatePropagation() { this.propagationStopped = true; }
        }
        class UIEvent extends Event {}
        class MouseEvent extends UIEvent {}
        class KeyboardEvent extends UIEvent {
            constructor(t, i = {}) {
                super(t, i);
                this.key = i.key || '';
            }
        }
        class FocusEvent extends UIEvent {}
        class CustomEvent extends Event {
            constructor(t, i = {}) {
                super(t, i);
                this.detail = i.detail ?? null;
            }
        }

        class Node {
            static ELEMENT_NODE = 1;
            static TEXT_NODE = 3;
            static COMMENT_NODE = 8;
            static DOCUMENT_NODE = 9;
            static DOCUMENT_FRAGMENT_NODE = 11;
            constructor(nodeType, nodeName) {
                this.nodeType = nodeType;
                this.nodeName = nodeName;
                this.childNodes = [];
                this.parentNode = null;
                this.ownerDocument = null;
                this._listeners = new Map();
            }
            get firstChild() { return this.childNodes[0] || null; }
            get lastChild() { return this.childNodes[this.childNodes.length - 1] || null; }
            get nextSibling() {
                if (!this.parentNode) return null;
                const idx = this.parentNode.childNodes.indexOf(this);
                return idx >= 0 ? (this.parentNode.childNodes[idx + 1] || null) : null;
            }
            get previousSibling() {
                if (!this.parentNode) return null;
                const idx = this.parentNode.childNodes.indexOf(this);
                return idx > 0 ? this.parentNode.childNodes[idx - 1] : null;
            }
            get isConnected() {
                let cur = this;
                while (cur) {
                    if (cur === doc || cur === doc.documentElement) return true;
                    cur = cur.parentNode;
                }
                return false;
            }
            isEqualNode(other) {
                return Boolean(other && this.nodeType === other.nodeType && this.nodeName === other.nodeName && this.textContent === other.textContent);
            }
            appendChild(child) { return this.insertBefore(child, null); }
            insertBefore(child, refNode) {
                if (!child) return child;
                if (child.nodeType === 11) {
                    for (const c of [...child.childNodes]) this.insertBefore(c, refNode);
                    return child;
                }
                if (child.parentNode) child.parentNode.removeChild(child);
                child.parentNode = this;
                child.ownerDocument = this.ownerDocument || (this.nodeType === 9 ? this : null);
                if (!refNode) {
                    this.childNodes.push(child);
                } else {
                    const idx = this.childNodes.indexOf(refNode);
                    if (idx === -1) this.childNodes.push(child);
                    else this.childNodes.splice(idx, 0, child);
                }
                return child;
            }
            removeChild(child) {
                const idx = this.childNodes.indexOf(child);
                if (idx !== -1) {
                    this.childNodes.splice(idx, 1);
                    child.parentNode = null;
                }
                return child;
            }
            replaceChild(newChild, oldChild) {
                this.insertBefore(newChild, oldChild);
                return this.removeChild(oldChild);
            }
            contains(other) {
                let cur = other;
                while (cur) {
                    if (cur === this) return true;
                    cur = cur.parentNode;
                }
                return false;
            }
            addEventListener(type, fn, opts) {
                const cap = typeof opts === 'boolean' ? opts : Boolean(opts && opts.capture);
                const key = `${type}:${cap ? '1' : '0'}`;
                if (!this._listeners.has(key)) this._listeners.set(key, new Set());
                this._listeners.get(key).add(fn);
            }
            removeEventListener(type, fn, opts) {
                const cap = typeof opts === 'boolean' ? opts : Boolean(opts && opts.capture);
                this._listeners.get(`${type}:${cap ? '1' : '0'}`)?.delete(fn);
            }
            dispatchEvent(event) {
                event.target = event.target || this;
                const path = [];
                let cur = this;
                while (cur) { path.push(cur); cur = cur.parentNode; }
                for (let i = path.length - 1; i >= 0; i--) {
                    if (event.propagationStopped) break;
                    const node = path[i];
                    event.currentTarget = node;
                    const listeners = node._listeners?.get(`${event.type}:1`);
                    if (listeners) {
                        for (const fn of [...listeners]) {
                            fn.call(node, event);
                        }
                    }
                }
                for (let i = 0; i < path.length; i++) {
                    if (event.propagationStopped) break;
                    if (i > 0 && !event.bubbles) break;
                    const node = path[i];
                    event.currentTarget = node;
                    const listeners = node._listeners?.get(`${event.type}:0`);
                    if (listeners) {
                        for (const fn of [...listeners]) {
                            fn.call(node, event);
                        }
                    }
                }
                return !event.defaultPrevented;
            }
            get textContent() {
                return this.childNodes.map((c) => c.textContent).join('');
            }
            set textContent(v) {
                this.childNodes = [];
                if (v !== null && v !== undefined && String(v) !== '') {
                    const t = new Text(String(v));
                    t.ownerDocument = this.ownerDocument;
                    this.appendChild(t);
                }
            }
        }

        class Text extends Node {
            constructor(data = '') { super(3, '#text'); this.data = String(data); }
            get textContent() { return this.data; }
            set textContent(v) { this.data = String(v ?? ''); }
            get nodeValue() { return this.data; }
            set nodeValue(v) { this.data = String(v ?? ''); }
        }

        class Comment extends Node {
            constructor(data = '') { super(8, '#comment'); this.data = String(data); }
            get textContent() { return ''; }
        }

        class DocumentFragment extends Node {
            constructor() { super(11, '#document-fragment'); }
        }

        class Element extends Node {
            constructor(tagName, namespaceURI = 'http://www.w3.org/1999/xhtml') {
                super(1, String(tagName).toUpperCase());
                this.tagName = this.nodeName;
                this.localName = String(tagName).toLowerCase();
                this.namespaceURI = namespaceURI;
                this.attributesMap = new Map();
                this.style = new Proxy({}, {
                    set: (t, p, val) => { t[p] = String(val ?? ''); return true; },
                    get: (t, p) => t[p] ?? '',
                });
                this.dataset = {};
            }
            get id() { return this.attributesMap.get('id') || ''; }
            set id(v) { this.setAttribute('id', String(v)); }
            get className() { return this.attributesMap.get('class') || ''; }
            set className(v) { this.setAttribute('class', String(v)); }
            setAttribute(k, v) { this.attributesMap.set(String(k).toLowerCase(), String(v)); }
            setAttributeNS(ns, k, v) { this.setAttribute(k, v); }
            getAttribute(k) {
                const key = String(k).toLowerCase();
                return this.attributesMap.has(key) ? this.attributesMap.get(key) : null;
            }
            getAttributeNames() { return [...this.attributesMap.keys()]; }
            hasAttribute(k) { return this.attributesMap.has(String(k).toLowerCase()); }
            removeAttribute(k) { this.attributesMap.delete(String(k).toLowerCase()); }
            get attributes() {
                return [...this.attributesMap.entries()].map(([name, value]) => ({ name, value }));
            }
            get innerHTML() {
                return this.childNodes.map((c) => {
                    if (c.nodeType === 3) return c.data;
                    if (c.nodeType === 8) return '';
                    return c.outerHTML || '';
                }).join('');
            }
            set innerHTML(html) {
                this.childNodes = [];
            }
            get outerHTML() {
                const attrs = [...this.attributesMap.entries()]
                    .map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`)
                    .join(' ');
                const open = attrs ? `<${this.localName} ${attrs}>` : `<${this.localName}>`;
                const voids = new Set(['input', 'img', 'br', 'hr', 'meta', 'link', 'source']);
                if (voids.has(this.localName)) return open;
                return `${open}${this.innerHTML}</${this.localName}>`;
            }
            focus() { doc.activeElement = this; }
            blur() { if (doc.activeElement === this) doc.activeElement = doc.body; }
            click() { this.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }
            querySelectorAll(selector) {
                const results = [];
                const parts = selector.split(',').map((s) => s.trim()).filter(Boolean);
                const matchSimple = (el, sel) => {
                    const tagMatch = sel.match(/^([a-zA-Z0-9_-]+)/);
                    if (tagMatch && el.localName !== tagMatch[1].toLowerCase()) return false;
                    for (const m of sel.matchAll(/\[([^\]=]+)(?:="([^"]*)")?\]/g)) {
                        const attr = m[1].toLowerCase();
                        if (m[2] !== undefined) {
                            if (el.getAttribute(attr) !== m[2]) return false;
                        } else if (!el.hasAttribute(attr)) {
                            return false;
                        }
                    }
                    for (const m of sel.matchAll(/#([a-zA-Z0-9_-]+)/g)) {
                        if (el.id !== m[1]) return false;
                    }
                    return true;
                };
                const walk = (n) => {
                    for (const c of n.childNodes) {
                        if (c.nodeType === 1) {
                            if (parts.some((p) => matchSimple(c, p))) results.push(c);
                            walk(c);
                        }
                    }
                };
                walk(this);
                return results;
            }
            querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
            getElementsByTagName(tag) {
                const lower = tag.toLowerCase();
                const out = [];
                const walk = (n) => {
                    for (const c of n.childNodes) {
                        if (c.nodeType === 1) {
                            if (lower === '*' || c.localName === lower) out.push(c);
                            walk(c);
                        }
                    }
                };
                walk(this);
                return out;
            }
        }

        class HTMLElement extends Element {}
        class SVGElement extends Element {}
        class HTMLIFrameElement extends HTMLElement {}
        class HTMLTemplateElement extends HTMLElement {
            constructor() {
                super('template');
                this.content = new DocumentFragment();
            }
            set innerHTML(html) {
                this.content.childNodes = [];
                const m = String(html || '').match(/^<([a-zA-Z0-9-]+)([^>]*)>([\s\S]*?)<\/\1>$/);
                const tag = m ? m[1] : 'meta';
                const el = doc.createElement(tag);
                if (m && m[2]) {
                    for (const am of m[2].matchAll(/([a-zA-Z0-9_-]+)(?:="([^"]*)")?/g)) {
                        el.setAttribute(am[1], am[2] ?? '');
                    }
                }
                if (m && m[3]) el.textContent = m[3];
                this.content.appendChild(el);
            }
        }
        class HTMLInputElement extends HTMLElement {
            constructor(tag = 'input') {
                super(tag);
                this._value = '';
                this._checked = false;
            }
            get value() { return this._value; }
            set value(v) { this._value = String(v ?? ''); }
            get checked() { return this._checked; }
            set checked(v) { this._checked = Boolean(v); }
            get disabled() { return this.hasAttribute('disabled'); }
            set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
            get readOnly() { return this.hasAttribute('readonly'); }
            set readOnly(v) { if (v) this.setAttribute('readonly', ''); else this.removeAttribute('readonly'); }
            get required() { return this.hasAttribute('required'); }
            set required(v) { if (v) this.setAttribute('required', ''); else this.removeAttribute('required'); }
            get type() { return this.getAttribute('type') || 'text'; }
            set type(v) { this.setAttribute('type', v); }
        }
        class HTMLTextAreaElement extends HTMLInputElement {
            constructor() { super('textarea'); }
            get type() { return 'textarea'; }
            get value() { return super.value; }
            set value(v) { super.value = v; }
        }
        class HTMLButtonElement extends HTMLElement {
            constructor() { super('button'); }
            get disabled() { return this.hasAttribute('disabled'); }
            set disabled(v) { if (v) this.setAttribute('disabled', ''); else this.removeAttribute('disabled'); }
            get type() { return this.getAttribute('type') || 'submit'; }
            set type(v) { this.setAttribute('type', v); }
        }
        class HTMLFormElement extends HTMLElement {
            constructor() { super('form'); }
            submit() { this.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); }
            reset() {}
        }
        class HTMLSelectElement extends HTMLInputElement {
            constructor() { super('select'); }
        }
        class HTMLAnchorElement extends HTMLElement {
            constructor() { super('a'); }
            get href() { return this.getAttribute('href') || ''; }
            set href(v) { this.setAttribute('href', v); }
        }

        class Document extends Node {
            constructor() {
                super(9, '#document');
                this.ownerDocument = this;
                this.documentElement = new HTMLElement('html');
                this.documentElement.ownerDocument = this;
                this.head = new HTMLElement('head');
                this.head.ownerDocument = this;
                this.body = new HTMLElement('body');
                this.body.ownerDocument = this;
                this.documentElement.appendChild(this.head);
                this.documentElement.appendChild(this.body);
                this.childNodes = [this.documentElement];
                this.activeElement = this.body;
                this.title = '';
                this.defaultView = null;
                this.oninput = null;
                this.onchange = null;
                this.onsubmit = null;
                this.onclick = null;
            }
            createElement(tag) {
                const t = String(tag).toLowerCase();
                let el;
                if (t === 'input') el = new HTMLInputElement();
                else if (t === 'textarea') el = new HTMLTextAreaElement();
                else if (t === 'button') el = new HTMLButtonElement();
                else if (t === 'form') el = new HTMLFormElement();
                else if (t === 'select') el = new HTMLSelectElement();
                else if (t === 'a') el = new HTMLAnchorElement();
                else if (t === 'iframe') el = new HTMLIFrameElement('iframe');
                else if (t === 'template') el = new HTMLTemplateElement();
                else el = new HTMLElement(t);
                el.ownerDocument = this;
                return el;
            }
            createElementNS(ns, tag) {
                const el = new SVGElement(tag, ns);
                el.ownerDocument = this;
                return el;
            }
            createTextNode(text) {
                const n = new Text(text);
                n.ownerDocument = this;
                return n;
            }
            createComment(text) {
                const n = new Comment(text);
                n.ownerDocument = this;
                return n;
            }
            createDocumentFragment() {
                const f = new DocumentFragment();
                f.ownerDocument = this;
                return f;
            }
            getElementById(id) { return this.documentElement.querySelector(`#${id}`); }
            querySelector(s) { return this.documentElement.querySelector(s); }
            querySelectorAll(s) { return this.documentElement.querySelectorAll(s); }
            getElementsByTagName(t) { return this.documentElement.getElementsByTagName(t); }
        }

        const doc = new Document();
        const loc = new URL('http://localhost/contact');
        const win = {
            document: doc,
            location: loc,
            history: { state: {}, replaceState() {}, pushState() {} },
            navigator: { userAgent: 'Node.js E2E DOM' },
            scrollY: 0,
            scrollX: 0,
            innerWidth: 1280,
            innerHeight: 800,
            addEventListener(t, fn) { doc.addEventListener(t, fn); },
            removeEventListener(t, fn) { doc.removeEventListener(t, fn); },
            dispatchEvent(e) { return doc.dispatchEvent(e); },
            matchMedia: (query) => ({
                matches: query.includes('prefers-reduced-motion'),
                media: query,
                addEventListener() {},
                removeEventListener() {},
                addListener() {},
                removeListener() {},
            }),
            getComputedStyle: () => ({ getPropertyValue: () => '' }),
            requestAnimationFrame: (cb) => setTimeout(() => cb(Date.now()), 0),
            cancelAnimationFrame: (id) => clearTimeout(id),
            scrollTo: () => {},
            Event, UIEvent, MouseEvent, KeyboardEvent, FocusEvent, CustomEvent,
            Node, Element, HTMLElement, SVGElement, Document, DocumentFragment, Text, Comment,
            HTMLIFrameElement, HTMLTemplateElement, HTMLInputElement, HTMLTextAreaElement, HTMLButtonElement, HTMLFormElement, HTMLSelectElement, HTMLAnchorElement,
        };
        win.window = win;
        win.self = win;
        doc.defaultView = win;

        setGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        setGlobal('window', win);
        setGlobal('document', doc);
        setGlobal('location', loc);
        setGlobal('history', win.history);
        for (const k of [
            'Node', 'Element', 'HTMLElement', 'SVGElement', 'Document', 'DocumentFragment', 'Text', 'Comment',
            'HTMLIFrameElement', 'HTMLTemplateElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLButtonElement', 'HTMLFormElement', 'HTMLSelectElement', 'HTMLAnchorElement',
            'Event', 'UIEvent', 'MouseEvent', 'KeyboardEvent', 'FocusEvent', 'CustomEvent',
        ]) {
            setGlobal(k, win[k]);
        }
        setGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} });
        setGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
        setGlobal('MutationObserver', class { observe() {} disconnect() {} takeRecords() { return []; } });
        setGlobal('requestAnimationFrame', win.requestAnimationFrame);
        setGlobal('cancelAnimationFrame', win.cancelAnimationFrame);

        return {
            doc,
            win,
            Event,
            HTMLInputElement,
            HTMLTextAreaElement,
            restore() {
                for (const [k, desc] of Object.entries(prev)) {
                    if (desc) Object.defineProperty(globalThis, k, desc);
                    else delete globalThis[k];
                }
            },
        };
    }

    async function withMockedFetch(mockFn, callback) {
        globalThis.fetch = mockFn;
        try {
            return await callback();
        } finally {
            globalThis.fetch = failClosedFetch;
        }
    }

    const validSuites = new Set([
        'all',
        'tokens',
        'components',
        'components-bva',
        'components-bva-controls',
        'components-bva-modal',
        'components-bva-card',
        'contact-ui',
        'contact-behavior',
        'formsubmit',
        'formsubmit-happy',
        'formsubmit-valid',
        'formsubmit-validation-empty',
        'formsubmit-validation-email',
        'formsubmit-unicode-long',
        'formsubmit-http-error',
        'formsubmit-network-error',
        'scenario1',
        'scenario2',
        'contrast',
    ]);

    if (!validSuites.has(suite)) {
        assert(false, `Unknown --suite=${suite}`);
    }

    const shouldRun = (name) => suite === 'all' || suite === name;
    const needsFormsubmit =
        suite === 'all' ||
        suite === 'formsubmit' ||
        suite.startsWith('formsubmit-') ||
        suite === 'scenario1' ||
        suite === 'scenario2';
    const needsContactBehavior =
        suite === 'all' ||
        suite === 'contact-behavior' ||
        suite === 'scenario2';
    const needsVite =
        suite === 'all' ||
        suite === 'components' ||
        suite === 'components-bva' ||
        suite === 'components-bva-controls' ||
        suite === 'components-bva-modal' ||
        suite === 'components-bva-card' ||
        suite === 'contact-ui' ||
        needsContactBehavior ||
        needsFormsubmit;

    // =========================================================================
    // Suite: tokens
    // =========================================================================
    if (shouldRun('tokens')) {
        console.log('[Suite: tokens — Blade, Tailwind, CSS Variables, Inertia & Build Manifest]');
        const appBladePath = path.resolve('resources/views/app.blade.php');
        assert(fs.existsSync(appBladePath), 'resources/views/app.blade.php exists');
        if (fs.existsSync(appBladePath)) {
            const appBlade = fs.readFileSync(appBladePath, 'utf8');
            assert(appBlade.includes('fonts.googleapis.com'), 'app.blade.php connects to Google Fonts');
            assert(appBlade.includes('fonts.gstatic.com'), 'app.blade.php preconnects to Google Fonts gstatic');
            assert(appBlade.includes('Instrument+Serif'), 'app.blade.php preloads Instrument Serif');
            assert(appBlade.includes('Plus+Jakarta+Sans'), 'app.blade.php preloads Plus Jakarta Sans');
            assert(appBlade.includes('meta name="color-scheme" content="dark"'), 'app.blade.php declares dark color-scheme meta');
            assert(appBlade.includes('meta name="theme-color" content="#0D0D0D"'), 'app.blade.php declares #0D0D0D theme-color meta');
            assert(appBlade.includes('@vite('), 'app.blade.php invokes Vite asset directive');
            assertStrictFourColors(appBlade, 'resources/views/app.blade.php');
        }

        const tailwindPath = path.resolve('tailwind.config.js');
        const cssPath = path.resolve('resources/css/app.css');
        assert(fs.existsSync(tailwindPath), 'tailwind.config.js exists');
        assert(fs.existsSync(cssPath), 'resources/css/app.css exists');

        if (fs.existsSync(tailwindPath)) {
            const tailwind = fs.readFileSync(tailwindPath, 'utf8');
            assert(tailwind.includes('Instrument Serif'), 'tailwind.config.js configures Instrument Serif');
            assert(tailwind.includes('#0D0D0D'), 'tailwind.config.js defines Jet Black (#0D0D0D)');
            assert(tailwind.includes('#224F10'), 'tailwind.config.js defines Forest Green (#224F10)');
            assert(tailwind.includes('#EAFFD0'), 'tailwind.config.js defines Soft Ivory (#EAFFD0)');
            assert(tailwind.includes('#B0E454'), 'tailwind.config.js defines Lime Green (#B0E454)');
            assert(!/\bobsidian\b/i.test(tailwind), 'tailwind.config.js excludes legacy obsidian token family');
            assert(!/\bmoss\b/i.test(tailwind), 'tailwind.config.js excludes legacy moss token family');
            assert(!/\bstudio\s*:/i.test(tailwind), 'tailwind.config.js excludes legacy studio token family');
            assertStrictFourColors(tailwind, 'tailwind.config.js');
        }

        if (fs.existsSync(cssPath)) {
            const css = fs.readFileSync(cssPath, 'utf8');
            assert(css.includes('--color-jet-black: #0D0D0D'), 'app.css defines --color-jet-black: #0D0D0D');
            assert(css.includes('--color-forest-green: #224F10'), 'app.css defines --color-forest-green: #224F10');
            assert(css.includes('--color-soft-ivory: #EAFFD0'), 'app.css defines --color-soft-ivory: #EAFFD0');
            assert(css.includes('--color-lime-green: #B0E454'), 'app.css defines --color-lime-green: #B0E454');
            assert(css.includes('Instrument Serif'), 'app.css applies Instrument Serif to headings');
            assert(css.includes('::selection'), 'app.css defines ::selection styles');
            assertStrictFourColors(css, 'resources/css/app.css');
        }

        const appJsxPath = path.resolve('resources/js/app.jsx');
        assert(fs.existsSync(appJsxPath), 'resources/js/app.jsx exists');
        if (fs.existsSync(appJsxPath)) {
            const appJsx = fs.readFileSync(appJsxPath, 'utf8');
            assert(appJsx.includes('createInertiaApp'), 'app.jsx initializes createInertiaApp');
            assert(appJsx.includes('progress:') && appJsx.includes('#B0E454'), 'app.jsx configures #B0E454 progress bar');
        }

        const manifestPath = path.resolve('public/build/manifest.json');
        assert(fs.existsSync(manifestPath), 'public/build/manifest.json exists');
        if (fs.existsSync(manifestPath)) {
            try {
                const rawManifest = fs.readFileSync(manifestPath, 'utf8');
                const manifest = JSON.parse(rawManifest);
                assert(typeof manifest === 'object' && manifest !== null, 'manifest.json is valid JSON');
                assert(manifest['resources/js/app.jsx'] !== undefined, 'manifest contains resources/js/app.jsx');
                assert(manifest['resources/css/app.css'] !== undefined, 'manifest contains resources/css/app.css');
                assert(!rawManifest.includes('Admin/Inquiries'), 'manifest.json omits Admin/Inquiries chunks');

                const jsFile = manifest['resources/js/app.jsx']?.file;
                const cssFile = manifest['resources/css/app.css']?.file;
                if (jsFile) {
                    assert(fs.existsSync(path.resolve('public/build', jsFile)), `Compiled JS chunk exists: ${jsFile}`);
                }
                if (cssFile) {
                    assert(fs.existsSync(path.resolve('public/build', cssFile)), `Compiled CSS chunk exists: ${cssFile}`);
                }
            } catch (e) {
                assert(false, `manifest.json parse error: ${e.message}`);
            }
        }
    }

    // =========================================================================
    // Suite: contrast (WCAG 2.1 AA verification of 4-color brand palette)
    // =========================================================================
    if (shouldRun('contrast')) {
        console.log('\n[Suite: contrast — WCAG 2.1 Brand Palette Contrast Audit]');
        const jet = parseHex('#0D0D0D');
        const forest = parseHex('#224F10');
        const ivory = parseHex('#EAFFD0');
        const lime = parseHex('#B0E454');
        const forestSurface20 = alphaComposite(forest, jet, 0.20);

        const pairings = [
            { name: 'Soft Ivory (#EAFFD0) on Jet Black (#0D0D0D)', fg: ivory, bg: jet, target: 4.5 },
            { name: 'Soft Ivory 65% (#EAFFD0/65) on Jet Black (#0D0D0D)', fg: alphaComposite(ivory, jet, 0.65), bg: jet, target: 4.5 },
            { name: 'Soft Ivory 65% (#EAFFD0/65) on Forest Tint rgba(34,79,16,0.20)', fg: alphaComposite(ivory, forestSurface20, 0.65), bg: forestSurface20, target: 4.5 },
            { name: 'Soft Ivory 75% (#EAFFD0/75) on Forest Tint rgba(34,79,16,0.20)', fg: alphaComposite(ivory, forestSurface20, 0.75), bg: forestSurface20, target: 4.5 },
            { name: 'Lime Green (#B0E454) on Jet Black (#0D0D0D)', fg: lime, bg: jet, target: 4.5 },
            { name: 'Lime Green (#B0E454) on Forest Green (#224F10)', fg: lime, bg: forest, target: 4.5 },
            { name: 'Soft Ivory (#EAFFD0) on Forest Green (#224F10)', fg: ivory, bg: forest, target: 4.5 },
            { name: 'Jet Black (#0D0D0D) on Lime Green (#B0E454)', fg: jet, bg: lime, target: 4.5 },
        ];

        for (const p of pairings) {
            const ratio = contrastRatio(p.fg, p.bg);
            assert(
                ratio >= p.target,
                `${p.name}: ${ratio.toFixed(2)}:1 >= ${p.target}:1`
            );
        }
    }

    // =========================================================================
    // Vite SSR & FormSubmit Suites
    // =========================================================================
    if (needsVite) {
        const { createServer } = await import('vite');
        const React = (await import('react')).default;
        const { renderToStaticMarkup } = await import('react-dom/server');
        const { createInertiaApp } = await import('@inertiajs/react');

        const vite = await createServer({
            server: { middlewareMode: true },
            appType: 'custom',
            logLevel: 'silent',
        });

        try {
            // -----------------------------------------------------------------
            // Suite: components
            // -----------------------------------------------------------------
            if (shouldRun('components')) {
                console.log('\n[Suite: components — UI & Portfolio SSR 4-Color Audit]');
                try {
                    const { default: Button } = await vite.ssrLoadModule('/resources/js/Components/UI/Button.jsx');
                    const primaryBtn = renderToStaticMarkup(React.createElement(Button, { variant: 'primary' }, 'Commission Sanctuary'));
                    assert(primaryBtn.includes('Commission Sanctuary'), 'Button primary renders children');
                    assert(primaryBtn.includes('<button'), 'Button without href renders <button>');
                    assert(primaryBtn.includes('rounded-full'), 'Button primary uses rounded-full pill shape');
                    assert(primaryBtn.includes('duration-300') && primaryBtn.includes('ease-out'), 'Button primary uses 300ms ease-out transition');
                    assert(
                        primaryBtn.includes('bg-[#224F10]') || primaryBtn.includes('bg-forest'),
                        'Button primary uses Forest Green (#224F10) background'
                    );
                    assert(
                        primaryBtn.includes('border-[#B0E454]/40') || primaryBtn.includes('border-lime/40'),
                        'Button primary uses 1px #B0E454/40 border'
                    );
                    assert(
                        primaryBtn.includes('text-[#EAFFD0]') || primaryBtn.includes('text-ivory'),
                        'Button primary uses Soft Ivory (#EAFFD0) text'
                    );
                    assertStrictFourColors(primaryBtn, 'Button(primary) SSR');

                    const linkBtn = renderToStaticMarkup(React.createElement(Button, { href: '/projects', variant: 'secondary' }, 'View Portfolio'));
                    assert(linkBtn.includes('href="/projects"'), 'Button with href renders <a> Link');
                    assertStrictFourColors(linkBtn, 'Button(secondary) SSR');

                    const { default: Badge } = await vite.ssrLoadModule('/resources/js/Components/UI/Badge.jsx');
                    for (const variant of ['neutral', 'foliage', 'outline', 'forest', 'lime']) {
                        const badgeHtml = renderToStaticMarkup(React.createElement(Badge, { variant }, `Tag-${variant}`));
                        assert(badgeHtml.includes(`Tag-${variant}`), `Badge(${variant}) renders children`);
                        assertStrictFourColors(badgeHtml, `Badge(${variant}) SSR`);
                    }

                    const { default: Input } = await vite.ssrLoadModule('/resources/js/Components/UI/Input.jsx');
                    const inputHtml = renderToStaticMarkup(React.createElement(Input, {
                        label: 'Sender',
                        name: 'email',
                        required: true,
                        error: 'Invalid email',
                        placeholder: 'Your email address',
                        value: '',
                        onChange: () => {},
                    }));
                    assert(inputHtml.includes('Invalid email'), 'Input renders error message');
                    assertStrictFourColors(inputHtml, 'Input SSR');

                    const { default: Modal } = await vite.ssrLoadModule('/resources/js/Components/UI/Modal.jsx');
                    const modalHtml = renderToStaticMarkup(React.createElement(Modal, {
                        isOpen: true,
                        onClose: () => {},
                        title: 'Masterplan Schematic',
                    }, React.createElement('p', null, 'Modal Body')));
                    assert(modalHtml.includes('Masterplan Schematic'), 'Modal renders title under SSR');
                    assertStrictFourColors(modalHtml, 'Modal SSR');

                    const { default: ProjectCard } = await vite.ssrLoadModule('/resources/js/Components/Portfolio/ProjectCard.jsx');
                    const cardHtml = renderToStaticMarkup(React.createElement(ProjectCard, {
                        project: {
                            id: 1,
                            title: 'Komorebi Moss Sanctuary',
                            slug: 'komorebi-moss-sanctuary',
                            location: 'Kyoto, Japan',
                            year: 2024,
                            area_size: '640 m²',
                            category: 'Project Design',
                            cover_image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26',
                            excerpt: 'Velvet moss hummocks.',
                            is_featured: true,
                        },
                    }));
                    assert(cardHtml.includes('Komorebi Moss Sanctuary'), 'ProjectCard renders title');
                    assert(cardHtml.includes('aspect-[16/10]'), 'ProjectCard enforces aspect-[16/10]');
                    assert(cardHtml.includes('href="/projects/komorebi-moss-sanctuary"'), 'ProjectCard links to canonical slug');
                    assertStrictFourColors(cardHtml, 'ProjectCard SSR');

                    const { default: FilterBar } = await vite.ssrLoadModule('/resources/js/Components/Portfolio/FilterBar.jsx');
                    const filterHtml = renderToStaticMarkup(React.createElement(FilterBar, {
                        search: 'Zen',
                        sort: 'newest',
                        totalCount: 12,
                        filteredCount: 3,
                        onSearchChange: () => {},
                        onSortChange: () => {},
                    }));
                    assert(filterHtml.includes('value="Zen"'), 'FilterBar renders search input value');
                    assert(filterHtml.includes('newest'), 'FilterBar renders sort control');
                    assertStrictFourColors(filterHtml, 'FilterBar SSR');
                } catch (err) {
                    assert(false, `SSR component suite threw: ${err.message}`);
                }
            }

            // -----------------------------------------------------------------
            // Suite: components-bva (and focused sub-suites)
            // -----------------------------------------------------------------
            if (shouldRun('components-bva') || shouldRun('components-bva-controls')) {
                console.log('\n[Suite: components-bva-controls — Button & Badge Boundary SSR Checks]');
                try {
                    const { default: Button } = await vite.ssrLoadModule('/resources/js/Components/UI/Button.jsx');
                    const unknownBtn = renderToStaticMarkup(React.createElement(Button, { variant: 'nonexistent', disabled: true }, 'Fallback'));
                    assert(unknownBtn.includes('Fallback') && unknownBtn.includes('disabled'), 'Button unknown variant & disabled fallback works');
                    assertStrictFourColors(unknownBtn, 'Button(unknown) SSR');

                    const { default: Badge } = await vite.ssrLoadModule('/resources/js/Components/UI/Badge.jsx');
                    const unknownBadge = renderToStaticMarkup(React.createElement(Badge, { variant: 'nonexistent' }, 'UnknownTag'));
                    assert(unknownBadge.includes('UnknownTag'), 'Badge unknown variant falls back cleanly');
                    assertStrictFourColors(unknownBadge, 'Badge(unknown) SSR');
                } catch (err) {
                    assert(false, `SSR components-bva-controls suite threw: ${err.message}`);
                }
            }

            if (shouldRun('components-bva') || shouldRun('components-bva-modal')) {
                console.log('\n[Suite: components-bva-modal — Modal Boundary SSR Checks]');
                try {
                    const { default: Modal } = await vite.ssrLoadModule('/resources/js/Components/UI/Modal.jsx');
                    const closedModal = renderToStaticMarkup(React.createElement(Modal, { isOpen: false, onClose: () => {}, title: 'Hidden' }, 'Secret'));
                    assert(!closedModal.includes('Secret'), 'Modal isOpen=false renders empty output');

                    const nullTitleModal = renderToStaticMarkup(React.createElement(Modal, { isOpen: true, onClose: () => {}, title: null }, 'Untitled Body'));
                    assert(nullTitleModal.includes('Untitled Body'), 'Modal title=null renders children cleanly');
                    assertStrictFourColors(nullTitleModal, 'Modal(null title) SSR');
                } catch (err) {
                    assert(false, `SSR components-bva-modal suite threw: ${err.message}`);
                }
            }

            if (shouldRun('components-bva') || shouldRun('components-bva-card')) {
                console.log('\n[Suite: components-bva-card — ProjectCard Boundary SSR Checks]');
                try {
                    const { default: ProjectCard } = await vite.ssrLoadModule('/resources/js/Components/Portfolio/ProjectCard.jsx');
                    const nullCard = renderToStaticMarkup(React.createElement(ProjectCard, { project: null }));
                    assert(nullCard === '', 'ProjectCard project=null renders empty string');

                    const minCard = renderToStaticMarkup(React.createElement(ProjectCard, { project: { title: 'Minimal', slug: 'minimal' } }));
                    assert(minCard.includes('Minimal') && minCard.includes('aspect-[16/10]'), 'ProjectCard minimal props preserves aspect-[16/10]');
                    assertStrictFourColors(minCard, 'ProjectCard(minimal) SSR');
                } catch (err) {
                    assert(false, `SSR components-bva-card suite threw: ${err.message}`);
                }
            }

            // -----------------------------------------------------------------
            // Suite: contact-ui (via createInertiaApp)
            // -----------------------------------------------------------------
            if (shouldRun('contact-ui') || shouldRun('scenario1')) {
                console.log('\n[Suite: contact-ui — Contact/Index.jsx Inertia SSR Compose-Email UI]');
                const contactPath = path.resolve('resources/js/Pages/Contact/Index.jsx');
                assert(fs.existsSync(contactPath), 'resources/js/Pages/Contact/Index.jsx exists');

                if (fs.existsSync(contactPath)) {
                    try {
                        const ContactModule = await vite.ssrLoadModule('/resources/js/Pages/Contact/Index.jsx');
                        const ContactIndex = ContactModule.default;

                        const mockPage = {
                            component: 'Contact/Index',
                            url: '/contact',
                            version: '1',
                            props: {
                                studios: [
                                    { city: 'Kyoto Atelier', address: 'Nakagyo Ward', email: 'kyoto@studiokode.design', phone: '+81 75 000 0001', hours: 'Mon–Fri' },
                                    { city: 'Zurich Studio', address: 'Kreis 1', email: 'zurich@studiokode.design', phone: '+41 44 000 0002', hours: 'Mon–Fri' },
                                    { city: 'Melbourne Office', address: 'Fitzroy', email: 'melbourne@studiokode.design', phone: '+61 3 0000 0003', hours: 'Mon–Fri' },
                                ],
                                consultationDetails: {
                                    leadTime: '4–6 weeks lead time.',
                                    minimumScale: 'Private sanctuaries from 150 m².',
                                },
                                flash: {},
                                errors: {},
                            },
                        };

                        const ssrResult = await createInertiaApp({
                            page: mockPage,
                            resolve: () => ContactIndex,
                            setup: ({ App, props }) => React.createElement(App, props),
                            render: renderToStaticMarkup,
                        });

                        const html = ssrResult?.body || '';
                        assert(html.includes('New Message'), 'Contact/Index renders "New Message" compose header');

                        const toInputMatch = html.match(/<input[^>]*kodelandscapestudio@gmail\.com[^>]*>/i);
                        assert(
                            Boolean(toInputMatch && /\b(readonly|disabled)\b/i.test(toInputMatch[0])),
                            'Contact/Index renders read-only/disabled To field with kodelandscapestudio@gmail.com'
                        );

                        const fromInputMatch = html.match(/<input[^>]*placeholder="Your email address"[^>]*>/i);
                        assert(
                            Boolean(fromInputMatch && /\brequired\b/i.test(fromInputMatch[0])),
                            'Contact/Index renders required From field with placeholder "Your email address"'
                        );

                        const subjectInputMatch = html.match(/<input[^>]*placeholder="Subject"[^>]*>/i);
                        assert(
                            Boolean(subjectInputMatch && /\brequired\b/i.test(subjectInputMatch[0])),
                            'Contact/Index renders required Subject field with placeholder "Subject"'
                        );

                        const messageTextareaMatch = html.match(/<textarea[^>]*placeholder="Write your message\.\.\."[^>]*>/i);
                        assert(
                            Boolean(messageTextareaMatch && /\brequired\b/i.test(messageTextareaMatch[0])),
                            'Contact/Index renders required Message textarea with placeholder "Write your message..."'
                        );

                        assert(html.includes('border-b'), 'Contact/Index uses border-b 1px row separators');
                        const pillButtons = [...html.matchAll(/<button[^>]*rounded-full[^>]*>([\s\S]*?)<\/button>/gi)];
                        const hasSendButton = pillButtons.some((m) => {
                            const visibleText = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                            return /^Send$/i.test(visibleText);
                        });
                        assert(
                            hasSendButton,
                            'Contact/Index renders pill-shaped (rounded-full) "Send" button'
                        );

                        assert(
                            !/name="(?:site_location|estimated_area|budget_range|phone)"/i.test(html),
                            'Contact/Index removes legacy consultation form fields'
                        );

                        assertStrictFourColors(html, 'Contact/Index SSR');
                    } catch (err) {
                        assert(false, `Contact/Index SSR failed: ${err.message}`);
                    }
                }
            }

            // -----------------------------------------------------------------
            // Suites: formsubmit-* / scenario1 / scenario2
            // -----------------------------------------------------------------
            if (needsFormsubmit) {
                const formsubmitPath = path.resolve('resources/js/lib/formsubmit.js');
                const exists = fs.existsSync(formsubmitPath);
                assert(exists, 'resources/js/lib/formsubmit.js exists');

                if (exists) {
                    let mod;
                    try {
                        mod = await vite.ssrLoadModule('/resources/js/lib/formsubmit.js');
                    } catch (err) {
                        assert(false, `Failed to load resources/js/lib/formsubmit.js: ${err.message}`);
                        mod = null;
                    }

                    if (mod) {
                        const { FORMSUBMIT_ENDPOINT: endpoint, validateComposeMessage, sendComposeMessage } = mod;
                        assert(endpoint === FORMSUBMIT_ENDPOINT, `FORMSUBMIT_ENDPOINT equals ${FORMSUBMIT_ENDPOINT}`);
                        assert(typeof validateComposeMessage === 'function', 'validateComposeMessage is exported function');
                        assert(typeof sendComposeMessage === 'function', 'sendComposeMessage is exported function');

                        if (typeof validateComposeMessage === 'function' && typeof sendComposeMessage === 'function') {
                            // 1. formsubmit-valid
                            if (shouldRun('formsubmit') || shouldRun('formsubmit-valid')) {
                                console.log('\n[Suite: formsubmit-valid]');
                                const res = validateComposeMessage({
                                    from: 'client@atelier.com',
                                    subject: 'Masterplan Consultation',
                                    message: 'Interested in terraced stone courtyard.',
                                });
                                assert(res?.valid === true, 'validateComposeMessage returns valid=true for valid input');
                                assert(
                                    res?.errors && Object.keys(res.errors).length === 0,
                                    'validateComposeMessage returns empty errors object for valid input'
                                );
                            }

                            // 2. formsubmit-happy & scenario1
                            if (shouldRun('formsubmit') || shouldRun('formsubmit-happy') || shouldRun('scenario1')) {
                                console.log('\n[Suite: formsubmit-happy / scenario1]');
                                const calls = [];
                                const mockOkFetch = async (url, options) => {
                                    calls.push({ url, options });
                                    return {
                                        ok: true,
                                        status: 200,
                                        json: async () => ({ success: 'true', message: 'The form was submitted successfully.' }),
                                    };
                                };

                                await withMockedFetch(mockOkFetch, async () => {
                                    const result = await sendComposeMessage(
                                        {
                                            from: ' eleanor@estate.ch ',
                                            subject: ' Courtyard Sanctuary ',
                                            message: ' Requesting botanical brief. ',
                                        },
                                        mockOkFetch
                                    );
                                    assert(calls.length === 1, 'sendComposeMessage issues exactly 1 fetch call');
                                    assert(calls[0]?.url === FORMSUBMIT_ENDPOINT, 'fetch targets exact FormSubmit AJAX endpoint');
                                    assert(calls[0]?.options?.method === 'POST', 'fetch uses POST method');

                                    const headers = calls[0]?.options?.headers || {};
                                    const ct = headers['Content-Type'] || headers['content-type'];
                                    const accept = headers['Accept'] || headers['accept'];
                                    assert(ct === 'application/json', 'fetch sets Content-Type: application/json');
                                    assert(accept === 'application/json', 'fetch sets Accept: application/json');

                                    const body = JSON.parse(calls[0]?.options?.body || '{}');
                                    assert(body.email === 'eleanor@estate.ch', 'payload.email matches trimmed From');
                                    assert(body._replyto === 'eleanor@estate.ch', 'payload._replyto matches trimmed From');
                                    assert(body._subject === 'Courtyard Sanctuary', 'payload._subject matches trimmed Subject');
                                    assert(body.message === 'Requesting botanical brief.', 'payload.message matches trimmed Message');
                                    assert(body._template === 'basic', 'payload._template === "basic"');
                                    assert(body._captcha === 'false', 'payload._captcha === "false"');
                                    assert(result !== null && result?.success !== false, 'sendComposeMessage resolves success');

                                    const defaultResult = await sendComposeMessage({
                                        from: 'eleanor@estate.ch',
                                        subject: 'Default Fetch Fallback',
                                        message: 'Testing globalThis.fetch fallback without 2nd fetchImpl arg.',
                                    });
                                    assert(calls.length === 2, 'sendComposeMessage without 2nd arg falls back to mocked globalThis.fetch');
                                    assert(defaultResult !== null && defaultResult?.success !== false, 'sendComposeMessage default globalThis.fetch fallback resolves success');
                                });
                            }

                            // 3. formsubmit-validation-empty
                            if (shouldRun('formsubmit') || shouldRun('formsubmit-validation-empty') || shouldRun('scenario2')) {
                                console.log('\n[Suite: formsubmit-validation-empty]');
                                let fetchCount = 0;
                                const spyFetch = async () => {
                                    fetchCount++;
                                    throw new Error('Should not call fetch on empty validation');
                                };
                                await withMockedFetch(spyFetch, async () => {
                                    const emptyRes = validateComposeMessage({ from: '', subject: '', message: '' });
                                    assert(emptyRes?.valid === false, 'Empty fields fail validation');
                                    assert(Boolean(emptyRes?.errors?.from && emptyRes?.errors?.subject && emptyRes?.errors?.message), 'Empty fields populate errors.from, errors.subject, errors.message');

                                    const wsRes = validateComposeMessage({ from: '   ', subject: '   ', message: '   ' });
                                    assert(wsRes?.valid === false, 'Whitespace-only fields fail validation');
                                    assert(Boolean(wsRes?.errors?.from && wsRes?.errors?.subject && wsRes?.errors?.message), 'Whitespace-only fields populate all 3 field errors');
                                    assert(fetchCount === 0, 'Validation performs 0 fetch calls');
                                });
                            }

                            // 4. formsubmit-validation-email
                            if (shouldRun('formsubmit') || shouldRun('formsubmit-validation-email') || shouldRun('scenario2')) {
                                console.log('\n[Suite: formsubmit-validation-email]');
                                let fetchCount = 0;
                                const invalidEmails = ['plainaddress', '@example.com', 'user@', 'a b@c.com', 'no-tld@domain'];
                                await withMockedFetch(async () => {
                                    fetchCount++;
                                    throw new Error('Should not call fetch');
                                }, async () => {
                                    for (const badEmail of invalidEmails) {
                                        const res = validateComposeMessage({
                                            from: badEmail,
                                            subject: 'Valid Subject',
                                            message: 'Valid message body',
                                        });
                                        assert(res?.valid === false && Boolean(res?.errors?.from), `Rejects invalid email "${badEmail}"`);
                                    }
                                    assert(fetchCount === 0, 'Invalid email validation performs 0 fetch calls');
                                });
                            }

                            // 5. formsubmit-unicode-long
                            if (shouldRun('formsubmit') || shouldRun('formsubmit-unicode-long')) {
                                console.log('\n[Suite: formsubmit-unicode-long]');
                                const calls = [];
                                const mockOkFetch = async (url, options) => {
                                    calls.push({ url, options });
                                    return { ok: true, status: 200, json: async () => ({ success: 'true' }) };
                                };
                                const unicodeMessage = '京都の庭園相談 🌿 <script>alert(1)</script> ' + 'M'.repeat(4950);

                                await withMockedFetch(mockOkFetch, async () => {
                                    await sendComposeMessage(
                                        {
                                            from: 'kenji@kyoto-gardens.jp',
                                            subject: '石庭デザイン — Phase 1',
                                            message: unicodeMessage,
                                        },
                                        mockOkFetch
                                    );
                                    assert(calls.length === 1, 'Unicode & 5000-char payload submits 1 mocked fetch');
                                    const parsed = JSON.parse(calls[0]?.options?.body || '{}');
                                    assert(parsed.message === unicodeMessage, 'Multibyte UTF-8, <script> literal, and 5000-char message preserved verbatim');
                                    assert(parsed._subject === '石庭デザイン — Phase 1', 'Multibyte subject preserved verbatim');
                                });
                            }

                            // 6. formsubmit-http-error
                            if (shouldRun('formsubmit') || shouldRun('formsubmit-http-error')) {
                                console.log('\n[Suite: formsubmit-http-error]');
                                for (const status of [500, 422]) {
                                    const mockErrFetch = async () => ({
                                        ok: false,
                                        status,
                                        json: async () => ({ message: `HTTP ${status} error` }),
                                    });
                                    await withMockedFetch(mockErrFetch, async () => {
                                        let failedCleanly = false;
                                        try {
                                            const res = await sendComposeMessage(
                                                { from: 'client@atelier.com', subject: 'Test', message: 'Body' },
                                                mockErrFetch
                                            );
                                            if (res?.success === false || res?.ok === false) {
                                                failedCleanly = true;
                                            }
                                        } catch (err) {
                                            failedCleanly = Boolean(err);
                                        }
                                        assert(failedCleanly, `sendComposeMessage surfaces HTTP ${status} error cleanly`);
                                    });
                                }
                            }

                            // 7. formsubmit-network-error & scenario2 retry recovery
                            if (shouldRun('formsubmit') || shouldRun('formsubmit-network-error') || shouldRun('scenario2')) {
                                console.log('\n[Suite: formsubmit-network-error / scenario2]');
                                const mockFalseOkFetch = async () => ({
                                    ok: true,
                                    status: 200,
                                    json: async () => ({ success: 'false', message: 'Activation required' }),
                                });
                                await withMockedFetch(mockFalseOkFetch, async () => {
                                    let failedCleanly = false;
                                    try {
                                        const res = await sendComposeMessage(
                                            { from: 'client@atelier.com', subject: 'Test', message: 'Body' },
                                            mockFalseOkFetch
                                        );
                                        if (res?.success === false || res?.ok === false) {
                                            failedCleanly = true;
                                        }
                                    } catch (err) {
                                        failedCleanly = Boolean(err);
                                    }
                                    assert(failedCleanly, 'sendComposeMessage rejects HTTP 200 with { success: "false" }');
                                });

                                const mockRejectFetch = async () => {
                                    throw new TypeError('Failed to fetch');
                                };
                                await withMockedFetch(mockRejectFetch, async () => {
                                    let failedCleanly = false;
                                    try {
                                        const res = await sendComposeMessage(
                                            { from: 'client@atelier.com', subject: 'Test', message: 'Body' },
                                            mockRejectFetch
                                        );
                                        if (res?.success === false || res?.ok === false) {
                                            failedCleanly = true;
                                        }
                                    } catch (err) {
                                        failedCleanly = Boolean(err);
                                    }
                                    assert(failedCleanly, 'sendComposeMessage surfaces network TypeError rejection cleanly');
                                });

                                // Scenario 2: Transient 503 followed by successful retry without losing caller payload
                                const retryCalls = [];
                                const callerPayload = {
                                    from: 'client@estate.com',
                                    subject: 'Terrace Design',
                                    message: 'Please review the attached site parameters.',
                                };
                                const transientThenOkFetch = async (url, options) => {
                                    retryCalls.push({ url, options });
                                    if (retryCalls.length === 1) {
                                        return { ok: false, status: 503, json: async () => ({ message: 'Temporary outage' }) };
                                    }
                                    return { ok: true, status: 200, json: async () => ({ success: 'true' }) };
                                };

                                await withMockedFetch(transientThenOkFetch, async () => {
                                    let firstFailed = false;
                                    try {
                                        const r1 = await sendComposeMessage(callerPayload, transientThenOkFetch);
                                        if (r1?.success === false || r1?.ok === false) firstFailed = true;
                                    } catch {
                                        firstFailed = true;
                                    }
                                    assert(firstFailed, 'Scenario 2: First transient 503 attempt fails cleanly');
                                    assert(
                                        callerPayload.from === 'client@estate.com' &&
                                        callerPayload.subject === 'Terrace Design' &&
                                        callerPayload.message === 'Please review the attached site parameters.',
                                        'Scenario 2: Caller payload preserved after failure'
                                    );

                                    const r2 = await sendComposeMessage(callerPayload, transientThenOkFetch);
                                    assert(retryCalls.length === 2, 'Scenario 2: Retry sends second mocked fetch call');
                                    assert(r2 !== null && r2?.success !== false, 'Scenario 2: Retry succeeds cleanly');
                                });
                            }
                        }
                    }
                }
            }

            // -----------------------------------------------------------------
            // Suite: contact-behavior (Interactive React DOM simulation in Node)
            // -----------------------------------------------------------------
            if (needsContactBehavior) {
                console.log('\n[Suite: contact-behavior — Interactive Contact/Index.jsx DOM Simulation]');
                const contactPath = path.resolve('resources/js/Pages/Contact/Index.jsx');
                const formsubmitPath = path.resolve('resources/js/lib/formsubmit.js');
                assert(fs.existsSync(contactPath), 'contact-behavior: resources/js/Pages/Contact/Index.jsx exists');
                assert(fs.existsSync(formsubmitPath), 'contact-behavior: resources/js/lib/formsubmit.js exists');

                if (fs.existsSync(contactPath)) {
                    const dom = installNodeDomShim();
                    const reactMod = await import('react');
                    const act = reactMod.act || (await import('react-dom/test-utils')).act;
                    const { createRoot } = await import('react-dom/client');
                    let root = null;

                    try {
                        const ContactModule = await vite.ssrLoadModule('/resources/js/Pages/Contact/Index.jsx');
                        const ContactIndex = ContactModule.default;
                        const appEl = dom.doc.createElement('div');
                        appEl.id = 'app';
                        dom.doc.body.appendChild(appEl);

                        const mockPage = {
                            component: 'Contact/Index',
                            url: '/contact',
                            version: '1',
                            props: {
                                studios: [
                                    { city: 'Kyoto Atelier', address: 'Nakagyo Ward', email: 'kyoto@studiokode.design', phone: '+81 75 000 0001', hours: 'Mon–Fri' },
                                    { city: 'Zurich Studio', address: 'Kreis 1', email: 'zurich@studiokode.design', phone: '+41 44 000 0002', hours: 'Mon–Fri' },
                                    { city: 'Melbourne Office', address: 'Fitzroy', email: 'melbourne@studiokode.design', phone: '+61 3 0000 0003', hours: 'Mon–Fri' },
                                ],
                                consultationDetails: {
                                    leadTime: '4–6 weeks lead time.',
                                    minimumScale: 'Private sanctuaries from 150 m².',
                                },
                                flash: {},
                                errors: {},
                            },
                        };

                        await act(async () => {
                            await createInertiaApp({
                                id: 'app',
                                page: mockPage,
                                resolve: () => ContactIndex,
                                setup({ el, App, props }) {
                                    root = createRoot(el);
                                    root.render(React.createElement(App, props));
                                },
                            });
                        });

                        await act(async () => {
                            await new Promise((r) => setTimeout(r, 20));
                        });

                        const form = appEl.querySelector('form');
                        const allInputs = appEl.querySelectorAll('input');
                        const toInput = allInputs.find((el) => (el.value || el.getAttribute('value') || '').includes('kodelandscapestudio@gmail.com')) || null;
                        const fromInput = appEl.querySelector('input[placeholder="Your email address"]');
                        const subjectInput = appEl.querySelector('input[placeholder="Subject"]');
                        const messageTextarea = appEl.querySelector('textarea[placeholder="Write your message..."]');
                        const submitButtons = appEl.querySelectorAll('button[type="submit"]');
                        const sendButton = submitButtons.find((b) => /send/i.test(b.textContent || '')) || submitButtons[0] || null;

                        const hasNewMessageHeading = appEl.innerHTML.includes('New Message');
                        assert(Boolean(form), 'contact-behavior: <form> mounts in DOM');
                        assert(hasNewMessageHeading, 'contact-behavior: renders "New Message" header in mounted DOM');
                        assert(Boolean(toInput && (toInput.readOnly || toInput.disabled)), 'contact-behavior: To field is read-only/disabled with studio email');
                        assert(Boolean(fromInput && subjectInput && messageTextarea), 'contact-behavior: From, Subject, Message controls mount with expected placeholders');
                        assert(Boolean(sendButton && sendButton.className.includes('rounded-full')), 'contact-behavior: Send submit button mounts with rounded-full');

                        if (form && fromInput && subjectInput && messageTextarea && sendButton && hasNewMessageHeading) {
                            const setControlValue = (el, nextVal) => {
                                let proto = el.localName === 'textarea' ? dom.HTMLTextAreaElement.prototype : dom.HTMLInputElement.prototype;
                                let descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
                                while (!descriptor && proto) {
                                    proto = Object.getPrototypeOf(proto);
                                    if (proto) descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
                                }
                                descriptor.set.call(el, nextVal);
                                el.dispatchEvent(new dom.Event('input', { bubbles: true }));
                                el.dispatchEvent(new dom.Event('change', { bubbles: true }));
                            };

                            // (a) Invalid/empty submit -> 0 fetch calls, validation feedback rendered
                            let invalidFetchCalls = 0;
                            await withMockedFetch(async () => {
                                invalidFetchCalls++;
                                return { ok: true, status: 200, json: async () => ({ success: 'true' }) };
                            }, async () => {
                                const beforeText = appEl.textContent;
                                await act(async () => {
                                    form.dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                                });
                                assert(invalidFetchCalls === 0, 'contact-behavior (a): invalid/empty submit makes 0 fetch calls');
                                const alerts = appEl.querySelectorAll('[role="alert"]');
                                const textChanged = appEl.textContent !== beforeText;
                                const hasValidationFeedback = alerts.length > 0 || (textChanged && /required|email|subject|message|valid|enter|fill|wajib/i.test(appEl.textContent));
                                assert(hasValidationFeedback, 'contact-behavior (a): invalid/empty submit renders validation feedback');
                            });

                            // (b) Valid submit with deferred mocked fetch -> Send button disabled while in flight
                            await act(async () => {
                                setControlValue(fromInput, 'eleanor@estate.ch');
                                setControlValue(subjectInput, 'Terrace Garden Brief');
                                setControlValue(messageTextarea, 'Requesting botanical consultation.');
                            });

                            let resolveDeferredFetch = null;
                            const deferredCalls = [];
                            const deferredFetch = (url, options) => {
                                deferredCalls.push({ url, options });
                                return new Promise((resolve) => {
                                    resolveDeferredFetch = resolve;
                                });
                            };

                            await withMockedFetch(deferredFetch, async () => {
                                await act(async () => {
                                    form.dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                                    await Promise.resolve();
                                });

                                assert(deferredCalls.length === 1, 'contact-behavior (b): valid submit invokes mocked fetch once');
                                assert(deferredCalls[0]?.url === FORMSUBMIT_ENDPOINT, 'contact-behavior (b): fetch targets exact FormSubmit endpoint');
                                assert(sendButton.disabled === true, 'contact-behavior (b): Send button becomes disabled (loading state) while fetch is in flight');

                                // (c) Resolve mocked fetch with HTTP 500 -> Send re-enables, inputs preserved, 4-color error banner
                                const preErrorText = appEl.textContent;
                                await act(async () => {
                                    resolveDeferredFetch({
                                        ok: false,
                                        status: 500,
                                        json: async () => ({ message: 'Temporary FormSubmit failure' }),
                                    });
                                    await Promise.resolve();
                                    await Promise.resolve();
                                    await new Promise((r) => setTimeout(r, 10));
                                });

                                assert(sendButton.disabled === false, 'contact-behavior (c): Send button re-enables after HTTP 500');
                                assert(fromInput.value === 'eleanor@estate.ch', 'contact-behavior (c): From input value preserved on HTTP 500');
                                assert(subjectInput.value === 'Terrace Garden Brief', 'contact-behavior (c): Subject input value preserved on HTTP 500');
                                assert(messageTextarea.value === 'Requesting botanical consultation.', 'contact-behavior (c): Message textarea value preserved on HTTP 500');

                                const errorAlerts = appEl.querySelectorAll('[role="alert"]');
                                const hasErrorBanner = errorAlerts.length > 0 || (appEl.textContent !== preErrorText && /error|failed|unable|wrong|try again|unavailable|gagal/i.test(appEl.textContent));
                                assert(hasErrorBanner, 'contact-behavior (c): HTTP 500 renders error notification banner');
                                assertStrictFourColors(appEl.innerHTML, 'Contact/Index HTTP 500 DOM');
                            });

                            // (d) Retry valid submit with HTTP 200 { success: 'true' } -> inputs reset to "", 4-color success banner
                            const retryCalls = [];
                            const okRetryFetch = async (url, options) => {
                                retryCalls.push({ url, options });
                                return {
                                    ok: true,
                                    status: 200,
                                    json: async () => ({ success: 'true', message: 'The form was submitted successfully.' }),
                                };
                            };

                            await withMockedFetch(okRetryFetch, async () => {
                                const preSuccessText = appEl.textContent;
                                await act(async () => {
                                    form.dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                                    await Promise.resolve();
                                    await Promise.resolve();
                                    await new Promise((r) => setTimeout(r, 10));
                                });

                                assert(retryCalls.length === 1, 'contact-behavior (d): retry submit sends mocked fetch call');
                                assert(sendButton.disabled === false, 'contact-behavior (d): Send button re-enables after HTTP 200');
                                assert(fromInput.value === '', 'contact-behavior (d): From input resets to "" on HTTP 200');
                                assert(subjectInput.value === '', 'contact-behavior (d): Subject input resets to "" on HTTP 200');
                                assert(messageTextarea.value === '', 'contact-behavior (d): Message textarea resets to "" on HTTP 200');

                                const statusBanners = appEl.querySelectorAll('[role="status"]');
                                const hasSuccessBanner = statusBanners.length > 0 || (appEl.textContent !== preSuccessText && /success|sent|thank|received|delivered|berhasil|terkirim/i.test(appEl.textContent));
                                assert(hasSuccessBanner, 'contact-behavior (d): HTTP 200 renders success notification banner');
                                assertStrictFourColors(appEl.innerHTML, 'Contact/Index HTTP 200 DOM');
                            });
                        }
                    } catch (err) {
                        assert(false, `contact-behavior DOM simulation failed: ${err.message}`);
                    } finally {
                        if (root) {
                            await act(async () => {
                                root.unmount();
                            });
                        }
                        await new Promise((r) => setTimeout(r, 25));
                        dom.restore();
                    }
                }
            }
        } finally {
            await vite.close();
        }
    }

    console.log('\n=================================================================');
    console.log(`  Total Checks: ${passed + failed} | Passed: ${passed} | Failed: ${failed}  `);
    console.log('=================================================================\n');

    if (failed > 0) {
        process.exit(1);
    }
}

runEmpiricalE2ERunner();
