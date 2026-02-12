import { Appreciation } from '@/app/actions/appreciations';

export function calculateStats(appreciations: Appreciation[]) {
    const totalRating = appreciations.reduce((sum, a) => sum + (a.rating || 0), 0);
    const avgRating = appreciations.length > 0 ? (totalRating / appreciations.length).toFixed(1) : '0.0';
    return { totalRating, avgRating };
}
