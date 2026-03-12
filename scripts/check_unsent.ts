import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Check for .env.local first, then .env
const envLocalPath = path.resolve(process.cwd(), '.env.local');
const envPath = path.resolve(process.cwd(), '.env');

if (fs.existsSync(envLocalPath)) {
    dotenv.config({ path: envLocalPath });
} else if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
} else {
    console.warn('⚠️ No .env or .env.local file found!');
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const resendApiKey = process.env.RESEND_API_KEY!;

if (!supabaseUrl || !supabaseServiceKey || !resendApiKey) {
    console.error('❌ Missing env vars:');
    if (!supabaseUrl) console.error('  - NEXT_PUBLIC_SUPABASE_URL');
    if (!supabaseServiceKey) console.error('  - SUPABASE_SERVICE_ROLE_KEY');
    if (!resendApiKey) console.error('  - RESEND_API_KEY');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);
const resend = new Resend(resendApiKey);

async function checkUnsent() {
    console.log('💌 Checking for unsent love notes...');

    const now = new Date().toISOString();

    // Find users who:
    // 1. Have scheduled_for set to a time that has PASSED
    // 2. Have is_sent = false
    const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .lt('scheduled_for', now)
        .eq('is_sent', false)
        .not('scheduled_for', 'is', null);

    if (error) {
        console.error('Error fetching users:', error);
        return;
    }

    console.log(`Found ${users.length} users to process.`);

    for (const user of users) {
        console.log(`Processing ${user.sender_email} -> ${user.lover_email}...`);

        // 1. Get appreciations count
        const { count } = await supabase
            .from('appreciations')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id);

        if (count === 0) {
            console.log(`Skipping ${user.id} - No notes found.`);
            continue;
        }

        // 2. Send Email (Simplified logic vs the Server Action)
        const appUrl = process.env.APP_URL || 'https://appreciate-your-lover.vercel.app';

        // Key recovery for link? 
        // We need to decrypt the keyBlob if we want to include the fragment.
        // But this script might not have access to SERVER_MASTER_KEY if it's not in .env.local
        // If we can't decrypt, we send the link without the key, and the user must "Login" to get the key link again?
        // Or we assume the user already has the link history.
        // Ideally we decrypt.

        // For now, let's just send the base link. The user can use "Login" on the site to recover access if they lost the local link.
        // Or we can try to call the `loginByEmail` flow?

        const viewLink = `${appUrl}/love/${user.id}?view=receive`; // Note: This link might lack the #key=... if we don't handle it.
        // If E2E is on, the receiver won't see anything without the key.
        // This is a trade-off. 
        // Improvement: Store the "Encrypted Key meant for Lover" separately? (Asymmetric?)
        // For now, prompt them to ask the sender for the key or use the sender's device?
        // Actually, `loginByEmail` sends the key.
        // So we should try to unwrap the key if possible.

        const emailHtml = `
            <h1>Happy Valentine's Day! 💝</h1>
            <p>${user.sender_name} has scheduled love notes for you.</p>
            <a href="${viewLink}">Open Love Notes</a>
            <p><small>Note: If the notes are locked, ask ${user.sender_name} for the full link or use the Login page!</small></p>
        `;

        const { error: sendError } = await resend.emails.send({
            from: 'Appreciate Your Lover <no-reply@appreciate.click>',
            to: user.lover_email,
            subject: `💕 ${user.sender_name} sent you love notes!`,
            html: emailHtml,
        });

        if (sendError) {
            console.error(`Failed to send to ${user.lover_email}:`, sendError);
        } else {
            console.log(`Sent to ${user.lover_email}!`);
            // Mark as sent
            await supabase.from('users').update({ is_sent: true }).eq('id', user.id);
        }
    }

    console.log('Done!');
}

checkUnsent();
