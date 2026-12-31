
export interface User {
    id: string;
    sender_name: string;
    sender_email: string;
    lover_name: string;
    lover_email: string;
    photo_url: string | null;
    scheduled_for: string | null;
    is_sent: boolean;
    key_blob: string | null;
    created_at: string;
}

/** The parts of a record that are safe to send to the browser. */
export type NoteParties = Pick<User, 'id' | 'sender_name' | 'lover_name'>;

export interface Appreciation {
    id: string;
    user_id: string;
    content: string;
    rating: number;
    category: string | null;
    image_url: string | null;
    created_at: string;
}

export interface ReturnMessage extends Appreciation {}

export interface ActionResult<T = any> {
    success: boolean;
    data?: T;
    error?: string;
}
