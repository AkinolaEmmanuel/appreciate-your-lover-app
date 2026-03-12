import { Appreciation } from '@/lib/types';

export function calculateStats(appreciations: Appreciation[]) {
    const totalRating = appreciations.reduce((sum, a) => sum + (a.rating || 0), 0);
    const avgRating = appreciations.length > 0 ? (totalRating / appreciations.length).toFixed(1) : '0.0';
    return { totalRating, avgRating };
}
export function slugify(text: string) {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')     // Replace spaces with -
        .replace(/[^\w-]+/g, '')  // Remove all non-word chars
        .replace(/--+/g, '-');    // Replace multiple - with single -
}
