import { createClient } from '@supabase/supabase-js';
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

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function debugUsers() {
    console.log('🔍 Inspecting Users Table...');
    const now = new Date().toISOString();
    console.log(`🕒 Current Time (UTC): ${now}`);

    const { data: users, error } = await supabase
        .from('users')
        .select('id, sender_email, scheduled_for, is_sent')
        .order('created_at', { ascending: false })
        .limit(10);

    if (error) {
        console.error('❌ Error fetching users:', error);
        return;
    }

    console.log(`Found ${users.length} users.`);
    users.forEach(u => {
        console.log(`User: ${u.sender_email}`);
        console.log(`  - Scheduled For: ${u.scheduled_for}`);
        console.log(`  - Is Sent: ${u.is_sent}`);

        if (u.scheduled_for) {
            if (u.scheduled_for < now) {
                console.log('  -> STATUS: Past Due (Should be sent!)');
            } else {
                console.log('  -> STATUS: Future (Not yet due)');
            }
        } else {
            console.log('  -> STATUS: No Schedule');
        }
        console.log('---');
    });
}

debugUsers();
