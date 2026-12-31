// We use Web Crypto API (available in all modern browsers and Node 15+)

/**
 * Generates a purely random 256-bit key (encoded as Base64url for URL safety)
 */
export async function generateEncryptionKey(): Promise<string> {
    const key = await window.crypto.subtle.generateKey(
        {
            name: 'AES-GCM',
            length: 256,
        },
        true,
        ['encrypt', 'decrypt']
    );

    const exported = await window.crypto.subtle.exportKey('raw', key);
    return arrayBufferToBase64Url(exported);
}

/**
 * Encrypts a text string using AES-GCM
 * Returns "iv:ciphertext" string
 */
export async function encryptContent(content: string, keyString: string): Promise<string> {
    try {
        const key = await importKey(keyString);
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const encodedContent = new TextEncoder().encode(content);

        const encrypted = await window.crypto.subtle.encrypt(
            {
                name: 'AES-GCM',
                iv: iv,
            },
            key,
            encodedContent
        );

        const ivStr = arrayBufferToBase64Url(iv);
        const encryptedStr = arrayBufferToBase64Url(encrypted);

        return `${ivStr}:${encryptedStr}`;
    } catch (error) {
        console.error('Encryption failed:', error);
        throw new Error('Encryption failed');
    }
}

/**
 * Whether text has the "iv:ciphertext" shape, as opposed to a plain note containing a colon
 */
export function isEncrypted(content: string): boolean {
    return /^[\w-]{16}:[\w-]{22,}$/.test(content);
}

/**
 * Decrypts an "iv:ciphertext" string
 */
export async function decryptContent(encryptedContent: string, keyString: string): Promise<string> {
    try {
        const [ivStr, cipherStr] = encryptedContent.split(':');
        if (!ivStr || !cipherStr) throw new Error('Invalid format');

        const key = await importKey(keyString);
        const iv = base64UrlToArrayBuffer(ivStr);
        const cipherText = base64UrlToArrayBuffer(cipherStr);

        const decrypted = await window.crypto.subtle.decrypt(
            {
                name: 'AES-GCM',
                iv: iv as BufferSource,
            },
            key,
            cipherText as BufferSource
        );

        return new TextDecoder().decode(decrypted);
    } catch (error) {
        console.error('Decryption failed:', error);
        return '🔒 Encrypted Content';
    }
}

// --- Helpers ---

async function importKey(keyString: string): Promise<CryptoKey> {
    const rawKey = base64UrlToArrayBuffer(keyString);
    return await window.crypto.subtle.importKey(
        'raw',
        rawKey as BufferSource,
        { name: 'AES-GCM' },
        false,
        ['encrypt', 'decrypt']
    );
}

function arrayBufferToBase64Url(buffer: ArrayBuffer | Uint8Array): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    // Base64 to Base64Url
    return window.btoa(binary)
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

function base64UrlToArrayBuffer(base64Url: string): Uint8Array {
    // Base64Url to Base64
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    // Pad with =
    while (base64.length % 4) {
        base64 += '=';
    }

    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}
