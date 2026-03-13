import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { sendLoveNotesNow } from '@/app/actions/sendLoveNotes';
import { registerStaff } from '@/app/actions/organizations';

export async function GET(request: Request) {
    // Basic security check: ensure it's triggered by Vercel or has a secret key
    const authHeader = request.headers.get('authorization');
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return new Response('Unauthorized', { status: 401 });
    }

    const now = new Date().toISOString();
    let processedCount = 0;

    try {
        // 1. Process Lovers (Scheduled Notes)
        const { data: users, error: userError } = await supabaseAdmin
            .from('users')
            .select('id')
            .lt('scheduled_for', now)
            .eq('is_sent', false)
            .not('scheduled_for', 'is', null);

        if (users && users.length > 0) {
            for (const user of users) {
                const res = await sendLoveNotesNow(user.id);
                if (res.success) processedCount++;
            }
        }

        // 2. Process Organizations (Scheduled Key Reveals)
        // Note: Currently keys are revealed when staff logs in OR via the join flow.
        // If we want to proactively EMAIL them on the reveal date, we check organizations.
        const { data: orgs, error: orgError } = await supabaseAdmin
            .from('organizations')
            .select('id, name, access_type, reveal_date')
            .eq('access_type', 'scheduled')
            .lt('reveal_date', now);

        if (orgs && orgs.length > 0) {
            // Logic to email staff members of these orgs who haven't received their keys yet
            // This is a future enhancement if needed, as staff can now see keys on their dashboard after reveal_date
        }

        return NextResponse.json({ 
            success: true, 
            processed: processedCount,
            timestamp: now 
        });

    } catch (error) {
        console.error('Cron Exception:', error);
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
    }
}
