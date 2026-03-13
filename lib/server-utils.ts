import 'server-only';
import crypto from 'node:crypto';

// Master Key for wrapping user keys. 
// MUST be a strong random string in production (.env)
const SERVER_MASTER_KEY = process.env.SERVER_MASTER_KEY;

if (!SERVER_MASTER_KEY) {
    throw new Error('SERVER_MASTER_KEY is missing from environment variables.');
}

// Derive a proper 32-byte key using scrypt with a deterministic but unique salt
// The salt is derived from the master key itself via SHA-256 (not hardcoded 'salt')
const SALT = crypto.createHash('sha256').update(`${SERVER_MASTER_KEY}:keywrap:salt`).digest().subarray(0, 16);
const MASTER_KEY_BUFFER = crypto.scryptSync(SERVER_MASTER_KEY, SALT, 32);

/**
 * Generates a random 256-bit key for client-side encryption.
 */
export function generateRandomKey(): string {
    return crypto.randomBytes(32).toString('base64url');
}


/**
 * Encrypts a raw user key (string) using the Server Master Key.
 * @param data The sensitive key string to store.
 */
export function wrapUserKey(data: string): string {
    const iv = crypto.randomBytes(12); // 96-bit IV for GCM
    const cipher = crypto.createCipheriv('aes-256-gcm', MASTER_KEY_BUFFER, iv);

    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');

    // Format: iv:authTag:encryptedData
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

/**
 * Decrypts a wrapped user key.
 * @param wrappedKey The string stored in DB.
 */
export function unwrapUserKey(wrappedKey: string): string | null {
    try {
        const parts = wrappedKey.split(':');
        if (parts.length !== 3) return null;

        const [ivHex, authTagHex, encryptedHex] = parts;

        const decipher = crypto.createDecipheriv(
            'aes-256-gcm',
            MASTER_KEY_BUFFER,
            Buffer.from(ivHex, 'hex')
        );

        decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));

        let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
        decrypted += decipher.final('utf8');

        return decrypted;
    } catch (error) {
        console.error('Failed to unwrap key:', error);
        return null;
    }
}
