import { supabase, User } from './supabase';
import { generateCoupleId, validateLoverData } from './generateCoupleId';

export interface CreateUserData {
    senderName: string;
    senderEmail: string;
    loverName: string;
    loverEmail: string;
    photoUrl?: string;
    scheduledFor?: Date;
}

export interface AuthResult {
    success: boolean;
    user?: User;
    coupleId?: string;
    error?: string;
}

/**
 * Creates a new user/couple entry in the database.
 * Generates a unique couple ID and stores all lover information.
 * 
 * @param data - The lover data to create the entry
 * @returns AuthResult with success status, user data, and couple ID
 */
export async function createCouple(data: CreateUserData): Promise<AuthResult> {
    // Validate input data
    const validation = validateLoverData({
        senderName: data.senderName,
        senderEmail: data.senderEmail,
        loverName: data.loverName,
        loverEmail: data.loverEmail,
    });

    if (!validation.isValid) {
        return { success: false, error: validation.error };
    }

    // Generate deterministic couple ID based on emails
    const coupleId = generateCoupleId(
        data.senderEmail,
        data.loverEmail
    );

    try {
        // Insert the new user into Supabase
        const { data: user, error } = await supabase
            .from('users')
            .insert({
                id: coupleId,
                sender_name: data.senderName.trim(),
                sender_email: data.senderEmail.toLowerCase().trim(),
                lover_name: data.loverName.trim(),
                lover_email: data.loverEmail.toLowerCase().trim(),
                photo_url: data.photoUrl || null,
                scheduled_for: data.scheduledFor?.toISOString() || null,
                is_sent: false,
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating couple:', error);
            return { success: false, error: 'Failed to create your love link. Please try again.' };
        }

        return { success: true, user, coupleId };
    } catch (error) {
        console.error('Unexpected error creating couple:', error);
        return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
}

/**
 * Authenticates a user by their email address.
 * Both the sender and the lover can log in using their respective emails.
 * 
 * @param email - The email address to authenticate with
 * @returns AuthResult with success status and user data if found
 */
export async function loginByEmail(email: string): Promise<AuthResult> {
    const normalizedEmail = email.toLowerCase().trim();

    if (!normalizedEmail) {
        return { success: false, error: 'Email is required' };
    }

    try {
        // Query for user where email matches either sender or lover email
        const { data: users, error } = await supabase
            .from('users')
            .select('*')
            .or(`sender_email.eq.${normalizedEmail},lover_email.eq.${normalizedEmail}`);

        if (error) {
            console.error('Error during login:', error);
            return { success: false, error: 'Login failed. Please try again.' };
        }

        if (!users || users.length === 0) {
            return { success: false, error: 'No account found with this email address.' };
        }

        // If multiple entries exist, return the most recent one
        const user = users.sort((a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )[0];

        return { success: true, user, coupleId: user.id };
    } catch (error) {
        console.error('Unexpected error during login:', error);
        return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
}

/**
 * Retrieves a user/couple by their unique couple ID.
 * 
 * @param coupleId - The unique couple ID
 * @returns AuthResult with success status and user data if found
 */
export async function getUserByCoupleId(coupleId: string): Promise<AuthResult> {
    if (!coupleId?.trim()) {
        return { success: false, error: 'Couple ID is required' };
    }

    try {
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', coupleId.trim())
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return { success: false, error: 'Love link not found.' };
            }
            console.error('Error fetching user:', error);
            return { success: false, error: 'Failed to retrieve data. Please try again.' };
        }

        return { success: true, user, coupleId: user.id };
    } catch (error) {
        console.error('Unexpected error fetching user:', error);
        return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
}

/**
 * Gets all users/couples associated with an email address.
 * Useful when a person has created multiple appreciation entries.
 * 
 * @param email - The email address to search for
 * @returns Array of users associated with the email
 */
export async function getAllCouplesByEmail(email: string): Promise<{
    success: boolean;
    users?: User[];
    error?: string;
}> {
    const normalizedEmail = email.toLowerCase().trim();

    if (!normalizedEmail) {
        return { success: false, error: 'Email is required' };
    }

    try {
        const { data: users, error } = await supabase
            .from('users')
            .select('*')
            .or(`sender_email.eq.${normalizedEmail},lover_email.eq.${normalizedEmail}`)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching couples:', error);
            return { success: false, error: 'Failed to retrieve data. Please try again.' };
        }

        return { success: true, users: users || [] };
    } catch (error) {
        console.error('Unexpected error fetching couples:', error);
        return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
}

/**
 * Checks if a user is the sender or the lover based on their email.
 * 
 * @param user - The user object
 * @param email - The email to check
 * @returns 'sender' | 'lover' | null
 */
export function getUserRole(user: User, email: string): 'sender' | 'lover' | null {
    const normalizedEmail = email.toLowerCase().trim();

    if (user.sender_email.toLowerCase() === normalizedEmail) {
        return 'sender';
    }
    if (user.lover_email.toLowerCase() === normalizedEmail) {
        return 'lover';
    }
    return null;
}
