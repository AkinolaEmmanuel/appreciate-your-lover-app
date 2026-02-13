import { nanoid } from 'nanoid';

/**
 * Generates a random, high-entropy couple ID.
 * Replaces the old deterministic logic to ensure IDs cannot be guessed.
 */
export function generateCoupleId(senderEmail?: string, loverEmail?: string): string {
    // We ignore the emails now for ID generation, but keep arguments for compatibility if needed.
    // Using default nanoid (21 chars) is very safe, but we can use a custom length if strictly needed.
    // Let's use 16 chars for a good balance of shortness and security.
    return nanoid(16);
}

/**
 * Validates email format
 */
export function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validates that all required lover data is present
 */
export function validateLoverData(data: {
    senderName?: string;
    senderEmail?: string;
    loverName?: string;
    loverEmail?: string;
}): { isValid: boolean; error?: string } {
    if (!data.senderName?.trim()) {
        return { isValid: false, error: 'Sender name is required' };
    }
    if (!data.senderEmail?.trim()) {
        return { isValid: false, error: 'Sender email is required' };
    }
    if (!isValidEmail(data.senderEmail)) {
        return { isValid: false, error: 'Sender email is invalid' };
    }
    if (!data.loverName?.trim()) {
        return { isValid: false, error: 'Lover name is required' };
    }
    if (!data.loverEmail?.trim()) {
        return { isValid: false, error: 'Lover email is required' };
    }
    if (!isValidEmail(data.loverEmail)) {
        return { isValid: false, error: 'Lover email is invalid' };
    }

    return { isValid: true };
}
