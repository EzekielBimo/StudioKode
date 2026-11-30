import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, afterEach, before, describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import * as babelParser from '@babel/parser';
import traverseImport from '@babel/traverse';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createInertiaApp } from '@inertiajs/react';
import { createServer } from 'vite';

const traverse = traverseImport.default ?? traverseImport;

const EXPECTED_ENDPOINT = 'https://formsubmit.co/ajax/kodelandscapestudio@gmail.com';
const ALLOWED_HEXES = new Set(['#0d0d0d', '#224f10', '#eaffd0', '#b0e454']);
const DISALLOWED_COLOR_UTILITY_RE =
    /(?:^|[\s"'`{])(?:[a-z0-9_/[\]=-]+:)*(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|divide|fill|stroke|from|via|to|placeholder|caret|accent|outline|shadow|decoration)-(?:(?:white|black|emerald|rose|stone|amber|teal|slate|zinc|gray|neutral|red|green|blue|indigo|purple|pink|yellow|orange|cyan|sky|violet|fuchsia)(?:-\d{2,3})?|lime-\d{2,3})(?:\/\d{1,3}|\/\[[^\]]+\])?(?=[\s"'`}]|$)/i;

const failClosedFetch = async (url) => {
    throw new Error(`NETWORK_ISOLATION_VIOLATION: Unexpected unmocked fetch(${url})`);
};

globalThis.fetch = failClosedFetch;

afterEach(() => {
    globalThis.fetch = failClosedFetch;
});

const formsubmitUrl = pathToFileURL(path.resolve('resources/js/lib/formsubmit.js')).href;
const formsubmitMod = await import(formsubmitUrl);
const { FORMSUBMIT_ENDPOINT, validateComposeMessage, sendComposeMessage } = formsubmitMod;

describe('formsubmit.js module contract', () => {
    it('exports the exact FormSubmit endpoint and helper functions', () => {
        assert.equal(FORMSUBMIT_ENDPOINT, EXPECTED_ENDPOINT);
        assert.equal(typeof validateComposeMessage, 'function');
        assert.equal(typeof sendComposeMessage, 'function');
    });
});

describe('validateComposeMessage', () => {
    it('accepts valid compose inputs and makes zero fetch calls', () => {
        let fetchCount = 0;
        globalThis.fetch = async () => {
            fetchCount++;
            throw new Error('Should not fetch during validation');
        };

        const res = validateComposeMessage({
            from: 'client@atelier.com',
            subject: 'Masterplan Consultation',
            message: 'Interested in a moss courtyard.',
        });

        assert.equal(res.valid, true);
        assert.deepEqual(res.errors, {});
        assert.equal(fetchCount, 0);
    });

    it('rejects empty, whitespace-only, missing, null, and undefined fields', () => {
        for (const badPayload of [
            { from: '', subject: '', message: '' },
            { from: '   ', subject: '\t\n', message: '   ' },
            {},
            null,
            { from: null, subject: undefined, message: '' },
        ]) {
            const res = validateComposeMessage(badPayload);
            assert.equal(res.valid, false);
            assert.equal(typeof res.errors.from, 'string');
            assert.ok(res.errors.from.length > 0);
            assert.equal(typeof res.errors.subject, 'string');
            assert.ok(res.errors.subject.length > 0);
            assert.equal(typeof res.errors.message, 'string');
            assert.ok(res.errors.message.length > 0);
        }
    });

    it('rejects malformed email addresses while accepting valid edge-case emails', () => {
        for (const badEmail of ['plainaddress', '@example.com', 'user@', 'a b@c.com', 'no-tld@domain']) {
            const res = validateComposeMessage({
                from: badEmail,
                subject: 'Valid Subject',
                message: 'Valid message body.',
            });
            assert.equal(res.valid, false, `Expected "${badEmail}" to be rejected`);
            assert.ok(res.errors.from, `Expected errors.from for "${badEmail}"`);
            assert.equal(res.errors.subject, undefined);
            assert.equal(res.errors.message, undefined);
        }

        for (const goodEmail of ['eleanor+studio@estate.co.uk', 'a@b.io']) {
            const res = validateComposeMessage({
                from: goodEmail,
                subject: 'Valid Subject',
                message: 'Valid message body.',
            });
            assert.equal(res.valid, true, `Expected "${goodEmail}" to be accepted`);
            assert.deepEqual(res.errors, {});
        }
    });
});

describe('sendComposeMessage (mocked fetch)', () => {
    it('sends exact POST JSON request with trimmed fields via fetchImpl and globalThis.fetch fallback', async () => {
        const calls = [];
        const mockOkFetch = async (url, options) => {
            calls.push({ url, options });
            return {
                ok: true,
                status: 200,
                json: async () => ({ success: 'true', message: 'The form was submitted successfully.' }),
            };
        };

        globalThis.fetch = mockOkFetch;

        const res1 = await sendComposeMessage(
            {
                from: ' eleanor@estate.ch ',
                subject: ' Sanctuary Brief ',
                message: ' Garden consultation. ',
            },
            mockOkFetch
        );

        assert.equal(calls.length, 1);
        assert.equal(calls[0].url, EXPECTED_ENDPOINT);
        assert.equal(calls[0].options.method, 'POST');
        assert.equal(calls[0].options.headers['Content-Type'], 'application/json');
        assert.equal(calls[0].options.headers.Accept, 'application/json');
        assert.deepEqual(JSON.parse(calls[0].options.body), {
            email: 'eleanor@estate.ch',
            _replyto: 'eleanor@estate.ch',
            _subject: 'Sanctuary Brief',
            message: 'Garden consultation.',
            _template: 'basic',
            _captcha: 'false',
        });
        assert.equal(res1.success, 'true');

        const res2 = await sendComposeMessage({
            from: 'eleanor@estate.ch',
            subject: 'Fallback Check',
            message: 'Testing globalThis.fetch fallback.',
        });
        assert.equal(calls.length, 2);
        assert.equal(res2.success, 'true');
    });

    it('preserves multibyte UTF-8, <script> literals, and 5000-char messages verbatim', async () => {
        const calls = [];
        const mockOkFetch = async (url, options) => {
            calls.push({ url, options });
            return { ok: true, status: 200, json: async () => ({ success: 'true' }) };
        };
        const unicodeMessage = '京都の庭園相談 🌿 <script>alert(1)</script> ' + 'M'.repeat(4950);

        await sendComposeMessage(
            {
                from: 'kenji@kyoto-gardens.jp',
                subject: '石庭デザイン Phase 1',
                message: unicodeMessage,
            },
            mockOkFetch
        );

        assert.equal(calls.length, 1);
        const body = JSON.parse(calls[0].options.body);
        assert.equal(body.message, unicodeMessage);
        assert.equal(body._subject, '石庭デザイン Phase 1');
    });

    it('rejects validation failures without calling fetch and rejects missing fetchImpl', async () => {
        let fetchCount = 0;
        const spyFetch = async () => {
            fetchCount++;
            return { ok: true, status: 200, json: async () => ({ success: 'true' }) };
        };

        await assert.rejects(
            () => sendComposeMessage({ from: 'bad-email', subject: '', message: '' }, spyFetch),
            (err) => {
                assert.ok(err instanceof Error);
                assert.ok(err.errors?.from);
                assert.ok(err.errors?.subject);
                assert.ok(err.errors?.message);
                return true;
            }
        );
        assert.equal(fetchCount, 0);

        await assert.rejects(
            () => sendComposeMessage({ from: 'a@b.io', subject: 'Hi', message: 'Hello' }, null),
            /Fetch API/
        );
    });

    it('handles HTTP 500/422/503, success:false/"false", invalid JSON, and network rejections without mutating payload', async () => {
        const callerPayload = {
            from: 'client@estate.com',
            subject: 'Terrace Design',
            message: 'Please review site notes.',
        };

        for (const status of [500, 422, 503]) {
            await assert.rejects(
                () =>
                    sendComposeMessage(callerPayload, async () => ({
                        ok: false,
                        status,
                        json: async () => ({ message: `HTTP ${status} failure` }),
                    })),
                (err) => {
                    assert.equal(err.status, status);
                    assert.match(err.message, new RegExp(String(status)));
                    return true;
                }
            );
        }

        assert.deepEqual(callerPayload, {
            from: 'client@estate.com',
            subject: 'Terrace Design',
            message: 'Please review site notes.',
        });

        await assert.rejects(
            () =>
                sendComposeMessage(callerPayload, async () => ({
                    ok: true,
                    status: 200,
                    json: async () => ({ success: false, message: 'Form disabled' }),
                })),
            /Form disabled/
        );

        await assert.rejects(
            () =>
                sendComposeMessage(callerPayload, async () => ({
                    ok: true,
                    status: 200,
                    json: async () => ({ success: 'false', message: 'Activation required' }),
                })),
            /Activation required/
        );

        await assert.rejects(
            () =>
                sendComposeMessage(callerPayload, async () => ({
                    ok: true,
                    status: 200,
                    json: async () => {
                        throw new SyntaxError('Unexpected token <');
                    },
                })),
            /Unexpected response format/
        );

        for (const arrayPayload of [[], [{ success: 'true' }]]) {
            await assert.rejects(
                () =>
                    sendComposeMessage(callerPayload, async () => ({
                        ok: true,
                        status: 200,
                        json: async () => arrayPayload,
                    })),
                /Unexpected response format/
            );
        }

        await assert.rejects(
            () =>
                sendComposeMessage(callerPayload, async () => ({
                    ok: false,
                    status: 502,
                    json: async () => {
                        throw new SyntaxError('Unexpected token <');
                    },
                })),
            /502/
        );

        await assert.rejects(
            () =>
                sendComposeMessage(callerPayload, async () => {
                    throw new TypeError('Failed to fetch');
                }),
            /Failed to fetch/
        );
    });
});

describe('Contact/Index.jsx SSR render & Babel AST verification', () => {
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

    it('renders the New Message compose UI and strict 4-color palette via Vite SSR', async () => {
        const ContactModule = await vite.ssrLoadModule('/resources/js/Pages/Contact/Index.jsx');
        const ContactIndex = ContactModule.default;

        const mockPage = {
            component: 'Contact/Index',
            url: '/contact',
            version: '1',
            props: {
                studios: [
                    {
                        city: 'Kyoto Atelier',
                        address: 'Nakagyo Ward',
                        email: 'kyoto@studiokode.design',
                        phone: '+81 75 000 0001',
                        hours: 'Tue - Sat',
                    },
                    {
                        city: 'Zurich Studio',
                        address: 'Kreis 1',
                        email: 'zurich@studiokode.design',
                        phone: '+41 44 000 0002',
                        hours: 'Mon - Fri',
                    },
                    {
                        city: 'Melbourne Office',
                        address: 'Fitzroy',
                        email: 'melbourne@studiokode.design',
                        phone: '+61 3 0000 0003',
                        hours: 'Mon - Fri',
                    },
                ],
                consultationDetails: {
                    leadTime: '6 to 10 weeks post-commission.',
                    minimumScale: 'Private residences from 150 m2.',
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
        assert.ok(html.includes('New Message'));

        const toInputMatch = html.match(/<input[^>]*kodelandscapestudio@gmail\.com[^>]*>/i);
        assert.ok(toInputMatch && /\b(readonly|disabled)\b/i.test(toInputMatch[0]));

        const fromInputMatch = html.match(/<input[^>]*placeholder="Your email address"[^>]*>/i);
        assert.ok(fromInputMatch && /\brequired\b/i.test(fromInputMatch[0]));

        const subjectInputMatch = html.match(/<input[^>]*placeholder="Subject"[^>]*>/i);
        assert.ok(subjectInputMatch && /\brequired\b/i.test(subjectInputMatch[0]));

        const messageTextareaMatch = html.match(/<textarea[^>]*placeholder="Write your message\.\.\."[^>]*>/i);
        assert.ok(messageTextareaMatch && /\brequired\b/i.test(messageTextareaMatch[0]));

        assert.ok(html.includes('border-b'));

        const pillButtons = [...html.matchAll(/<button[^>]*rounded-full[^>]*>([\s\S]*?)<\/button>/gi)];
        assert.ok(
            pillButtons.some((m) => /^Send$/i.test(m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())),
            'Expected pill-shaped Send button'
        );

        assert.equal(/name="(?:site_location|estimated_area|budget_range|phone)"/i.test(html), false);
        assert.equal(DISALLOWED_COLOR_UTILITY_RE.test(html), false);

        for (const match of html.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) {
            assert.ok(ALLOWED_HEXES.has(match[0].toLowerCase()), `Disallowed hex ${match[0]} in SSR HTML`);
        }
    });

    it('verifies Contact/Index.jsx AST submit/reset/error flow without useForm or /inquiries', () => {
        const source = fs.readFileSync(path.resolve('resources/js/Pages/Contact/Index.jsx'), 'utf8');
        const ast = babelParser.parse(source, { sourceType: 'module', plugins: ['jsx'] });

        let importsFormsubmit = false;
        let importsUseForm = false;
        let hasInquiriesLiteral = false;
        let callsValidateInSubmit = false;
        let callsSendInTry = false;
        let resetsFormInTry = false;
        let resetsFormInCatch = false;
        let setsErrorStatusInCatch = false;
        let clearsSendingInFinally = false;

        traverse(ast, {
            ImportDeclaration(p) {
                const src = p.node.source.value;
                if (src.includes('lib/formsubmit')) {
                    const names = p.node.specifiers.map((s) => s.imported?.name);
                    if (names.includes('validateComposeMessage') && names.includes('sendComposeMessage')) {
                        importsFormsubmit = true;
                    }
                }
                if (src === '@inertiajs/react') {
                    const names = p.node.specifiers.map((s) => s.imported?.name);
                    if (names.includes('useForm')) {
                        importsUseForm = true;
                    }
                }
            },
            StringLiteral(p) {
                if (p.node.value.includes('/inquiries')) {
                    hasInquiriesLiteral = true;
                }
            },
            VariableDeclarator(p) {
                if (p.node.id.type === 'Identifier' && p.node.id.name === 'handleSubmit') {
                    p.traverse({
                        CallExpression(cp) {
                            if (cp.node.callee.type === 'Identifier' && cp.node.callee.name === 'validateComposeMessage') {
                                callsValidateInSubmit = true;
                            }
                        },
                        TryStatement(tp) {
                            tp.get('block').traverse({
                                CallExpression(cp) {
                                    if (cp.node.callee.type === 'Identifier' && cp.node.callee.name === 'sendComposeMessage') {
                                        callsSendInTry = true;
                                    }
                                    if (cp.node.callee.type === 'Identifier' && cp.node.callee.name === 'setForm') {
                                        resetsFormInTry = true;
                                    }
                                },
                            });
                            if (tp.node.handler) {
                                tp.get('handler').traverse({
                                    CallExpression(cp) {
                                        if (cp.node.callee.type === 'Identifier' && cp.node.callee.name === 'setForm') {
                                            resetsFormInCatch = true;
                                        }
                                        if (cp.node.callee.type === 'Identifier' && cp.node.callee.name === 'setStatus') {
                                            setsErrorStatusInCatch = true;
                                        }
                                    },
                                });
                            }
                            if (tp.node.finalizer) {
                                tp.get('finalizer').traverse({
                                    CallExpression(cp) {
                                        if (
                                            cp.node.callee.type === 'Identifier' &&
                                            cp.node.callee.name === 'setIsSending' &&
                                            cp.node.arguments[0]?.type === 'BooleanLiteral' &&
                                            cp.node.arguments[0].value === false
                                        ) {
                                            clearsSendingInFinally = true;
                                        }
                                    },
                                });
                            }
                        },
                    });
                }
            },
        });

        assert.equal(importsFormsubmit, true);
        assert.equal(importsUseForm, false);
        assert.equal(hasInquiriesLiteral, false);
        assert.equal(callsValidateInSubmit, true);
        assert.equal(callsSendInTry, true);
        assert.equal(resetsFormInTry, true);
        assert.equal(resetsFormInCatch, false);
        assert.equal(setsErrorStatusInCatch, true);
        assert.equal(clearsSendingInFinally, true);
    });

    it('enforces synchronous useRef guard (isSubmittingRef.current) in handleSubmit against same-tick double-submit', () => {
        const source = fs.readFileSync(path.resolve('resources/js/Pages/Contact/Index.jsx'), 'utf8');
        const ast = babelParser.parse(source, { sourceType: 'module', plugins: ['jsx'] });

        let importsUseRef = false;
        let initializesSubmittingRef = false;
        let hasSyncRefGuardBeforeSend = false;
        let setsRefTrueBeforeTry = false;
        let resetsRefFalseInFinally = false;
        let invalidReturnBeforeRefLock = false;

        const isSubmittingRefCurrent = (node) =>
            node?.type === 'MemberExpression' &&
            !node.computed &&
            node.object?.type === 'Identifier' &&
            node.object.name === 'isSubmittingRef' &&
            node.property?.type === 'Identifier' &&
            node.property.name === 'current';

        const containsRefCheck = (node) => {
            if (!node) return false;
            if (isSubmittingRefCurrent(node)) return true;
            if (node.type === 'LogicalExpression') {
                return containsRefCheck(node.left) || containsRefCheck(node.right);
            }
            return false;
        };

        const containsReturnStatement = (stmt) => {
            if (!stmt) return false;
            if (stmt.type === 'ReturnStatement') return true;
            if (stmt.type === 'BlockStatement') {
                return stmt.body.some((s) => s.type === 'ReturnStatement');
            }
            return false;
        };

        traverse(ast, {
            ImportDeclaration(p) {
                if (p.node.source.value === 'react') {
                    const names = p.node.specifiers.map((s) => s.imported?.name);
                    if (names.includes('useRef')) {
                        importsUseRef = true;
                    }
                }
            },
            VariableDeclarator(p) {
                if (
                    p.node.id.type === 'Identifier' &&
                    p.node.id.name === 'isSubmittingRef' &&
                    p.node.init?.type === 'CallExpression' &&
                    p.node.init.callee?.name === 'useRef' &&
                    p.node.init.arguments[0]?.type === 'BooleanLiteral' &&
                    p.node.init.arguments[0].value === false
                ) {
                    initializesSubmittingRef = true;
                }

                if (p.node.id.type === 'Identifier' && p.node.id.name === 'handleSubmit') {
                    const bodyStmts = p.node.init?.body?.body || [];
                    let guardIdx = -1;
                    let invalidReturnIdx = -1;
                    let lockIdx = -1;
                    let tryIdx = -1;

                    bodyStmts.forEach((stmt, idx) => {
                        if (
                            stmt.type === 'IfStatement' &&
                            containsRefCheck(stmt.test) &&
                            containsReturnStatement(stmt.consequent)
                        ) {
                            if (guardIdx === -1) guardIdx = idx;
                        }
                        if (
                            stmt.type === 'IfStatement' &&
                            stmt.test?.type === 'UnaryExpression' &&
                            stmt.test.operator === '!' &&
                            stmt.test.argument?.type === 'MemberExpression' &&
                            stmt.test.argument.object?.name === 'validation' &&
                            stmt.test.argument.property?.name === 'valid' &&
                            containsReturnStatement(stmt.consequent)
                        ) {
                            if (invalidReturnIdx === -1) invalidReturnIdx = idx;
                        }
                        if (
                            stmt.type === 'ExpressionStatement' &&
                            stmt.expression?.type === 'AssignmentExpression' &&
                            stmt.expression.operator === '=' &&
                            isSubmittingRefCurrent(stmt.expression.left) &&
                            stmt.expression.right?.type === 'BooleanLiteral' &&
                            stmt.expression.right.value === true
                        ) {
                            if (lockIdx === -1) lockIdx = idx;
                        }
                        if (stmt.type === 'TryStatement') {
                            if (tryIdx === -1) tryIdx = idx;
                            if (stmt.finalizer) {
                                for (const fStmt of stmt.finalizer.body) {
                                    if (
                                        fStmt.type === 'ExpressionStatement' &&
                                        fStmt.expression?.type === 'AssignmentExpression' &&
                                        fStmt.expression.operator === '=' &&
                                        isSubmittingRefCurrent(fStmt.expression.left) &&
                                        fStmt.expression.right?.type === 'BooleanLiteral' &&
                                        fStmt.expression.right.value === false
                                    ) {
                                        resetsRefFalseInFinally = true;
                                    }
                                }
                            }
                        }
                    });

                    hasSyncRefGuardBeforeSend = guardIdx !== -1 && tryIdx !== -1 && guardIdx < tryIdx;
                    invalidReturnBeforeRefLock =
                        invalidReturnIdx !== -1 && lockIdx !== -1 && invalidReturnIdx < lockIdx;
                    setsRefTrueBeforeTry = lockIdx !== -1 && tryIdx !== -1 && lockIdx < tryIdx;
                }
            },
        });

        assert.equal(importsUseRef, true, 'Contact/Index.jsx must import useRef from react');
        assert.equal(initializesSubmittingRef, true, 'Contact/Index.jsx must initialize isSubmittingRef = useRef(false)');
        assert.equal(hasSyncRefGuardBeforeSend, true, 'handleSubmit must guard on isSubmittingRef.current before sending');
        assert.equal(invalidReturnBeforeRefLock, true, 'handleSubmit must return on invalid input before locking isSubmittingRef');
        assert.equal(setsRefTrueBeforeTry, true, 'handleSubmit must set isSubmittingRef.current = true synchronously before try/await');
        assert.equal(resetsRefFalseInFinally, true, 'handleSubmit must reset isSubmittingRef.current = false in finally');
    });
});
