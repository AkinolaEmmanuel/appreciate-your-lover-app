import { customAlphabet } from 'nanoid';

// Create a custom alphabet for URL-friendly, readable IDs
// Using lowercase letters and numbers, excluding confusing characters (0, o, l, 1)
const nanoid = customAlphabet('23456789abcdefghjkmnpqrstuvwxyz', 8);

/**
 * Generates a DETERMINISTIC couple ID based on both lovers' emails.
 * The same email pair will ALWAYS produce the same ID, enabling
 * a "register or retrieve" flow where users can access their existing ID.
 * 
 * The ID is generated using a hash of the sorted email pair to ensure:
 * 1. Same emails always = same ID
 * 2. Order doesn't matter (john@email.com + jane@email.com = jane@email.com + john@email.com)
 * 3. IDs are URL-friendly and not easily guessable
 * 
 * @param senderEmail - The email of the person creating the appreciation
 * @param loverEmail - The email of the lover receiving the appreciation
 * @returns A deterministic, URL-friendly ID string
 */
export function generateCoupleId(
    senderEmail: string,
    loverEmail: string
): string {
    // Normalize emails - lowercase and trim
    const normalizedSenderEmail = senderEmail.toLowerCase().trim();
    const normalizedLoverEmail = loverEmail.toLowerCase().trim();

    // Sort emails alphabetically to ensure order independence
    // This means john@x.com + jane@x.com produces the same ID as jane@x.com + john@x.com
    const sortedEmails = [normalizedSenderEmail, normalizedLoverEmail].sort();
    const combinedString = sortedEmails.join('|');

    // Generate a deterministic hash from the combined emails
    const hash = deterministicHash(combinedString);

    // Create the ID with a love-themed prefix and the hash
    // Format: "luv-" + 10 character alphanumeric hash
    const coupleId = `luv-${hash}`;

    return coupleId;
}

/**
 * Creates a deterministic hash string from input text.
 * Uses a custom base36 encoding for URL-friendly output.
 * 
 * @param input - The string to hash
 * @returns A 10-character alphanumeric hash string
 */
function deterministicHash(input: string): string {
    // Use a simple but effective hash algorithm (djb2)
    let hash1 = 5381;
    let hash2 = 52711;

    for (let i = 0; i < input.length; i++) {
        const char = input.charCodeAt(i);
        hash1 = ((hash1 << 5) + hash1) ^ char;
        hash2 = ((hash2 << 5) + hash2) ^ char;
    }

    // Combine both hashes for more entropy
    const combined = Math.abs(hash1 * 33 + hash2);

    // Convert to base36 (0-9, a-z) for URL-friendly output
    // Use custom alphabet to avoid confusing characters
    const alphabet = '23456789abcdefghjkmnpqrstuvwxyz';
    let result = '';
    let num = combined;

    // Generate 10 characters
    for (let i = 0; i < 10; i++) {
        // Mix in the iteration to add more uniqueness
        const mixed = (num + i * 7919) % alphabet.length; // 7919 is a prime
        result += alphabet[Math.abs(mixed)];
        num = Math.floor(num / alphabet.length) + hash1;
    }

    return result;
}

/**
 * Creates a hash-like short string from input text.
 * Used internally for adding some determinism based on names/emails.
 * 
 * @param input - The string to hash
 * @returns A short hash string
 */
export function simpleHash(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
        const char = input.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    // Convert to base36 and take last 4 characters
    return Math.abs(hash).toString(36).slice(-4);
}

/**
 * Validates email format
 * 
 * @param email - The email to validate
 * @returns Boolean indicating if email is valid
 */
export function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validates that all required lover data is present
 * 
 * @param data - Object containing lover data
 * @returns Object with isValid boolean and optional error message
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
