import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Initialize Redis and Ratelimit
// We only enable this if UPSTASH_REDIS_REST_URL is configured
let ratelimit: Ratelimit | null = null;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    ratelimit = new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.slidingWindow(20, '60 s'), // 20 requests per 60s
        analytics: true,
        prefix: '@upstash/ratelimit',
    });
}

export default async function proxy(req: NextRequest) {
    const ip = req.headers.get('x-forwarded-for') ?? '127.0.0.1';

    // 1. Rate Limiting for /love/ routes (BRUTE FORCE PROTECTION)
    if (req.nextUrl.pathname.startsWith('/love/') && ratelimit) {
        // We use the IP as the identifier
        const { success } = await ratelimit.limit(ip);

        if (!success) {
            return new NextResponse('Too Many Requests. Please try again later.', { status: 429 });
        }
    }

    // 2. Security Headers (Best Practices)
    const response = NextResponse.next();
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    return response;
}

export const config = {
    matcher: [
        '/love/:path*', // Apply to all love routes
    ],
};
