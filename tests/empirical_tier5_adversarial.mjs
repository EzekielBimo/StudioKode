const failClosedFetch = async (url) => {
    throw new Error(`NETWORK_ISOLATION_VIOLATION: Unexpected unmocked fetch(${url})`);
};
globalThis.fetch = failClosedFetch;

import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { createServer } from 'vite';
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';

const ALLOWED_BRAND_HEXES = new Set(['#0D0D0D', '#224F10', '#EAFFD0', '#B0E454']);
const ALLOWED_BRAND_RGB_TUPLES = new Set(['13,13,13', '34,79,16', '234,255,208', '176,228,84']);
const DISALLOWED_COLOR_UTILITY_REGEX =
    /(?:^|[\s"'`{])(?:[a-z0-9_/[\]=-]+:)*(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|divide|fill|stroke|from|via|to|placeholder|caret|accent|outline|shadow|decoration)-(?:(?:white|black|emerald|rose|stone|amber|teal|slate|zinc|gray|neutral|red|green|blue|indigo|purple|pink|yellow|orange|cyan|sky|violet|fuchsia)(?:-\d{2,3})?|lime-\d{2,3})(?:\/\d{1,3}|\/\[[^\]]+\])?(?=[\s"'`}]|$)/gi;

const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/kodelandscapestudio@gmail.com';

function installNodeDomShim(initialUrl = 'http://localhost/contact') {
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
        preventDefault() {
            if (this.cancelable) this.defaultPrevented = true;
        }
        stopPropagation() {
            this.propagationStopped = true;
        }
        stopImmediatePropagation() {
            this.propagationStopped = true;
        }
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
        get firstChild() {
            return this.childNodes[0] || null;
        }
        get lastChild() {
            return this.childNodes[this.childNodes.length - 1] || null;
        }
        get nextSibling() {
            if (!this.parentNode) return null;
            const idx = this.parentNode.childNodes.indexOf(this);
            return idx >= 0 ? this.parentNode.childNodes[idx + 1] || null : null;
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
            return Boolean(
                other &&
                    this.nodeType === other.nodeType &&
                    this.nodeName === other.nodeName &&
                    this.textContent === other.textContent
            );
        }
        appendChild(child) {
            return this.insertBefore(child, null);
        }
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
            const pathList = [];
            let cur = this;
            while (cur) {
                pathList.push(cur);
                cur = cur.parentNode;
            }
            for (let i = pathList.length - 1; i >= 0; i--) {
                if (event.propagationStopped) break;
                const node = pathList[i];
                event.currentTarget = node;
                const listeners = node._listeners?.get(`${event.type}:1`);
                if (listeners) {
                    for (const fn of [...listeners]) fn.call(node, event);
                }
            }
            for (let i = 0; i < pathList.length; i++) {
                if (event.propagationStopped) break;
                if (i > 0 && !event.bubbles) break;
                const node = pathList[i];
                event.currentTarget = node;
                const listeners = node._listeners?.get(`${event.type}:0`);
                if (listeners) {
                    for (const fn of [...listeners]) fn.call(node, event);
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
        constructor(data = '') {
            super(3, '#text');
            this.data = String(data);
        }
        get textContent() {
            return this.data;
        }
        set textContent(v) {
            this.data = String(v ?? '');
        }
        get nodeValue() {
            return this.data;
        }
        set nodeValue(v) {
            this.data = String(v ?? '');
        }
    }

    class Comment extends Node {
        constructor(data = '') {
            super(8, '#comment');
            this.data = String(data);
        }
        get textContent() {
            return '';
        }
    }

    class DocumentFragment extends Node {
        constructor() {
            super(11, '#document-fragment');
        }
    }

    class Element extends Node {
        constructor(tagName, namespaceURI = 'http://www.w3.org/1999/xhtml') {
            super(1, String(tagName).toUpperCase());
            this.tagName = this.nodeName;
            this.localName = String(tagName).toLowerCase();
            this.namespaceURI = namespaceURI;
            this.attributesMap = new Map();
            this.style = new Proxy(
                {},
                {
                    set: (t, p, val) => {
                        t[p] = String(val ?? '');
                        return true;
                    },
                    get: (t, p) => t[p] ?? '',
                }
            );
            this.dataset = {};
        }
        get id() {
            return this.attributesMap.get('id') || '';
        }
        set id(v) {
            this.setAttribute('id', String(v));
        }
        get className() {
            return this.attributesMap.get('class') || '';
        }
        set className(v) {
            this.setAttribute('class', String(v));
        }
        setAttribute(k, v) {
            this.attributesMap.set(String(k).toLowerCase(), String(v));
        }
        setAttributeNS(ns, k, v) {
            this.setAttribute(k, v);
        }
        getAttribute(k) {
            const key = String(k).toLowerCase();
            return this.attributesMap.has(key) ? this.attributesMap.get(key) : null;
        }
        getAttributeNames() {
            return [...this.attributesMap.keys()];
        }
        hasAttribute(k) {
            return this.attributesMap.has(String(k).toLowerCase());
        }
        removeAttribute(k) {
            this.attributesMap.delete(String(k).toLowerCase());
        }
        get attributes() {
            return [...this.attributesMap.entries()].map(([name, value]) => ({ name, value }));
        }
        get innerHTML() {
            return this.childNodes
                .map((c) => {
                    if (c.nodeType === 3) return c.data;
                    if (c.nodeType === 8) return '';
                    return c.outerHTML || '';
                })
                .join('');
        }
        set innerHTML(_html) {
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
        focus() {
            doc.activeElement = this;
        }
        blur() {
            if (doc.activeElement === this) doc.activeElement = doc.body;
        }
        click() {
            this.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        }
        querySelectorAll(selector) {
            const results = [];
            const parts = selector
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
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
        querySelector(selector) {
            return this.querySelectorAll(selector)[0] || null;
        }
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
        get value() {
            return this._value;
        }
        set value(v) {
            this._value = String(v ?? '');
        }
        get checked() {
            return this._checked;
        }
        set checked(v) {
            this._checked = Boolean(v);
        }
        get disabled() {
            return this.hasAttribute('disabled');
        }
        set disabled(v) {
            if (v) this.setAttribute('disabled', '');
            else this.removeAttribute('disabled');
        }
        get readOnly() {
            return this.hasAttribute('readonly');
        }
        set readOnly(v) {
            if (v) this.setAttribute('readonly', '');
            else this.removeAttribute('readonly');
        }
        get required() {
            return this.hasAttribute('required');
        }
        set required(v) {
            if (v) this.setAttribute('required', '');
            else this.removeAttribute('required');
        }
        get type() {
            return this.getAttribute('type') || 'text';
        }
        set type(v) {
            this.setAttribute('type', v);
        }
    }
    class HTMLTextAreaElement extends HTMLInputElement {
        constructor() {
            super('textarea');
        }
        get type() {
            return 'textarea';
        }
        get value() {
            return super.value;
        }
        set value(v) {
            super.value = v;
        }
    }
    class HTMLButtonElement extends HTMLElement {
        constructor() {
            super('button');
        }
        get disabled() {
            return this.hasAttribute('disabled');
        }
        set disabled(v) {
            if (v) this.setAttribute('disabled', '');
            else this.removeAttribute('disabled');
        }
        get type() {
            return this.getAttribute('type') || 'submit';
        }
        set type(v) {
            this.setAttribute('type', v);
        }
    }
    class HTMLFormElement extends HTMLElement {
        constructor() {
            super('form');
        }
        submit() {
            this.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        }
        reset() {}
    }
    class HTMLOptionElement extends HTMLElement {
        constructor() {
            super('option');
            this._selected = null;
        }
        get value() {
            return this.hasAttribute('value') ? this.getAttribute('value') : this.textContent;
        }
        set value(v) {
            this.setAttribute('value', String(v ?? ''));
        }
        get selected() {
            return this._selected !== null ? this._selected : this.hasAttribute('selected');
        }
        set selected(v) {
            this._selected = Boolean(v);
        }
        get defaultSelected() {
            return this.hasAttribute('selected');
        }
        set defaultSelected(v) {
            if (v) this.setAttribute('selected', '');
            else this.removeAttribute('selected');
        }
    }
    class HTMLSelectElement extends HTMLInputElement {
        constructor() {
            super('select');
            this.multiple = false;
        }
        get options() {
            return this.querySelectorAll('option');
        }
        get value() {
            const opts = this.options;
            const selectedOpt = opts.find((o) => o.selected);
            if (selectedOpt) return selectedOpt.value;
            return opts[0] ? opts[0].value : this._value;
        }
        set value(v) {
            const str = String(v ?? '');
            this._value = str;
            for (const opt of this.options) {
                opt.selected = opt.value === str;
            }
        }
    }
    class HTMLAnchorElement extends HTMLElement {
        constructor() {
            super('a');
        }
        get href() {
            return this.getAttribute('href') || '';
        }
        set href(v) {
            this.setAttribute('href', v);
        }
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
            else if (t === 'option') el = new HTMLOptionElement();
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
        getElementById(id) {
            return this.documentElement.querySelector(`#${id}`);
        }
        querySelector(s) {
            return this.documentElement.querySelector(s);
        }
        querySelectorAll(s) {
            return this.documentElement.querySelectorAll(s);
        }
        getElementsByTagName(t) {
            return this.documentElement.getElementsByTagName(t);
        }
    }

    const doc = new Document();
    const loc = new URL(initialUrl);
    const win = {
        document: doc,
        location: loc,
        history: { state: {}, replaceState() {}, pushState() {} },
        navigator: { userAgent: 'Node.js Tier5 DOM' },
        scrollY: 0,
        scrollX: 0,
        innerWidth: 1280,
        innerHeight: 800,
        addEventListener(t, fn) {
            doc.addEventListener(t, fn);
        },
        removeEventListener(t, fn) {
            doc.removeEventListener(t, fn);
        },
        dispatchEvent(e) {
            return doc.dispatchEvent(e);
        },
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
        Event,
        UIEvent,
        MouseEvent,
        KeyboardEvent,
        FocusEvent,
        CustomEvent,
        Node,
        Element,
        HTMLElement,
        SVGElement,
        Document,
        DocumentFragment,
        Text,
        Comment,
        HTMLIFrameElement,
        HTMLTemplateElement,
        HTMLInputElement,
        HTMLTextAreaElement,
        HTMLButtonElement,
        HTMLFormElement,
        HTMLSelectElement,
        HTMLOptionElement,
        HTMLAnchorElement,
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
        'Node',
        'Element',
        'HTMLElement',
        'SVGElement',
        'Document',
        'DocumentFragment',
        'Text',
        'Comment',
        'HTMLIFrameElement',
        'HTMLTemplateElement',
        'HTMLInputElement',
        'HTMLTextAreaElement',
        'HTMLButtonElement',
        'HTMLFormElement',
        'HTMLSelectElement',
        'HTMLOptionElement',
        'HTMLAnchorElement',
        'Event',
        'UIEvent',
        'MouseEvent',
        'KeyboardEvent',
        'FocusEvent',
        'CustomEvent',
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
        KeyboardEvent,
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

function setControlValue(dom, el, nextVal) {
    let proto = el.localName === 'textarea' ? dom.HTMLTextAreaElement.prototype : dom.HTMLInputElement.prototype;
    let descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
    while (!descriptor && proto) {
        proto = Object.getPrototypeOf(proto);
        if (proto) descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
    }
    descriptor.set.call(el, nextVal);
    el.dispatchEvent(new dom.Event('input', { bubbles: true }));
    el.dispatchEvent(new dom.Event('change', { bubbles: true }));
}

function collectJsxFiles(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...collectJsxFiles(full));
        else if (full.endsWith('.jsx')) out.push(full);
    }
    return out.sort();
}

/**
 * StudioKode Tier 5 Adversarial Hardening Empirical Probe Runner
 *
 * Runs under Node 24 ESM with strict fail-closed fetch isolation.
 */
async function runTier5AdversarialProbe() {
    console.log('=====================================================================');
    console.log('  StudioKode Tier 5 Adversarial Hardening Empirical Probe Runner     ');
    console.log('=====================================================================\n');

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

    const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'silent' });

    try {
        // =====================================================================
        // Suite 1: UI Primitives Boundary & Null Resilience
        // =====================================================================
        console.log('[Suite 1: UI Primitives Boundary & Null Resilience under SSR]');

        const { default: Button } = await vite.ssrLoadModule('/resources/js/Components/UI/Button.jsx');

        const unknownVariantBtn = renderToStaticMarkup(React.createElement(Button, { variant: 'unrecognized_adversarial_variant' }, 'Fallback Button'));
        assert(unknownVariantBtn.includes('Fallback Button'), 'Button renders children with unrecognized variant');
        assert(unknownVariantBtn.includes('bg-[#224F10]'), 'Button falls back to primary variant styling for unknown variant');

        const disabledBtn = renderToStaticMarkup(React.createElement(Button, { disabled: true }, 'Disabled Action'));
        assert(disabledBtn.includes('disabled=""') || disabledBtn.includes('disabled'), 'Button carries disabled attribute');
        assert(disabledBtn.includes('disabled:opacity-50'), 'Button includes disabled opacity styling');

        const linkBtn = renderToStaticMarkup(React.createElement(Button, { href: '/contact', target: '_blank', rel: 'noopener' }, 'External Link'));
        assert(linkBtn.includes('href="/contact"'), 'Button with href renders Link anchor tag');
        assert(linkBtn.includes('target="_blank"'), 'Button passes external target attribute');

        const { default: Badge } = await vite.ssrLoadModule('/resources/js/Components/UI/Badge.jsx');

        const variants = ['neutral', 'foliage', 'outline', 'outline-light', 'forest', 'lime'];
        for (const variant of variants) {
            const badgeHtml = renderToStaticMarkup(React.createElement(Badge, { variant }, `Variant ${variant}`));
            assert(badgeHtml.includes(`Variant ${variant}`), `Badge renders ${variant} variant correctly`);
        }

        const unknownBadge = renderToStaticMarkup(React.createElement(Badge, { variant: 'super_exotic_badge' }, 'Exotic Badge'));
        assert(unknownBadge.includes('Exotic Badge'), 'Badge renders text with unknown variant');
        assert(unknownBadge.includes('bg-[#224F10]/15'), 'Badge falls back to neutral variant styling');

        const { default: Modal } = await vite.ssrLoadModule('/resources/js/Components/UI/Modal.jsx');

        const closedModalHtml = renderToStaticMarkup(React.createElement(Modal, {
            isOpen: false,
            onClose: () => {},
            title: 'Hidden Modal'
        }, React.createElement('p', null, 'Hidden text')));
        assert(!closedModalHtml.includes('Hidden text'), 'Modal with isOpen=false renders no content');

        const nullTitleModalHtml = renderToStaticMarkup(React.createElement(Modal, {
            isOpen: true,
            onClose: () => {},
            title: null
        }, React.createElement('p', null, 'Modal Content Without Title')));
        assert(nullTitleModalHtml.includes('Modal Content Without Title'), 'Modal renders children even when title is null');
        assert(nullTitleModalHtml.includes('backdrop-blur'), 'Modal renders backdrop blur overlay');

        // =====================================================================
        // Suite 2: Portfolio Components Adversarial Prop Testing
        // =====================================================================
        console.log('\n[Suite 2: Portfolio Components Adversarial Prop Testing under SSR]');

        const { default: ProjectCard } = await vite.ssrLoadModule('/resources/js/Components/Portfolio/ProjectCard.jsx');

        const nullCardHtml = renderToStaticMarkup(React.createElement(ProjectCard, { project: null }));
        assert(nullCardHtml === '', 'ProjectCard with null project returns null cleanly');

        const minimalProject = {
            id: 999,
            title: 'Adversarial Barebones Cloister',
            slug: 'adversarial-barebones-cloister',
        };
        const minimalCardHtml = renderToStaticMarkup(React.createElement(ProjectCard, { project: minimalProject }));
        assert(minimalCardHtml.includes('Adversarial Barebones Cloister'), 'ProjectCard renders minimal project title');
        assert(minimalCardHtml.includes('aspect-[16/10]'), 'ProjectCard preserves anti-CLS aspect ratio with minimal data');
        assert(minimalCardHtml.includes('href="/projects/adversarial-barebones-cloister"'), 'ProjectCard generates correct slug link');

        const projectWithNullExcerpt = {
            id: 1000,
            title: 'Sanctuary With Null Excerpt',
            slug: 'sanctuary-null-excerpt',
            excerpt: null,
            cover_image: 'https://images.unsplash.com/test.jpg',
            location: 'Kyoto',
            year: 2024,
            area_size: '500 m²',
        };
        const nullExcerptCardHtml = renderToStaticMarkup(React.createElement(ProjectCard, { project: projectWithNullExcerpt }));
        assert(nullExcerptCardHtml.includes('Sanctuary With Null Excerpt'), 'ProjectCard renders when excerpt is null');

        const { default: ImageGallery } = await vite.ssrLoadModule('/resources/js/Components/Portfolio/ImageGallery.jsx');

        const emptyGalleryHtml = renderToStaticMarkup(React.createElement(ImageGallery, { images: [] }));
        assert(emptyGalleryHtml === '', 'ImageGallery with empty images array returns null');

        const nullGalleryHtml = renderToStaticMarkup(React.createElement(ImageGallery, { images: null }));
        assert(nullGalleryHtml === '', 'ImageGallery with null images returns null without throwing');

        const singleImageGallery = [
            { id: 1, image_path: 'https://images.unsplash.com/single.jpg', caption: 'Solo Visual Archive' }
        ];
        const singleGalleryHtml = renderToStaticMarkup(React.createElement(ImageGallery, { images: singleImageGallery }));
        assert(singleGalleryHtml.includes('Solo Visual Archive'), 'ImageGallery renders caption for single image');
        assert(singleGalleryHtml.includes('aspect-[4/3]'), 'ImageGallery enforces aspect-[4/3] on grid items');

        const { default: FilterBar } = await vite.ssrLoadModule('/resources/js/Components/Portfolio/FilterBar.jsx');

        const zeroFilterHtml = renderToStaticMarkup(React.createElement(FilterBar, {
            search: '',
            sort: 'newest',
            totalCount: 0,
            filteredCount: 0,
            onSearchChange: () => {},
            onSortChange: () => {},
        }));
        assert(zeroFilterHtml.includes('Search sanctuaries'), 'FilterBar renders search input');
        assert(!zeroFilterHtml.includes('Showing 0 of 0 Works'), 'FilterBar omits count label when counts are 0');

        const extremeSearch = '極限の庭園デザイン'.repeat(20);
        const extremeFilterHtml = renderToStaticMarkup(React.createElement(FilterBar, {
            search: extremeSearch,
            sort: 'area_desc',
            totalCount: 50,
            filteredCount: 2,
            onSearchChange: () => {},
            onSortChange: () => {},
        }));
        assert(extremeFilterHtml.includes(extremeSearch), 'FilterBar handles long unicode search string without truncation error');
        assert(extremeFilterHtml.includes('Showing 2 of 50 Works'), 'FilterBar renders count summary');

        // =====================================================================
        // Suite 3: Anti-Slop Architectural Tokens & Codebase Invariants
        // =====================================================================
        console.log('\n[Suite 3: Anti-Slop Architectural Tokens & Codebase Invariants]');

        const tailwind = fs.readFileSync(path.resolve('tailwind.config.js'), 'utf8');
        const appCss = fs.readFileSync(path.resolve('resources/css/app.css'), 'utf8');
        const appBlade = fs.readFileSync(path.resolve('resources/views/app.blade.php'), 'utf8');

        assert(tailwind.includes('#0D0D0D'), 'Tailwind defines Jet Black (#0D0D0D)');
        assert(tailwind.includes('#224F10'), 'Tailwind defines Forest Green (#224F10)');
        assert(tailwind.includes('#B0E454'), 'Tailwind defines Lime Green (#B0E454)');
        assert(tailwind.includes('#EAFFD0'), 'Tailwind defines Soft Ivory (#EAFFD0)');

        assert(appCss.includes('#0D0D0D'), 'CSS defines Jet Black (#0D0D0D)');
        assert(appCss.includes('#224F10'), 'CSS defines Forest Green (#224F10)');
        assert(appCss.includes('#B0E454'), 'CSS defines Lime Green (#B0E454)');
        assert(appCss.includes('#EAFFD0'), 'CSS defines Soft Ivory (#EAFFD0)');

        assert(appBlade.includes('Instrument+Serif'), 'Root Blade links Google Fonts Instrument Serif');
        assert(tailwind.includes('Instrument Serif'), 'Tailwind font-serif includes Instrument Serif');
        assert(appCss.includes('Instrument Serif'), 'Global CSS font headings include Instrument Serif');
        assert(appCss.includes('::selection'), 'Global CSS defines custom ::selection styling');
        assert(tailwind.includes('jet') && tailwind.includes('forest') && tailwind.includes('ivory') && tailwind.includes('lime'), 'Tailwind defines 4 official brand color keys');

        // =====================================================================
        // Suite 4: formsubmit.js & Contact/Index.jsx White-Box Adversarial DOM
        // =====================================================================
        console.log('\n[Suite 4: formsubmit.js & Contact/Index.jsx White-Box Adversarial DOM]');
        const formsubmitMod = await import(pathToFileURL(path.resolve('resources/js/lib/formsubmit.js')).href);
        const { validateComposeMessage } = formsubmitMod;

        for (const badEmail of ['user@domain..com', 'user@domain.com.', 'user@.domain.com']) {
            const res = validateComposeMessage({ from: badEmail, subject: 'Valid', message: 'Valid body' });
            assert(res.valid === false && Boolean(res.errors.from), `validateComposeMessage rejects malformed domain email "${badEmail}"`);
        }

        const wsRes = validateComposeMessage({ from: '   \t ', subject: '\n  ', message: '   ' });
        assert(
            wsRes.valid === false && Boolean(wsRes.errors.from && wsRes.errors.subject && wsRes.errors.message),
            'validateComposeMessage rejects whitespace-only fields'
        );

        const nonStringRes = validateComposeMessage({ from: 123, subject: ['x'], message: {} });
        assert(
            nonStringRes.valid === false && Boolean(nonStringRes.errors.from && nonStringRes.errors.subject && nonStringRes.errors.message),
            'validateComposeMessage safely rejects non-string field payloads'
        );

        const dom = installNodeDomShim('http://localhost/contact');
        const reactMod = await import('react');
        const act = reactMod.act || (await import('react-dom/test-utils')).act;
        const { createRoot } = await import('react-dom/client');
        const { createInertiaApp, router } = await import('@inertiajs/react');
        const viteDom = await createServer({ server: { middlewareMode: true }, logLevel: 'silent' });

        try {
            let root = null;
            try {
                const { default: ContactIndex } = await viteDom.ssrLoadModule('/resources/js/Pages/Contact/Index.jsx');
                const appEl = dom.doc.createElement('div');
                appEl.id = 'app';
                dom.doc.body.appendChild(appEl);

                // Null studios / consultationDetails resilience
                await act(async () => {
                    await createInertiaApp({
                        id: 'app',
                        page: {
                            component: 'Contact/Index',
                            url: '/contact',
                            version: '1',
                            props: { studios: null, consultationDetails: null, flash: {}, errors: {} },
                        },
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

                assert(appEl.innerHTML.includes('New Message'), 'Contact/Index mounts cleanly with studios=null and consultationDetails=null');

                const form = appEl.querySelector('form');
                const fromInput = appEl.querySelector('input[placeholder="Your email address"]');
                const subjectInput = appEl.querySelector('input[placeholder="Subject"]');
                const messageTextarea = appEl.querySelector('textarea[placeholder="Write your message..."]');

                // Trigger validation errors on all 3 fields, then edit only 'from' -> only 'from' error clears
                await act(async () => {
                    form.dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                });
                assert(
                    Boolean(
                        appEl.querySelector('#compose-from-error') &&
                            appEl.querySelector('#compose-subject-error') &&
                            appEl.querySelector('#compose-message-error')
                    ),
                    'Contact/Index renders per-field validation errors on empty submit'
                );

                await act(async () => {
                    setControlValue(dom, fromInput, 'client@atelier.com');
                });
                assert(
                    !appEl.querySelector('#compose-from-error') &&
                        Boolean(appEl.querySelector('#compose-subject-error')) &&
                        Boolean(appEl.querySelector('#compose-message-error')),
                    'Typing in From clears only errors.from while keeping Subject & Message errors'
                );

                await act(async () => {
                    setControlValue(dom, subjectInput, 'Botanical Courtyard');
                    setControlValue(dom, messageTextarea, 'Private estate consultation.');
                });

                // Same-tick double-submit -> issues only 1 mocked fetch call
                let resolvePending = null;
                let fetchCalls = 0;
                const deferredFetch = async (url) => {
                    fetchCalls++;
                    assert(url === FORMSUBMIT_ENDPOINT, 'Contact/Index submits to exact FormSubmit endpoint');
                    return new Promise((resolve) => {
                        resolvePending = resolve;
                    });
                };

                await withMockedFetch(deferredFetch, async () => {
                    await act(async () => {
                        form.dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                        form.dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                        await Promise.resolve();
                    });
                    assert(fetchCalls === 1, 'Same-tick double-submit issues strictly 1 mocked fetch call via isSubmittingRef.current');

                    // Resolve with HTTP 200 { success: false } (boolean)
                    await act(async () => {
                        resolvePending({
                            ok: true,
                            status: 200,
                            json: async () => ({ success: false, message: 'Service temporarily paused' }),
                        });
                        await Promise.resolve();
                        await Promise.resolve();
                        await new Promise((r) => setTimeout(r, 10));
                    });
                });

                const alertAfterBoolFalse = appEl.querySelector('[role="alert"]');
                assert(
                    Boolean(alertAfterBoolFalse && alertAfterBoolFalse.textContent.includes('Service temporarily paused')),
                    'HTTP 200 { success: false } renders 4-color [role="alert"] error banner'
                );
                assert(
                    fromInput.value === 'client@atelier.com' &&
                        subjectInput.value === 'Botanical Courtyard' &&
                        messageTextarea.value === 'Private estate consultation.',
                    'HTTP 200 { success: false } preserves form values'
                );

                // Non-JSON HTML 200 response preserves form values and renders [role="alert"]
                await withMockedFetch(async () => ({
                    ok: true,
                    status: 200,
                    json: async () => {
                        throw new SyntaxError('Unexpected token < in JSON');
                    },
                }), async () => {
                    await act(async () => {
                        form.dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                        await Promise.resolve();
                        await Promise.resolve();
                        await new Promise((r) => setTimeout(r, 10));
                    });
                });

                const alertAfterHtml = appEl.querySelector('[role="alert"]');
                assert(Boolean(alertAfterHtml && alertAfterHtml.className.includes('bg-[#0D0D0D]')), 'HTTP 200 non-JSON HTML renders 4-color [role="alert"]');
                assert(
                    fromInput.value === 'client@atelier.com' && subjectInput.value === 'Botanical Courtyard',
                    'HTTP 200 non-JSON HTML preserves form input values'
                );
            } finally {
                if (root) {
                    await act(async () => root.unmount());
                }
            }

        // =====================================================================
        // Suite 5: ImageGallery.jsx Interactive Lightbox Race & Boundary DOM
        // =====================================================================
        console.log('\n[Suite 5: ImageGallery.jsx Interactive Lightbox Race & Boundary DOM]');
        {
            const fmHost = await import('framer-motion');
            const fmVite = await viteDom.ssrLoadModule('framer-motion');
            const prevSkipHost = fmHost.MotionGlobalConfig.skipAnimations;
            const prevSkipVite = fmVite.MotionGlobalConfig.skipAnimations;
            fmHost.MotionGlobalConfig.skipAnimations = true;
            fmVite.MotionGlobalConfig.skipAnimations = true;
            let root = null;
            try {
                const { default: ImageGalleryCmp } = await viteDom.ssrLoadModule('/resources/js/Components/Portfolio/ImageGallery.jsx');

                // Invalid/missing image_path items are safely ignored
                const invalidGalleryHtml = renderToStaticMarkup(
                    React.createElement(ImageGalleryCmp, {
                        images: [null, {}, { id: 1, image_path: '' }, { id: 2, image_path: '   ' }],
                    })
                );
                assert(invalidGalleryHtml === '', 'ImageGallery ignores items missing valid image_path and returns null');

                let updateGalleryImages = null;
                function GalleryHarness() {
                    const [imgs, setImgs] = React.useState([
                        { id: 1, image_path: 'https://example.com/1.jpg', caption: 'Img 1' },
                        { id: 2, image_path: 'https://example.com/2.jpg', caption: 'Img 2' },
                        { id: 3, image_path: 'https://example.com/3.jpg', caption: 'Img 3' },
                    ]);
                    updateGalleryImages = setImgs;
                    return React.createElement(ImageGalleryCmp, { images: imgs });
                }

                const container = dom.doc.createElement('div');
                dom.doc.body.appendChild(container);
                await act(async () => {
                    root = createRoot(container);
                    root.render(React.createElement(GalleryHarness));
                });

                const thumbs = container
                    .querySelectorAll('button[aria-label]')
                    .filter((b) => (b.getAttribute('aria-label') || '').startsWith('Open gallery image'));
                assert(thumbs.length === 3, 'ImageGallery mounts 3 thumbnail triggers');

                // Open modal on image 0
                await act(async () => {
                    thumbs[0].click();
                });
                assert(
                    Boolean(container.querySelector('[role="dialog"]')) &&
                        dom.doc.body.style.overflow === 'hidden' &&
                        container.textContent.includes('01 / 03'),
                    'Clicking first thumbnail opens lightbox at 01 / 03'
                );

                // Prev wraps 0 -> last (03 / 03)
                await act(async () => {
                    container.querySelector('button[aria-label="Previous Image"]').click();
                });
                assert(container.textContent.includes('03 / 03'), 'Prev wraps index 0 to last image (03 / 03)');

                // Next wraps last -> 0 (01 / 03)
                await act(async () => {
                    container.querySelector('button[aria-label="Next Image"]').click();
                });
                assert(container.textContent.includes('01 / 03'), 'Next wraps last image to index 0 (01 / 03)');

                // ArrowLeft / ArrowRight wrap-around
                await act(async () => {
                    dom.win.dispatchEvent(new dom.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
                });
                assert(container.textContent.includes('03 / 03'), 'ArrowLeft wraps from 01 / 03 to 03 / 03');

                await act(async () => {
                    dom.win.dispatchEvent(new dom.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
                });
                assert(container.textContent.includes('01 / 03'), 'ArrowRight wraps from 03 / 03 to 01 / 03');

                // Escape closes modal (Modal useEffect cleanup restores body overflow='unset' and removes listeners)
                await act(async () => {
                    dom.win.dispatchEvent(new dom.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
                });
                assert(
                    dom.doc.body.style.overflow === 'unset' &&
                        (dom.doc._listeners.get('keydown:0')?.size || 0) === 0,
                    'Escape closes lightbox modal'
                );

                // Same-tick close + Prev/Next click keeps modal closed (G3 regression guard)
                await act(async () => {
                    thumbs[0].click();
                });
                assert(
                    dom.doc.body.style.overflow === 'hidden' &&
                        Boolean(container.querySelector('button[aria-label="Previous Image"]')),
                    'Lightbox re-opens for same-tick race check'
                );

                const closeBtn = container.querySelector('button[aria-label="Close modal"]');
                const prevBtn = container.querySelector('button[aria-label="Previous Image"]');
                const nextBtn = container.querySelector('button[aria-label="Next Image"]');
                await act(async () => {
                    closeBtn.click();
                    prevBtn.click();
                    nextBtn.click();
                });
                assert(
                    dom.doc.body.style.overflow === 'unset' &&
                        (dom.doc._listeners.get('keydown:0')?.size || 0) === 0,
                    'Same-tick close + Prev/Next click keeps lightbox modal closed'
                );

                // Shrinking images array while open clamps selectedIndex cleanly to null
                await act(async () => {
                    thumbs[2].click();
                });
                assert(
                    dom.doc.body.style.overflow === 'hidden' &&
                        container.textContent.includes('03 / 03'),
                    'Lightbox opened at index 2 (03 / 03)'
                );

                await act(async () => {
                    updateGalleryImages([{ id: 1, image_path: 'https://example.com/1.jpg', caption: 'Img 1' }]);
                });
                assert(
                    dom.doc.body.style.overflow === 'unset' &&
                        (dom.doc._listeners.get('keydown:0')?.size || 0) === 0,
                    'Shrinking images array clamps out-of-range selectedIndex to null'
                );
            } finally {
                fmHost.MotionGlobalConfig.skipAnimations = prevSkipHost;
                fmVite.MotionGlobalConfig.skipAnimations = prevSkipVite;
                if (root) {
                    await act(async () => root.unmount());
                }
            }
        }

        // =====================================================================
        // Suite 6: PublicLayout, AdminLayout, media.js & projects.js Edge Cases
        // =====================================================================
        console.log('\n[Suite 6: PublicLayout, AdminLayout, media.js & projects.js Edge Cases]');
        {
            let root = null;
            try {
                const { default: PublicLayout } = await viteDom.ssrLoadModule('/resources/js/Layouts/PublicLayout.jsx');
                const appEl = dom.doc.createElement('div');
                appEl.id = 'app-public';
                dom.doc.body.appendChild(appEl);

                await act(async () => {
                    await createInertiaApp({
                        id: 'app-public',
                        page: {
                            component: 'Home/Index',
                            url: '/?loader=1',
                            version: '1',
                            props: { flash: {}, errors: {} },
                        },
                        resolve: () => () => React.createElement(PublicLayout, null, React.createElement('section', null, 'Hero')),
                        setup({ el, App, props }) {
                            root = createRoot(el);
                            root.render(React.createElement(App, props));
                        },
                    });
                });

                const mainEl = appEl.querySelector('main');
                assert(Boolean(mainEl) && !mainEl.className.includes('pt-20'), 'PublicLayout at url="/?loader=1" strips query string and omits pt-20 on <main>');

                // G14: hash fragment on home URL must also omit pt-20 sm:pt-24
                await act(async () => {
                    await router.setPage({
                        component: 'Home/Index',
                        url: '/#about',
                        version: '1',
                        props: { flash: {}, errors: {} },
                    });
                });
                const mainHashEl = appEl.querySelector('main');
                assert(Boolean(mainHashEl) && !mainHashEl.className.includes('pt-20'), 'PublicLayout at url="/#about" strips hash fragment and omits pt-20 on <main>');
            } finally {
                if (root) {
                    await act(async () => root.unmount());
                }
            }
        }

        {
            let root = null;
            try {
                const { default: AdminLayout } = await viteDom.ssrLoadModule('/resources/js/Layouts/AdminLayout.jsx');
                const appEl = dom.doc.createElement('div');
                appEl.id = 'app-admin';
                dom.doc.body.appendChild(appEl);

                const pageOne = {
                    component: 'Admin/Projects/Index',
                    url: '/admin/projects',
                    version: '1',
                    props: {
                        auth: { user: { name: 'Admin', email: 'admin@studiokode.com' } },
                        flash: { success: 'Flash Notice One' },
                        errors: {},
                    },
                };

                await act(async () => {
                    await createInertiaApp({
                        id: 'app-admin',
                        page: pageOne,
                        resolve: () => () => React.createElement(AdminLayout, { title: 'Projects' }, React.createElement('div', null, 'Body')),
                        setup({ el, App, props }) {
                            root = createRoot(el);
                            root.render(React.createElement(App, props));
                        },
                    });
                });

                assert(appEl.textContent.includes('Flash Notice One'), 'AdminLayout displays initial flash.success banner');

                const closeFlashBtn = appEl.querySelector('button[aria-label="Tutup pemberitahuan"]');
                assert(Boolean(closeFlashBtn), 'AdminLayout renders dismiss flash button');

                await act(async () => {
                    closeFlashBtn.click();
                });
                assert(!appEl.textContent.includes('Flash Notice One'), 'AdminLayout dismisses initial flash banner when clicked');

                await act(async () => {
                    await router.setPage({
                        ...pageOne,
                        props: {
                            ...pageOne.props,
                            flash: { success: 'Flash Notice Two' },
                        },
                    }, { preserveState: true });
                });
                assert(appEl.textContent.includes('Flash Notice Two'), 'AdminLayout resets dismissFlash and displays subsequent flash notice');

                // G11: Dismiss and trigger consecutive IDENTICAL flash string under preserveState: true
                const closeFlashBtnTwo = appEl.querySelector('button[aria-label="Tutup pemberitahuan"]');
                await act(async () => {
                    closeFlashBtnTwo.click();
                });
                assert(!appEl.textContent.includes('Flash Notice Two'), 'AdminLayout dismisses second flash notice when clicked');

                await act(async () => {
                    await router.setPage({
                        ...pageOne,
                        props: {
                            ...pageOne.props,
                            flash: { success: 'Flash Notice Two' },
                        },
                    }, { preserveState: true });
                });
                assert(appEl.textContent.includes('Flash Notice Two'), 'AdminLayout resets dismissFlash for consecutive identical flash strings under preserveState: true');

                // G12: AdminLayout active nav highlighting uses usePage().url even when window.location.pathname differs
                dom.win.location.pathname = '/admin/projects';
                await act(async () => {
                    await router.setPage({
                        component: 'Admin/Profile/Edit',
                        url: '/admin/profile?tab=security#password',
                        version: '1',
                        props: {
                            auth: { user: { name: 'Admin', email: 'admin@studiokode.com' } },
                            flash: {},
                            errors: {},
                        },
                    }, { preserveState: true });
                });

                const profileLinks = appEl.querySelectorAll('a[href="/admin/profile"]');
                const projectsLinks = appEl.querySelectorAll('a[href="/admin/projects"]');
                const hasExactActiveClass = (el) => el.className.split(/\s+/).includes('bg-[#224F10]');
                assert(
                    profileLinks.some(hasExactActiveClass),
                    'AdminLayout highlights /admin/profile when Inertia page.url is /admin/profile despite window.location.pathname=/admin/projects'
                );
                assert(
                    projectsLinks.every((a) => !hasExactActiveClass(a)),
                    'AdminLayout does not wrongly highlight /admin/projects when Inertia page.url is /admin/profile'
                );
            } finally {
                if (root) {
                    await act(async () => root.unmount());
                }
            }
        }

        // G13 & G18: Create.jsx and Edit.jsx render errors.category, errors.published_at, errors.client, and errors.excerpt with role="alert"
        {
            let createRootInst = null;
            let editRootInst = null;
            const origPost = router.post;
            try {
                router.post = (_url, _data, opts) => {
                    opts?.onError?.({
                        category: 'Kategori proyek yang dipilih tidak valid.',
                        published_at: 'Format tanggal publikasi tidak valid.',
                        client: 'Nama klien maksimal 255 karakter.',
                        excerpt: 'Ringkasan proyek tidak valid.',
                    });
                };

                const { default: ProjectsCreate } = await viteDom.ssrLoadModule('/resources/js/Pages/Admin/Projects/Create.jsx');
                const createEl = dom.doc.createElement('div');
                createEl.id = 'app-create';
                dom.doc.body.appendChild(createEl);

                await act(async () => {
                    await createInertiaApp({
                        id: 'app-create',
                        page: {
                            component: 'Admin/Projects/Create',
                            url: '/admin/projects/create',
                            version: '1',
                            props: {
                                auth: { user: { name: 'Admin', email: 'admin@studiokode.com' } },
                                flash: {},
                                errors: {},
                            },
                        },
                        resolve: () => ProjectsCreate,
                        setup({ el, App, props }) {
                            createRootInst = createRoot(el);
                            createRootInst.render(React.createElement(App, props));
                        },
                    });
                });

                await act(async () => {
                    createEl.querySelector('form').dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                });

                const createCategoryErr = createEl.querySelector('#project-category-error');
                const createPubErr = createEl.querySelector('#project-published-at-error');
                const createClientInput = createEl.querySelector('#project-client');
                const createClientErr = createEl.querySelector('#project-client-error');
                const createExcerptInput = createEl.querySelector('#project-excerpt');
                const createExcerptErr = createEl.querySelector('#project-excerpt-error');
                assert(
                    Boolean(createCategoryErr && createCategoryErr.getAttribute('role') === 'alert' && createCategoryErr.textContent.includes('Kategori proyek yang dipilih tidak valid.')),
                    'Create.jsx renders errors.category with role="alert"'
                );
                assert(
                    Boolean(createPubErr && createPubErr.getAttribute('role') === 'alert' && createPubErr.textContent.includes('Format tanggal publikasi tidak valid.')),
                    'Create.jsx renders errors.published_at with role="alert"'
                );
                assert(
                    Boolean(
                        createClientErr &&
                            createClientErr.getAttribute('role') === 'alert' &&
                            createClientErr.textContent.includes('Nama klien maksimal 255 karakter.') &&
                            createClientInput?.getAttribute('aria-invalid') === 'true' &&
                            createClientInput?.getAttribute('aria-describedby') === 'project-client-error'
                    ),
                    'Create.jsx renders #project-client-error with role="alert" and ARIA attributes (G18)'
                );
                assert(
                    Boolean(
                        createExcerptErr &&
                            createExcerptErr.getAttribute('role') === 'alert' &&
                            createExcerptErr.textContent.includes('Ringkasan proyek tidak valid.') &&
                            createExcerptInput?.getAttribute('aria-invalid') === 'true' &&
                            createExcerptInput?.getAttribute('aria-describedby') === 'project-excerpt-error'
                    ),
                    'Create.jsx renders #project-excerpt-error with role="alert" and ARIA attributes (G18)'
                );

                const { default: ProjectsEdit } = await viteDom.ssrLoadModule('/resources/js/Pages/Admin/Projects/Edit.jsx');
                const editEl = dom.doc.createElement('div');
                editEl.id = 'app-edit';
                dom.doc.body.appendChild(editEl);

                await act(async () => {
                    await createInertiaApp({
                        id: 'app-edit',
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
                                    title: 'Sanctuary Edit',
                                    slug: 'sanctuary-edit',
                                    description: 'Desc',
                                    location: 'Kyoto',
                                    year: 2025,
                                    area_size: '200 m²',
                                    category: 'Project Design',
                                    is_featured: false,
                                    published_at: null,
                                    images: [],
                                },
                            },
                        },
                        resolve: () => ProjectsEdit,
                        setup({ el, App, props }) {
                            editRootInst = createRoot(el);
                            editRootInst.render(React.createElement(App, props));
                        },
                    });
                });

                await act(async () => {
                    editEl.querySelector('form').dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                });

                const editCategoryErr = editEl.querySelector('#project-category-error');
                const editPubErr = editEl.querySelector('#project-published-at-error');
                const editClientInput = editEl.querySelector('#project-client');
                const editClientErr = editEl.querySelector('#project-client-error');
                const editExcerptInput = editEl.querySelector('#project-excerpt');
                const editExcerptErr = editEl.querySelector('#project-excerpt-error');
                assert(
                    Boolean(editCategoryErr && editCategoryErr.getAttribute('role') === 'alert' && editCategoryErr.textContent.includes('Kategori proyek yang dipilih tidak valid.')),
                    'Edit.jsx renders errors.category with role="alert"'
                );
                assert(
                    Boolean(editPubErr && editPubErr.getAttribute('role') === 'alert' && editPubErr.textContent.includes('Format tanggal publikasi tidak valid.')),
                    'Edit.jsx renders errors.published_at with role="alert"'
                );
                assert(
                    Boolean(
                        editClientErr &&
                            editClientErr.getAttribute('role') === 'alert' &&
                            editClientErr.textContent.includes('Nama klien maksimal 255 karakter.') &&
                            editClientInput?.getAttribute('aria-invalid') === 'true' &&
                            editClientInput?.getAttribute('aria-describedby') === 'project-client-error'
                    ),
                    'Edit.jsx renders #project-client-error with role="alert" and ARIA attributes (G18)'
                );
                assert(
                    Boolean(
                        editExcerptErr &&
                            editExcerptErr.getAttribute('role') === 'alert' &&
                            editExcerptErr.textContent.includes('Ringkasan proyek tidak valid.') &&
                            editExcerptInput?.getAttribute('aria-invalid') === 'true' &&
                            editExcerptInput?.getAttribute('aria-describedby') === 'project-excerpt-error'
                    ),
                    'Edit.jsx renders #project-excerpt-error with role="alert" and ARIA attributes (G18)'
                );
            } finally {
                router.post = origPost;
                if (createRootInst) {
                    await act(async () => createRootInst.unmount());
                }
                if (editRootInst) {
                    await act(async () => editRootInst.unmount());
                }
            }
        }

        // G16: ProjectGalleryManager displays caption validation error in 4-color [role="alert"]
        {
            const fmHost = await import('framer-motion');
            const fmVite = await viteDom.ssrLoadModule('framer-motion');
            const prevSkipHost = fmHost.MotionGlobalConfig.skipAnimations;
            const prevSkipVite = fmVite.MotionGlobalConfig.skipAnimations;
            fmHost.MotionGlobalConfig.skipAnimations = true;
            fmVite.MotionGlobalConfig.skipAnimations = true;
            const origPut = router.put;
            let galleryRoot = null;
            try {
                router.put = (_url, _data, opts) => {
                    opts?.onError?.({ caption: 'Takarir foto maksimal 255 karakter.' });
                };

                const { default: ProjectGalleryManager } = await viteDom.ssrLoadModule('/resources/js/Components/Admin/ProjectGalleryManager.jsx');
                const galleryEl = dom.doc.createElement('div');
                galleryEl.id = 'app-gallery-mgr';
                dom.doc.body.appendChild(galleryEl);

                await act(async () => {
                    galleryRoot = createRoot(galleryEl);
                    galleryRoot.render(
                        React.createElement(ProjectGalleryManager, {
                            project: { id: 1, title: 'Test Gallery' },
                            images: [{ id: 10, image_path: 'https://example.com/g1.jpg', caption: 'Initial' }],
                        })
                    );
                });

                const editBtn = galleryEl.querySelector('button[aria-label="Ubah"]');
                assert(Boolean(editBtn), 'ProjectGalleryManager renders caption edit trigger');
                await act(async () => {
                    editBtn.click();
                });

                const saveBtn = galleryEl.querySelector('button[aria-label="Simpan"]');
                assert(Boolean(saveBtn), 'ProjectGalleryManager renders caption save button');
                await act(async () => {
                    saveBtn.click();
                });

                const captionAlert = galleryEl.querySelector('[role="alert"]');
                assert(
                    Boolean(captionAlert && captionAlert.textContent.includes('Takarir foto maksimal 255 karakter.') && captionAlert.className.includes('bg-[#0D0D0D]')),
                    'ProjectGalleryManager renders caption validation error in 4-color [role="alert"] banner'
                );

                const cancelBtn = galleryEl.querySelector('button[aria-label="Batal"]');
                await act(async () => {
                    cancelBtn.click();
                });
                assert(!galleryEl.querySelector('[role="alert"]'), 'ProjectGalleryManager clears captionError when editing is canceled');
            } finally {
                router.put = origPut;
                fmHost.MotionGlobalConfig.skipAnimations = prevSkipHost;
                fmVite.MotionGlobalConfig.skipAnimations = prevSkipVite;
                if (galleryRoot) {
                    await act(async () => galleryRoot.unmount());
                }
            }
        }

        // G17: Non-UTC (WIB UTC+7) published_at round-trip & invalid calendar rollover guard
        {
            const origGetTimezoneOffset = Date.prototype.getTimezoneOffset;
            const origPost = router.post;
            let createTzRoot = null;
            let editTzRoot = null;
            try {
                Date.prototype.getTimezoneOffset = () => -420;
                let capturedPayload = null;
                router.post = (_url, data) => {
                    capturedPayload = data;
                };

                const { default: ProjectsCreate } = await viteDom.ssrLoadModule('/resources/js/Pages/Admin/Projects/Create.jsx');
                const createTzEl = dom.doc.createElement('div');
                createTzEl.id = 'app-create-tz';
                dom.doc.body.appendChild(createTzEl);

                await act(async () => {
                    await createInertiaApp({
                        id: 'app-create-tz',
                        page: {
                            component: 'Admin/Projects/Create',
                            url: '/admin/projects/create',
                            version: '1',
                            props: {
                                auth: { user: { name: 'Admin', email: 'admin@studiokode.com' } },
                                flash: {},
                                errors: {},
                            },
                        },
                        resolve: () => ProjectsCreate,
                        setup({ el, App, props }) {
                            createTzRoot = createRoot(el);
                            createTzRoot.render(React.createElement(App, props));
                        },
                    });
                });

                const publishNowBtn = createTzEl
                    .querySelectorAll('button')
                    .find((b) => b.textContent.includes('Terbitkan Sekarang'));
                assert(Boolean(publishNowBtn), 'Create.jsx renders Terbitkan Sekarang button (G17)');

                const clickTimeMs = Date.now();
                await act(async () => {
                    publishNowBtn.click();
                });

                const createPubInput = createTzEl.querySelector('#project-published-at');
                const expectedWibWallClock = new Date(clickTimeMs + 420 * 60000).toISOString().slice(0, 16);
                assert(
                    createPubInput?.value === expectedWibWallClock ||
                        Math.abs(new Date(`${createPubInput?.value}:00Z`).getTime() - (clickTimeMs + 420 * 60000)) <= 60000,
                    'Create.jsx Terbitkan Sekarang sets WIB local datetime-local input (G17)'
                );

                await act(async () => {
                    createTzEl.querySelector('form').dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                });

                const submittedCreateMs = Date.parse(capturedPayload?.published_at || '');
                assert(
                    typeof capturedPayload?.published_at === 'string' &&
                        capturedPayload.published_at.endsWith('Z') &&
                        !Number.isNaN(submittedCreateMs) &&
                        submittedCreateMs <= Date.now() &&
                        Math.abs(submittedCreateMs - clickTimeMs) <= 65000,
                    'Create.jsx Terbitkan Sekarang transmits UTC ISO matching real now under WIB UTC+7 (G17)'
                );

                // Invalid calendar rollover date must NOT be converted to March 2
                await act(async () => {
                    setControlValue(dom, createPubInput, '2026-02-30T10:00');
                });
                await act(async () => {
                    createTzEl.querySelector('form').dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                });
                assert(
                    capturedPayload?.published_at === '2026-02-30T10:00',
                    'Create.jsx leaves invalid rollover date 2026-02-30T10:00 untouched for backend validation (G17)'
                );

                // Edit.jsx re-submit without modifying published_at must preserve exact UTC timestamp
                const originalPublishedIso = '2026-11-28T10:03:00.000000Z';
                const { default: ProjectsEdit } = await viteDom.ssrLoadModule('/resources/js/Pages/Admin/Projects/Edit.jsx');
                const editTzEl = dom.doc.createElement('div');
                editTzEl.id = 'app-edit-tz';
                dom.doc.body.appendChild(editTzEl);

                await act(async () => {
                    await createInertiaApp({
                        id: 'app-edit-tz',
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
                                    title: 'Published Sanctuary',
                                    slug: 'published-sanctuary',
                                    description: 'Desc',
                                    location: 'Ubud',
                                    year: 2026,
                                    area_size: '300 m²',
                                    category: 'Project Design',
                                    is_featured: false,
                                    published_at: originalPublishedIso,
                                    images: [],
                                },
                            },
                        },
                        resolve: () => ProjectsEdit,
                        setup({ el, App, props }) {
                            editTzRoot = createRoot(el);
                            editTzRoot.render(React.createElement(App, props));
                        },
                    });
                });

                const editPubInput = editTzEl.querySelector('#project-published-at');
                assert(editPubInput?.value === '2026-11-28T17:03', 'Edit.jsx formats UTC published_at as WIB 17:03 input (G17)');

                capturedPayload = null;
                await act(async () => {
                    editTzEl.querySelector('form').dispatchEvent(new dom.Event('submit', { bubbles: true, cancelable: true }));
                });
                assert(
                    capturedPayload?.published_at === '2026-11-28T10:03:00.000Z',
                    'Edit.jsx re-submit transmits UTC ISO matching original project.published_at under WIB UTC+7 (G17)'
                );
            } finally {
                Date.prototype.getTimezoneOffset = origGetTimezoneOffset;
                router.post = origPost;
                if (createTzRoot) {
                    await act(async () => createTzRoot.unmount());
                }
                if (editTzRoot) {
                    await act(async () => editTzRoot.unmount());
                }
            }
        }

        // G19: Admin/Projects/Index.jsx synchronizes search, category, and featured controls on preserveState prop updates
        {
            let indexRoot = null;
            try {
                const { default: AdminProjectsIndex } = await viteDom.ssrLoadModule('/resources/js/Pages/Admin/Projects/Index.jsx');
                const indexEl = dom.doc.createElement('div');
                indexEl.id = 'app-admin-projects-index';
                dom.doc.body.appendChild(indexEl);

                const initialPage = {
                    component: 'Admin/Projects/Index',
                    url: '/admin/projects?search=moss&category=design&featured=1',
                    version: '1',
                    props: {
                        auth: { user: { name: 'Admin', email: 'admin@studiokode.com' } },
                        flash: {},
                        errors: {},
                        filters: { search: 'moss', category: 'design', featured: '1' },
                        projects: { data: [], links: [] },
                    },
                };

                await act(async () => {
                    await createInertiaApp({
                        id: 'app-admin-projects-index',
                        page: initialPage,
                        resolve: () => AdminProjectsIndex,
                        setup({ el, App, props }) {
                            indexRoot = createRoot(el);
                            indexRoot.render(React.createElement(App, props));
                        },
                    });
                });

                const searchInput = indexEl.querySelector('input[type="text"]');
                const selects = indexEl.querySelectorAll('select');
                const categorySelect = selects[0];
                const featuredSelect = selects[1];

                assert(
                    searchInput?.value === 'moss' &&
                        categorySelect?.value === 'Project Design' &&
                        featuredSelect?.value === '1',
                    'Admin/Projects/Index.jsx initializes filter controls from initial filters props (G19)'
                );

                await act(async () => {
                    await router.setPage(
                        {
                            ...initialPage,
                            url: '/admin/projects',
                            props: {
                                ...initialPage.props,
                                filters: { search: '', featured: '' },
                            },
                        },
                        { preserveState: true }
                    );
                });

                assert(
                    searchInput?.value === '' &&
                        categorySelect?.value === '' &&
                        featuredSelect?.value === '',
                    'Admin/Projects/Index.jsx clears search, category, and featured controls when preserveState delivers reset filters (G19)'
                );
            } finally {
                if (indexRoot) {
                    await act(async () => indexRoot.unmount());
                }
            }
        }
        } finally {
            await new Promise((r) => setTimeout(r, 15));
            await viteDom.close();
            dom.restore();
        }

        // G12 SSR check: AdminLayout highlights active nav link during SSR (typeof window === 'undefined')
        {
            const { default: AdminLayoutSsr } = await vite.ssrLoadModule('/resources/js/Layouts/AdminLayout.jsx');
            const ssrResult = await createInertiaApp({
                page: {
                    component: 'Admin/Profile/Edit',
                    url: '/admin/profile',
                    version: '1',
                    props: {
                        auth: { user: { name: 'Admin', email: 'admin@studiokode.com' } },
                        flash: {},
                        errors: {},
                    },
                },
                resolve: () => () => React.createElement(AdminLayoutSsr, { title: 'Profil' }, React.createElement('div', null, 'SSR Body')),
                setup: ({ App, props }) => React.createElement(App, props),
                render: renderToStaticMarkup,
            });
            const ssrAnchorMatches = [...ssrResult.body.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)];
            const hasExactSsrActiveClass = (tag) => /(?:class="| )bg-\[#224F10\](?=\s|")/.test(tag);
            const ssrProfileActives = ssrAnchorMatches.filter((m) => m[1] === '/admin/profile' && hasExactSsrActiveClass(m[0]));
            const ssrProjectsActives = ssrAnchorMatches.filter((m) => m[1] === '/admin/projects' && hasExactSsrActiveClass(m[0]));
            assert(
                ssrProfileActives.length >= 1 && ssrProjectsActives.length === 0,
                'AdminLayout SSR highlights active /admin/profile nav link when window is undefined'
            );
        }

        const { resolveImageUrl } = await import(pathToFileURL(path.resolve('resources/js/lib/media.js')).href);
        const {
            getProjectPublishStatus,
            formatLocalDatetimeInput,
            localDatetimeInputToUtcIso,
        } = await import(pathToFileURL(path.resolve('resources/js/lib/projects.js')).href);

        assert(resolveImageUrl('projects/default-cover.jpg') === '/assets/backgrounds/hero-landscape.webp', 'resolveImageUrl maps default-cover.jpg to bundled fallback');
        assert(resolveImageUrl('HTTP://example.com/a.jpg') === 'HTTP://example.com/a.jpg', 'resolveImageUrl preserves uppercase HTTP:// URLs');
        assert(resolveImageUrl('DATA:image/png;base64,abc') === 'DATA:image/png;base64,abc', 'resolveImageUrl preserves uppercase DATA: URLs');
        assert(resolveImageUrl('BLOB:http://localhost/1') === 'BLOB:http://localhost/1', 'resolveImageUrl preserves uppercase BLOB: URLs');
        assert(resolveImageUrl('///storage///projects//a.jpg') === '/storage/projects/a.jpg', 'resolveImageUrl collapses duplicate slashes');
        assert(resolveImageUrl(42) === '' && resolveImageUrl(null) === '', 'resolveImageUrl returns empty string for non-strings');

        const exactNow = new Date('2026-06-01T12:00:00.000Z');
        const plusOneMs = new Date(exactNow.getTime() + 1);
        assert(getProjectPublishStatus(exactNow.toISOString(), exactNow) === 'published', 'getProjectPublishStatus classifies exact now as published');
        assert(getProjectPublishStatus(plusOneMs.toISOString(), exactNow) === 'scheduled', 'getProjectPublishStatus classifies now + 1ms as scheduled');
        assert(getProjectPublishStatus('Invalid Date', exactNow) === 'draft', 'getProjectPublishStatus classifies Invalid Date as draft');
        assert(getProjectPublishStatus('   \t\n ', exactNow) === 'draft', 'getProjectPublishStatus classifies whitespace as draft');
        assert(localDatetimeInputToUtcIso('') === '', 'localDatetimeInputToUtcIso preserves empty string for drafts');
        assert(localDatetimeInputToUtcIso('2026-02-30T10:00') === '2026-02-30T10:00', 'localDatetimeInputToUtcIso rejects calendar rollover');
        assert(localDatetimeInputToUtcIso('not-a-date') === 'not-a-date', 'localDatetimeInputToUtcIso preserves invalid strings for backend validation');
        assert(formatLocalDatetimeInput('') === '', 'formatLocalDatetimeInput returns empty string for empty input');

        // =====================================================================
        // Suite 7: Whole-Frontend 4-Color & /antislop Gate
        // =====================================================================
        console.log('\n[Suite 7: Whole-Frontend 4-Color & /antislop Gate]');
        const jsxFiles = collectJsxFiles(path.resolve('resources/js'));
        assert(jsxFiles.length >= 20, `Discovered ${jsxFiles.length} JSX files under resources/js`);

        const blurFiles = [];
        for (const file of jsxFiles) {
            const rel = path.relative(process.cwd(), file);
            const content = fs.readFileSync(file, 'utf8');

            const utilMatches = content.match(DISALLOWED_COLOR_UTILITY_REGEX) || [];
            assert(utilMatches.length === 0, `${rel}: zero disallowed Tailwind color utilities (${utilMatches.join(', ') || 'none'})`);

            const offBrandHexes = [];
            const hexRe = /(?<!href=["'])(?:\[|:\s*|['"])(#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?|#[0-9a-fA-F]{3})\b/g;
            let hm;
            while ((hm = hexRe.exec(content)) !== null) {
                if (!ALLOWED_BRAND_HEXES.has(hm[1].toUpperCase())) offBrandHexes.push(hm[1]);
            }
            assert(offBrandHexes.length === 0, `${rel}: zero off-brand hex literals (${offBrandHexes.join(', ') || 'none'})`);

            const offBrandFns = [];
            const fnRe = /\b(rgba?|hsla?)\(\s*([^)]+)\)/gi;
            let fm;
            while ((fm = fnRe.exec(content)) !== null) {
                if (fm[1].toLowerCase().startsWith('hsl')) {
                    offBrandFns.push(fm[0]);
                    continue;
                }
                const nums = fm[2].split(/[\s,/]+/).filter(Boolean).slice(0, 3).map(Number);
                if (nums.length < 3 || nums.some(Number.isNaN) || !ALLOWED_BRAND_RGB_TUPLES.has(nums.join(','))) {
                    offBrandFns.push(fm[0]);
                }
            }
            assert(offBrandFns.length === 0, `${rel}: zero off-brand rgb/rgba/hsl color functions (${offBrandFns.join(', ') || 'none'})`);

            if (/backdrop-blur/.test(content)) blurFiles.push(rel);
            assert(!/font-mono/.test(content), `${rel}: zero font-mono classes`);
            assert(!/\bw-screen\b/.test(content), `${rel}: zero w-screen horizontal-overflow hazards`);
            assert(!content.includes('—'), `${rel}: zero em-dash (—) characters`);
            assert(!/>\s*Explore\b/i.test(content), `${rel}: zero generic "Explore" CTAs`);
        }

        assert(blurFiles.length <= 2, `Whole-frontend backdrop-blur dose cap <= 2 files (found ${blurFiles.length}: ${blurFiles.join(', ')})`);

    } catch (err) {
        assert(false, `Tier 5 empirical probe execution error: ${err.message}`);
    } finally {
        await vite.close();
    }

    console.log('\n=====================================================================');
    console.log(`  Tier 5 Empirical Checks: ${passed + failed} | Passed: ${passed} | Failed: ${failed}  `);
    console.log('=====================================================================\n');

    if (failed > 0) {
        process.exit(1);
    }
}

runTier5AdversarialProbe();
