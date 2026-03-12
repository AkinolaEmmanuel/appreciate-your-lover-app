import { useRef } from 'react';
import { toast } from 'sonner';

interface UseImageUploadOptions {
    maxSizeMB?: number;
    allowedTypes?: string[];
}

export function useImageUpload({
    maxSizeMB = 5,
    allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
}: UseImageUploadOptions = {}) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageSelect = (
        e: React.ChangeEvent<HTMLInputElement>,
        onSuccess: (file: File, preview: string) => void
    ) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!allowedTypes.includes(file.type)) {
            toast.error(`Only ${allowedTypes.map(t => t.split('/')[1]).join(', ')} images are allowed`);
            return;
        }

        if (file.size > maxSizeMB * 1024 * 1024) {
            toast.error(`File is too large. Maximum size is ${maxSizeMB}MB.`);
            return;
        }

        const reader = new FileReader();
        reader.onload = (ev) => onSuccess(file, ev.target?.result as string);
        reader.readAsDataURL(file);
    };

    const clearImage = (onClear: () => void) => {
        onClear();
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const triggerUpload = () => fileInputRef.current?.click();

    return {
        fileInputRef,
        handleImageSelect,
        clearImage,
        triggerUpload
    };
}
