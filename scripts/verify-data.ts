/**
 * VERIFICATION SCRIPT
 * 
 * Checks all users (especially those with scheduled sends) to verify:
 * 1. Their key_blob decrypts correctly with the current server key
 * 2. Their appreciations exist and are properly formatted
 * 3. Scheduled dates are still intact
 * 
 * Run with: npx tsx scripts/verify-data.ts
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

// ─── Load .env manually ──────────────────────────────────────
function loadEnv() {
    const envPath = path.resolve(process.cwd(), '.env');
    if (!fs.existsSync(envPath)) {
        console.error('❌ .env file not found at', envPath);
        process.exit(1);
    }
    const content = fs.readFileSync(envPath, 'utf-8');
    for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIndex = trimmed.indexOf('=');
        if (eqIndex === -1) continue;
        const key = trimmed.substring(0, eqIndex).trim();
        let value = trimmed.substring(eqIndex + 1).trim();
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        if (!process.env[key]) {
            process.env[key] = value;
        }
    }
}

loadEnv();

// ─── Config ───────────────────────────────────────────────────
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const SERVER_MASTER_KEY = process.env.SERVER_MASTER_KEY!;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !SERVER_MASTER_KEY) {
    console.error('❌ Missing environment variables.');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
});

// ─── Current key derivation (must match server-utils.ts) ──────
const SALT = crypto.createHash('sha256')
    .update(`${SERVER_MASTER_KEY}:keywrap:salt`)
    .digest()
    .subarray(0, 16);
const MASTER_KEY = crypto.scryptSync(SERVER_MASTER_KEY, SALT, 32);

function unwrapKey(wrappedKey: string): string | null {
    try {
        const parts = wrappedKey.split(':');
        if (parts.length !== 3) return null;
        const [ivHex, authTagHex, encryptedHex] = parts;
        const decipher = crypto.createDecipheriv(
            'aes-256-gcm', MASTER_KEY, Buffer.from(ivHex, 'hex')
        );
        decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
        let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    } catch {
        return null;
    }
}

// ─── Main ─────────────────────────────────────────────────────
async function verify() {
    console.log('🔍 Data Verification Script');
    console.log('============================\n');

    // 1. Fetch ALL users
    const { data: users, error: userError } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

    if (userError || !users) {
        console.error('❌ Failed to fetch users:', userError?.message);
        process.exit(1);
    }

    console.log(`📦 Total users: ${users.length}\n`);

    let healthy = 0;
    let issues = 0;

    for (const user of users) {
        const label = `${user.sender_name} <${user.sender_email}>`;
        const problems: string[] = [];

        // ── Check key_blob ──
        if (user.key_blob) {
            const decrypted = unwrapKey(user.key_blob);
            if (decrypted) {
                // Key looks valid — check it's a reasonable base64url string
                if (decrypted.length < 10) {
                    problems.push(`⚠️  Decrypted key seems too short (${decrypted.length} chars)`);
                }
            } else {
                problems.push('❌ key_blob FAILED to decrypt with current server key');
            }
        } else {
            problems.push('⚠️  No key_blob stored (notes may be unencrypted)');
        }

        // ── Check schedule ──
        if (user.scheduled_for) {
            const scheduledDate = new Date(user.scheduled_for);
            const now = new Date();
            if (scheduledDate < now) {
                problems.push(`⚠️  Scheduled date is in the PAST: ${user.scheduled_for} (is_sent: ${user.is_sent})`);
            } else {
                console.log(`   📅 Scheduled for: ${user.scheduled_for}`);
            }
        }

        // ── Check appreciations ──
        const { data: appreciations, error: appError } = await supabase
            .from('appreciations')
            .select('id, content')
            .eq('user_id', user.id);

        if (appError) {
            problems.push(`❌ Failed to fetch appreciations: ${appError.message}`);
        } else {
            const appCount = appreciations?.length || 0;
            if (appCount === 0) {
                problems.push('ℹ️  No appreciations written yet');
            } else {
                // Check if content looks like encrypted data (iv:ciphertext format)
                let encrypted = 0;
                let plaintext = 0;
                for (const app of appreciations!) {
                    if (app.content.includes(':') && app.content.length > 30) {
                        encrypted++;
                    } else {
                        plaintext++;
                    }
                }
                console.log(`   📝 ${appCount} appreciation(s): ${encrypted} encrypted, ${plaintext} plaintext`);
            }
        }

        // ── Check return messages ──
        const { data: returns, error: retError } = await supabase
            .from('return_messages')
            .select('id')
            .eq('user_id', user.id);

        if (!retError && returns && returns.length > 0) {
            console.log(`   💌 ${returns.length} return message(s)`);
        }

        // ── Report ──
        if (problems.length === 0) {
            console.log(`✅ ${label} — healthy`);
            healthy++;
        } else {
            console.log(`⚠️  ${label}:`);
            for (const p of problems) {
                console.log(`      ${p}`);
            }
            issues++;
        }

        console.log(`   🆔 ID: ${user.id}`);
        console.log(`   💕 Lover: ${user.lover_name} <${user.lover_email}>`);
        console.log(`   📨 Sent: ${user.is_sent ? 'Yes' : 'No'}`);
        console.log('');
    }

    console.log('============================');
    console.log(`📊 Summary:`);
    console.log(`   ✅ Healthy: ${healthy}`);
    console.log(`   ⚠️  Issues:  ${issues}`);
    console.log(`   📦 Total:   ${users.length}`);

    if (issues === 0) {
        console.log('\n🎉 All data looks good! Safe to proceed.');
    } else {
        console.log('\n⚠️  Some issues found. Review the output above.');
    }
}

verify().catch(console.error);
