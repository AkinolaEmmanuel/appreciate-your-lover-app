import { NextRequest, NextResponse } from 'next/server';
import { recipientCookie, verifyToken } from '@/lib/session';

/** Opens a recipient link: swaps the token for a cookie so it doesn't stay in the URL. */
export async function GET(request: NextRequest) {
    const payload = verifyToken('recipient', request.nextUrl.searchParams.get('t'));
    // Relative redirect, so it stays on whichever host served the request.
    const response = new NextResponse(null, {
        status: 303,
        headers: {
            Location: payload ? `/love/${payload.id}?view=receive` : '/lovers',
            'Referrer-Policy': 'no-referrer',
            'Cache-Control': 'no-store',
        },
    });
    if (payload) response.cookies.set(recipientCookie(payload.id));
    return response;
}
