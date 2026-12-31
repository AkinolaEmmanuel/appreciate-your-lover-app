import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { deliverLoveNotes } from '@/lib/deliverLoveNotes';
import { revealOrganization } from '@/lib/organizations';

export async function GET(request: Request) {
    // Vercel sends CRON_SECRET as a bearer token. Refuse everyone if it isn't configured.
    const secret = process.env.CRON_SECRET;
    if (!secret) console.error('CRON_SECRET is not set: scheduled notes will not be sent.');
    if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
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
        if (userError) throw userError;

        if (users && users.length > 0) {
            for (const user of users) {
                const res = await deliverLoveNotes(user.id);
                if (res.success) processedCount++;
            }
        }

        // 2. Reveal workspaces whose date has arrived, and email their staff
        const { data: orgs, error: orgError } = await supabaseAdmin
            .from('organizations')
            .select('id')
            .eq('access_type', 'scheduled')
            .lte('reveal_date', now);
        if (orgError) throw orgError;

        for (const org of orgs ?? []) {
            const { revealed, emailed } = await revealOrganization(org.id, 'scheduled');
            if (revealed && !emailed) {
                // Notes stay readable because the date has passed; this retries the emails next run
                await supabaseAdmin.from('organizations').update({ access_type: 'scheduled' }).eq('id', org.id);
            }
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
