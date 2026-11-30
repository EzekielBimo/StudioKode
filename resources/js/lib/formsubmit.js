export const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/kodelandscapestudio@gmail.com';

const EMAIL_PATTERN = /^[^\s@]+@(?:[^\s@.]+\.)+[^\s@.]{2,}$/;

export function validateComposeMessage(fields = {}) {
    const { from = '', subject = '', message = '' } =
        fields && typeof fields === 'object' ? fields : {};

    const trimmedFrom = typeof from === 'string' ? from.trim() : '';
    const trimmedSubject = typeof subject === 'string' ? subject.trim() : '';
    const trimmedMessage = typeof message === 'string' ? message.trim() : '';

    const errors = {};

    if (!trimmedFrom) {
        errors.from = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedFrom)) {
        errors.from = 'Please enter a valid email address.';
    }

    if (!trimmedSubject) {
        errors.subject = 'Subject is required.';
    }

    if (!trimmedMessage) {
        errors.message = 'Message is required.';
    }

    return {
        valid: Object.keys(errors).length === 0,
        errors,
    };
}

export async function sendComposeMessage(fields = {}, fetchImpl = globalThis.fetch) {
    const { from = '', subject = '', message = '' } =
        fields && typeof fields === 'object' ? fields : {};

    const validation = validateComposeMessage({ from, subject, message });
    if (!validation.valid) {
        const error = new Error('Please complete all required fields with a valid email address.');
        error.errors = validation.errors;
        throw error;
    }

    if (typeof fetchImpl !== 'function') {
        throw new Error('Fetch API is not available in this environment.');
    }

    const trimmedFrom = from.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    const response = await fetchImpl(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify({
            email: trimmedFrom,
            _replyto: trimmedFrom,
            _subject: trimmedSubject,
            message: trimmedMessage,
            _template: 'basic',
            _captcha: 'false',
        }),
    });

    if (!response) {
        throw new Error('No response received from the mail service.');
    }

    let data = null;
    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        const error = new Error(
            (data && typeof data.message === 'string' && data.message) ||
                `Request failed with status ${response.status}.`
        );
        error.status = response.status;
        error.data = data;
        throw error;
    }

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('Unexpected response format from the mail service.');
    }

    if (data.success === false || data.success === 'false') {
        const error = new Error(
            (typeof data.message === 'string' && data.message) ||
                'Unable to deliver your message right now. Please try again.'
        );
        error.data = data;
        throw error;
    }

    return data;
}
