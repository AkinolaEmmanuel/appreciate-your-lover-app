/**
 * ONE-TIME MIGRATION SCRIPT
 * 
 * Migrates existing key_blob values from the old salt ('salt') 
 * derivation to the new salt (SHA-256 derived from master key).
 * 
 * Run with: npx tsx scripts/migrate-keys.ts
 * 
 * IMPORTANT: Run this ONCE after deploying the new server-utils.ts.
 * It's idempotent — if a key already uses the new format (i.e. decrypts 
 * with the new key), it will be skipped.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

// ─── Load .env manually (no dotenv dependency needed) ─────────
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
        // Remove surrounding quotes if present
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
    console.error('❌ Missing required environment variables.');
    console.error('   Need: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SERVER_MASTER_KEY');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
});

// ─── Old key derivation (hardcoded 'salt') ────────────────────
const OLD_KEY = crypto.scryptSync(SERVER_MASTER_KEY, 'salt', 32);

// ─── New key derivation (SHA-256 derived salt) ────────────────
const NEW_SALT = crypto.createHash('sha256')
    .update(`${SERVER_MASTER_KEY}:keywrap:salt`)
    .digest()
    .subarray(0, 16);
const NEW_KEY = crypto.scryptSync(SERVER_MASTER_KEY, NEW_SALT, 32);

// ─── Crypto helpers ───────────────────────────────────────────
function decrypt(wrappedKey: string, masterKey: Buffer): string | null {
    try {
        const parts = wrappedKey.split(':');
        if (parts.length !== 3) return null;

        const [ivHex, authTagHex, encryptedHex] = parts;
        const decipher = crypto.createDecipheriv(
            'aes-256-gcm',
            masterKey,
            Buffer.from(ivHex, 'hex')
        );
        decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));

        let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    } catch {
        return null;
    }
}

function encrypt(data: string, masterKey: Buffer): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', masterKey, iv);

    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');

    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

// ─── Main migration ──────────────────────────────────────────
async function migrate() {
    console.log('🔑 Key Migration Script');
    console.log('========================\n');

    // Fetch all users with key_blob
    const { data: users, error } = await supabase
        .from('users')
        .select('id, sender_name, sender_email, key_blob')
        .not('key_blob', 'is', null);

    if (error) {
        console.error('❌ Failed to fetch users:', error.message);
        process.exit(1);
    }

    if (!users || users.length === 0) {
        console.log('✅ No users with key_blob found. Nothing to migrate.');
        return;
    }

    console.log(`Found ${users.length} user(s) with key_blob.\n`);

    let migrated = 0;
    let skipped = 0;
    let failed = 0;

    for (const user of users) {
        const label = `${user.sender_name} (${user.sender_email})`;

        // Step 1: Try decrypting with NEW key first (already migrated?)
        const alreadyNew = decrypt(user.key_blob, NEW_KEY);
        if (alreadyNew) {
            console.log(`⏭️  ${label} — already using new format, skipping.`);
            skipped++;
            continue;
        }

        // Step 2: Try decrypting with OLD key
        const plaintext = decrypt(user.key_blob, OLD_KEY);
        if (!plaintext) {
            console.error(`❌ ${label} — failed to decrypt with BOTH old and new keys. Manual fix needed.`);
            failed++;
            continue;
        }

        // Step 3: Re-encrypt with NEW key
        const newBlob = encrypt(plaintext, NEW_KEY);

        // Step 4: Verify the new blob decrypts correctly
        const verify = decrypt(newBlob, NEW_KEY);
        if (verify !== plaintext) {
            console.error(`❌ ${label} — re-encryption verification failed!`);
            failed++;
            continue;
        }

        // Step 5: Update in database
        const { error: updateError } = await supabase
            .from('users')
            .update({ key_blob: newBlob })
            .eq('id', user.id);

        if (updateError) {
            console.error(`❌ ${label} — DB update failed: ${updateError.message}`);
            failed++;
            continue;
        }

        console.log(`✅ ${label} — migrated successfully.`);
        migrated++;
    }

    console.log('\n========================');
    console.log(`📊 Results:`);
    console.log(`   ✅ Migrated: ${migrated}`);
    console.log(`   ⏭️  Skipped:  ${skipped}`);
    console.log(`   ❌ Failed:   ${failed}`);
    console.log(`   📦 Total:    ${users.length}`);

    if (failed > 0) {
        console.log('\n⚠️  Some keys failed to migrate. Those users will need to re-register.');
    }
}

migrate().catch(console.error);
