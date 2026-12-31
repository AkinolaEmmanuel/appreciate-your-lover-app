import 'server-only';
import { headers } from 'next/headers';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? Redis.fromEnv()
    : null;

const perEmail = redis && new Ratelimit({
    redis, limiter: Ratelimit.slidingWindow(5, '10 m'), prefix: 'signin:email',
});
const perIp = redis && new Ratelimit({
    redis, limiter: Ratelimit.slidingWindow(20, '10 m'), prefix: 'signin:ip',
});

/** Limits sign-in emails per address and per IP. No-op when Redis isn't configured. */
export async function allowSignInRequest(email: string): Promise<boolean> {
    if (!perEmail || !perIp) return true;
    const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
    try {
        const results = await Promise.all([perEmail.limit(email), perIp.limit(ip)]);
        return results.every((r) => r.success);
    } catch (error) {
        console.error('Rate limit check failed:', error);
        return true;
    }
}

/**
 * Marks a sign-in token as used; false if it already was.
 * Without Redis a link can be reused until it expires.
 */
export async function consumeOnce(jti: string, ttlSeconds: number): Promise<boolean> {
    if (!redis) return true;
    try {
        return (await redis.set(`signin:used:${jti}`, 1, { nx: true, ex: ttlSeconds })) === 'OK';
    } catch (error) {
        console.error('Single-use check failed:', error);
        return true;
    }
}
