import { z } from 'zod';

export const AppreciationSchema = z.object({
    content: z.string().trim().min(1, 'Content is required').max(500, 'Keep it under 500 characters'),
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
