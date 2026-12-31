import 'server-only';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';

const MASTER_KEY = process.env.SERVER_MASTER_KEY;
if (!MASTER_KEY) {
    throw new Error('SERVER_MASTER_KEY is missing from environment variables.');
}

// Separate key from the one that wraps note keys, so the two uses can't interfere.
const SIGNING_KEY = Buffer.from(
    crypto.hkdfSync('sha256', MASTER_KEY, 'appreciate', 'token-signing', 32)
);

const SESSION_COOKIE = 'session';
const MINUTE = 60;
const DAY = 24 * 60 * MINUTE;

export const SIGN_IN_TTL = 15 * MINUTE;
const SESSION_TTL = 30 * DAY;
const RECIPIENT_TTL = 365 * DAY;

export interface PendingRegistration {
    senderName: string;
    loverName: string;
    loverEmail: string;
}

/** Payload per token purpose. The purpose is signed, so tokens aren't interchangeable. */
interface TokenPayloads {
    signin: {
        email: string;
        area: 'lovers' | 'organizations';
        next?: string;
        registration?: PendingRegistration;
    };
    session: { email: string };
    recipient: { id: string };
}

type Purpose = keyof TokenPayloads;
type Verified<P extends Purpose> = TokenPayloads[P] & { jti: string; exp: number };

function hmac(body: string): Buffer {
    return crypto.createHmac('sha256', SIGNING_KEY).update(body).digest();
}

export function signToken<P extends Purpose>(purpose: P, payload: TokenPayloads[P], ttlSeconds: number): string {
    const body = Buffer.from(JSON.stringify({
        ...payload,
        purpose,
        jti: crypto.randomUUID(),
        exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    })).toString('base64url');
    return `${body}.${hmac(body).toString('base64url')}`;
}

export function verifyToken<P extends Purpose>(purpose: P, token: string | undefined | null): Verified<P> | null {
    if (typeof token !== 'string') return null;
    const [body, signature, ...rest] = token.split('.');
    if (!body || !signature || rest.length > 0) return null;

    const expected = hmac(body);
    const actual = Buffer.from(signature, 'base64url');
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;

    try {
        const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
        if (payload.purpose !== purpose || payload.exp <= Date.now() / 1000) return null;
        return payload;
    } catch {
        return null;
    }
}

function cookieOptions(maxAge: number) {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/',
        maxAge,
    };
}

export async function startSession(email: string) {
    (await cookies()).set(SESSION_COOKIE, signToken('session', { email }, SESSION_TTL), cookieOptions(SESSION_TTL));
}

export async function endSession() {
    const store = await cookies();
    for (const { name } of store.getAll()) {
        if (name === SESSION_COOKIE || name.startsWith('recv_')) store.delete(name);
    }
}

/** The verified email of the signed-in visitor, if any. */
export async function getSessionEmail(): Promise<string | null> {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    return verifyToken('session', token)?.email ?? null;
}

/** Link for the person the notes are about. It can read and reply, never edit or send. */
export function recipientLink(coupleId: string): string {
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    return `${appUrl}/api/open?t=${signToken('recipient', { id: coupleId }, RECIPIENT_TTL)}`;
}

/** Cookie granting recipient access to one couple, set after opening a recipient link. */
export function recipientCookie(coupleId: string) {
    return {
        name: `recv_${coupleId}`,
        value: signToken('recipient', { id: coupleId }, SESSION_TTL),
        ...cookieOptions(SESSION_TTL),
    };
}

export async function hasRecipientCookie(coupleId: string): Promise<boolean> {
    const token = (await cookies()).get(`recv_${coupleId}`)?.value;
    return verifyToken('recipient', token)?.id === coupleId;
}
