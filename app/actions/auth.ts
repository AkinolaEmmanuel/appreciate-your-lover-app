'use server';

import { after } from 'next/server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { emailService } from '@/lib/email';
import { addMissingKeys, ensureCouple, findHomePath } from '@/lib/accounts';
import { allowSignInRequest, consumeOnce } from '@/lib/rate-limit';
import { SIGN_IN_TTL, endSession, signToken, startSession, verifyToken } from '@/lib/session';
import { ActionResult } from '@/lib/types';

const Email = z.string().trim().toLowerCase().max(254).pipe(z.email('Please enter a valid email'));
const Name = z.string().trim().min(1, 'Names are required').max(100, 'Names must be under 100 characters');

const SignInSchema = z.object({
    email: Email,
    area: z.enum(['lovers', 'organizations']),
    next: z.string().regex(/^\/(love\/[\w-]+(\/[\w-]+)?|manage\/[\w-]+)$/).optional(),
});

const RegistrationSchema = z.object({
    senderName: Name,
    senderEmail: Email,
    loverName: Name,
    loverEmail: Email,
});

const TOO_MANY = 'Too many attempts. Please wait a few minutes and try again.';

/**
 * Emails a sign-in link. The response is the same whether or not the account
 * exists, so this can't be used to find out who has one.
 */
export async function requestSignIn(input: z.input<typeof SignInSchema>): Promise<ActionResult> {
    const parsed = SignInSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
    const { email, area, next } = parsed.data;

    if (!await allowSignInRequest(email)) return { success: false, error: TOO_MANY };

    after(async () => {
        try {
            if (!await findHomePath(email, area)) return;
            await emailService.sendSignInEmail({ to: email, token: signToken('signin', { email, area, next }, SIGN_IN_TTL) });
        } catch (error) {
            console.error('Failed to send sign-in email:', error);
        }
    });

    return { success: true };
}

/**
 * Starts registration. Nothing is saved until the sender confirms their email;
 * the details travel inside the signed link.
 */
export async function requestRegistration(input: z.input<typeof RegistrationSchema>): Promise<ActionResult> {
    const parsed = RegistrationSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
    const { senderEmail, ...registration } = parsed.data;

    if (!await allowSignInRequest(senderEmail)) return { success: false, error: TOO_MANY };

    try {
        await emailService.sendSignInEmail({
            to: senderEmail,
            token: signToken('signin', { email: senderEmail, area: 'lovers', registration }, SIGN_IN_TTL),
        });
        return { success: true };
    } catch (error) {
        console.error('Failed to send registration email:', error);
        return { success: false, error: 'We could not send your confirmation email. Please try again.' };
    }
}

/** Runs from a button, not on page load, so email link scanners can't use up the link. */
export async function completeSignIn(formData: FormData) {
    const payload = verifyToken('signin', formData.get('token') as string | null);
    if (!payload || !await consumeOnce(payload.jti, SIGN_IN_TTL)) redirect('/auth/verify');

    const { email, area, next, registration } = payload;
    if (registration) await ensureCouple(email, registration);
    await addMissingKeys(email);
    const destination = next ?? await findHomePath(email, area) ?? '/';

    await startSession(email);
    redirect(destination);
}

export async function signOut() {
    await endSession();
    redirect('/');
}
