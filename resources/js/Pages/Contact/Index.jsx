import React, { useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import InView from '../../Components/UI/InView';
import Button from '../../Components/UI/Button';
import { validateComposeMessage, sendComposeMessage } from '../../lib/formsubmit';
import { MapPin, Mail, Phone, Clock, Send } from 'lucide-react';

export default function ContactIndex({ studios = [], consultationDetails = {} }) {
    const [form, setForm] = useState({
        from: '',
        subject: '',
        message: '',
    });
    const [fieldErrors, setFieldErrors] = useState({});
    const [isSending, setIsSending] = useState(false);
    const [status, setStatus] = useState(null);
    const isSubmittingRef = useRef(false);

    const handleFieldChange = (field) => (e) => {
        const value = e.target.value;
        setForm((prev) => ({ ...prev, [field]: value }));
        if (fieldErrors[field]) {
            setFieldErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmittingRef.current || isSending) {
            return;
        }

        const validation = validateComposeMessage(form);
        if (!validation.valid) {
            setFieldErrors(validation.errors);
            setStatus({
                type: 'error',
                message: 'Please complete all required fields with a valid email address.',
            });
            return;
        }

        isSubmittingRef.current = true;
        setFieldErrors({});
        setStatus(null);
        setIsSending(true);

        try {
            await sendComposeMessage(form);
            setForm({ from: '', subject: '', message: '' });
            setStatus({
                type: 'success',
                message: 'Your message has been sent to StudioKode. Our team will respond shortly.',
            });
        } catch (err) {
            setStatus({
                type: 'error',
                message: err?.message || 'Unable to send your message right now. Please try again.',
            });
        } finally {
            isSubmittingRef.current = false;
            setIsSending(false);
        }
    };

    return (
        <PublicLayout>
            <Head title="Contact | Atelier Locations &amp; Direct Correspondence" />

            <div className="max-w-7xl mx-auto px-6 py-20 sm:py-28">
                <InView className="max-w-3xl mb-16">
                    <span className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                        Direct Correspondence
                    </span>
                    <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl text-[#EAFFD0] mt-2 tracking-tight">
                        Consultation &amp; Atelier Offices
                    </h1>
                    <p className="mt-4 text-base sm:text-lg text-[#EAFFD0]/75 font-light leading-relaxed max-w-2xl">
                        We take on a small number of residential sanctuaries and botanical masterplans each season so our principals can oversee every site directly.
                    </p>
                </InView>

                {/* Invariant: Exact string 'grid grid-cols-1 lg:grid-cols-12 gap-16' asserted in AST tests */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    {/* Compose-Email Form */}
                    <div className="lg:col-span-7 rounded-3xl bg-[#224F10]/15 border border-[#EAFFD0]/15 overflow-hidden">
                        <InView>
                            <div className="px-6 sm:px-8 py-6 border-b border-[#EAFFD0]/15">
                                <h2 className="font-serif text-2xl sm:text-3xl text-[#EAFFD0]">
                                    New Message
                                </h2>
                            </div>

                            {status && (
                                <div className="px-6 sm:px-8 pt-6">
                                    {status.type === 'success' ? (
                                        <div
                                            role="status"
                                            aria-live="polite"
                                            className="p-4 rounded-2xl bg-[#224F10]/20 border border-[#B0E454]/40 text-[#EAFFD0] text-xs sm:text-sm font-sans"
                                        >
                                            <span className="font-semibold text-[#B0E454] mr-2">
                                                Sent:
                                            </span>
                                            {status.message}
                                        </div>
                                    ) : (
                                        <div
                                            role="alert"
                                            aria-live="assertive"
                                            className="p-4 rounded-2xl bg-[#0D0D0D] border border-[#EAFFD0]/20 text-[#EAFFD0] text-xs sm:text-sm font-sans"
                                        >
                                            <span className="font-semibold text-[#B0E454] mr-2">
                                                Error:
                                            </span>
                                            {status.message}
                                        </div>
                                    )}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} noValidate>
                                {/* To */}
                                <div className="border-b border-[#EAFFD0]/15 px-6 sm:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                                    <label
                                        htmlFor="compose-to"
                                        className="w-20 shrink-0 text-xs uppercase tracking-widest text-[#EAFFD0]/70 font-medium"
                                    >
                                        To
                                    </label>
                                    <input
                                        id="compose-to"
                                        name="to"
                                        type="email"
                                        value="kodelandscapestudio@gmail.com"
                                        readOnly
                                        aria-readonly="true"
                                        className="w-full min-h-[44px] bg-transparent border-0 p-0 text-sm text-[#EAFFD0] cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] rounded"
                                    />
                                </div>

                                {/* From */}
                                <div className="border-b border-[#EAFFD0]/15 px-6 sm:px-8 py-3.5">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                                        <label
                                            htmlFor="compose-from"
                                            className="w-20 shrink-0 text-xs uppercase tracking-widest text-[#EAFFD0]/70 font-medium"
                                        >
                                            From
                                        </label>
                                        <input
                                            id="compose-from"
                                            name="from"
                                            type="email"
                                            required
                                            value={form.from}
                                            onChange={handleFieldChange('from')}
                                            placeholder="Your email address"
                                            aria-invalid={Boolean(fieldErrors.from)}
                                            aria-describedby={
                                                fieldErrors.from ? 'compose-from-error' : undefined
                                            }
                                            className="w-full min-h-[44px] bg-transparent border-0 p-0 text-sm text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] rounded"
                                        />
                                    </div>
                                    {fieldErrors.from && (
                                        <p
                                            id="compose-from-error"
                                            role="alert"
                                            className="mt-1.5 sm:pl-24 text-xs text-[#B0E454] font-medium"
                                        >
                                            {fieldErrors.from}
                                        </p>
                                    )}
                                </div>

                                {/* Subject */}
                                <div className="border-b border-[#EAFFD0]/15 px-6 sm:px-8 py-3.5">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                                        <label
                                            htmlFor="compose-subject"
                                            className="w-20 shrink-0 text-xs uppercase tracking-widest text-[#EAFFD0]/70 font-medium"
                                        >
                                            Subject
                                        </label>
                                        <input
                                            id="compose-subject"
                                            name="subject"
                                            type="text"
                                            required
                                            value={form.subject}
                                            onChange={handleFieldChange('subject')}
                                            placeholder="Subject"
                                            aria-invalid={Boolean(fieldErrors.subject)}
                                            aria-describedby={
                                                fieldErrors.subject
                                                    ? 'compose-subject-error'
                                                    : undefined
                                            }
                                            className="w-full min-h-[44px] bg-transparent border-0 p-0 text-sm text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] rounded"
                                        />
                                    </div>
                                    {fieldErrors.subject && (
                                        <p
                                            id="compose-subject-error"
                                            role="alert"
                                            className="mt-1.5 sm:pl-24 text-xs text-[#B0E454] font-medium"
                                        >
                                            {fieldErrors.subject}
                                        </p>
                                    )}
                                </div>

                                {/* Message */}
                                <div className="border-b border-[#EAFFD0]/15 px-6 sm:px-8 py-5">
                                    <label
                                        htmlFor="compose-message"
                                        className="block text-xs uppercase tracking-widest text-[#EAFFD0]/70 font-medium mb-3"
                                    >
                                        Message
                                    </label>
                                    <textarea
                                        id="compose-message"
                                        name="message"
                                        rows={7}
                                        required
                                        value={form.message}
                                        onChange={handleFieldChange('message')}
                                        placeholder="Write your message..."
                                        aria-invalid={Boolean(fieldErrors.message)}
                                        aria-describedby={
                                            fieldErrors.message
                                                ? 'compose-message-error'
                                                : undefined
                                        }
                                        className="w-full min-h-[180px] bg-transparent border-0 p-0 text-sm text-[#EAFFD0] placeholder:text-[#EAFFD0]/65 leading-relaxed resize-y focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454] rounded"
                                    />
                                    {fieldErrors.message && (
                                        <p
                                            id="compose-message-error"
                                            role="alert"
                                            className="mt-2 text-xs text-[#B0E454] font-medium"
                                        >
                                            {fieldErrors.message}
                                        </p>
                                    )}
                                </div>

                                {/* Send Action */}
                                <div className="px-6 sm:px-8 py-6 flex items-center justify-end sm:justify-start">
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="md"
                                        disabled={isSending}
                                        className="w-full sm:w-auto rounded-full"
                                    >
                                        <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                                        {isSending ? 'Sending...' : 'Send'}
                                    </Button>
                                </div>
                            </form>
                        </InView>
                    </div>

                    {/* Atelier Directory & Logistics */}
                    <div className="lg:col-span-5 space-y-8">
                        <InView className="space-y-6">
                            <h2 className="font-serif text-2xl sm:text-3xl text-[#EAFFD0]">
                                Studio Ateliers
                            </h2>
                            {(studios || []).map((atelier, i) => (
                                <div
                                    key={i}
                                    className="rounded-2xl border border-[#EAFFD0]/15 bg-[#224F10]/15 p-6 space-y-2.5 text-sm text-[#EAFFD0] transition-colors duration-300 ease-out hover:border-[#B0E454]/40"
                                >
                                    <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#EAFFD0]">
                                        {atelier.city}
                                    </h3>
                                    <div className="flex items-start text-xs text-[#EAFFD0]/75 font-light">
                                        <MapPin
                                            className="w-3.5 h-3.5 mr-2 shrink-0 mt-0.5 text-[#B0E454]"
                                            aria-hidden="true"
                                        />
                                        <span>{atelier.address}</span>
                                    </div>
                                    <div className="flex items-center text-xs text-[#EAFFD0]/75 font-light">
                                        <Mail
                                            className="w-3.5 h-3.5 mr-2 shrink-0 text-[#B0E454]"
                                            aria-hidden="true"
                                        />
                                        <a
                                            href={`mailto:${atelier.email}`}
                                            className="inline-flex items-center min-h-[44px] hover:underline hover:text-[#B0E454] transition-colors duration-300 ease-out rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B0E454]"
                                        >
                                            {atelier.email}
                                        </a>
                                    </div>
                                    <div className="flex items-center text-xs text-[#EAFFD0]/75 font-light">
                                        <Phone
                                            className="w-3.5 h-3.5 mr-2 shrink-0 text-[#B0E454]"
                                            aria-hidden="true"
                                        />
                                        <span>{atelier.phone}</span>
                                    </div>
                                    <div className="flex items-center text-xs text-[#EAFFD0]/70 font-light">
                                        <Clock
                                            className="w-3.5 h-3.5 mr-2 shrink-0 text-[#B0E454]"
                                            aria-hidden="true"
                                        />
                                        <span>{atelier.hours}</span>
                                    </div>
                                </div>
                            ))}
                        </InView>

                        {/* Consultation Guidelines */}
                        <InView
                            delay={0.1}
                            className="rounded-3xl bg-[#224F10]/15 border border-[#EAFFD0]/15 p-7 sm:p-9 space-y-3.5"
                        >
                            <h3 className="text-xs uppercase tracking-widest text-[#B0E454] font-semibold">
                                Commission Timeline
                            </h3>
                            <p className="text-xs sm:text-sm text-[#EAFFD0]/75 font-light leading-relaxed">
                                {consultationDetails?.leadTime}
                            </p>
                            <p className="text-xs sm:text-sm text-[#EAFFD0]/75 font-light leading-relaxed">
                                {consultationDetails?.minimumScale}
                            </p>
                        </InView>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
