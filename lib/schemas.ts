import { z } from 'zod';
import { isEncrypted } from './encryption';

export const NOTE_MAX_LENGTH = 500;

// Encrypted notes arrive as base64 of UTF-8 bytes: up to 3 bytes per character,
// plus a 16-byte tag, and the "iv:" prefix.
const ENCRYPTED_NOTE_MAX_LENGTH = 17 + Math.ceil((NOTE_MAX_LENGTH * 3 + 16) * 4 / 3);

export const AppreciationSchema = z.object({
    content: z.string().trim().min(1, 'Content is required').refine(
        (text) => text.length <= (isEncrypted(text) ? ENCRYPTED_NOTE_MAX_LENGTH : NOTE_MAX_LENGTH),
        `Keep it under ${NOTE_MAX_LENGTH} characters`
    ),
    rating: z.number().int().min(1).max(10),
    category: z.string().optional().nullable(),
    imageUrl: z.string().url().optional().nullable(),
});

export const ReturnMessageSchema = z.object({
    content: z.string().trim().min(1, 'Message is required').max(1000, 'Keep it under 1000 characters'),
    rating: z.number().int().min(1).max(10),
    imageUrl: z.string().url().optional().nullable(),
});

export type AppreciationInput = z.infer<typeof AppreciationSchema>;
export type ReturnMessageInput = z.infer<typeof ReturnMessageSchema>;
