import { useState } from 'react';

export function useClipboard(timeout = 2000) {
    const [copied, setCopied] = useState(false);

    const copy = async (text: string) => {
        if (typeof navigator === 'undefined' || !navigator.clipboard) {
            console.warn('Clipboard not supported');
            return;
        }
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), timeout);
        } catch (error) {
            console.error('Copy failed', error);
        }
    };

    return { copied, copy };
}
