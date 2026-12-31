'use client';

import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { createAppreciation } from '@/app/actions/appreciations';
import { uploadImage } from '@/app/actions/uploadImage';
import { SignInForm } from '@/components/auth/SignInForm';
import { AddAppreciationForm } from '@/components/dashboard/AddAppreciationForm';
import { ActionResult } from '@/lib/types';

interface ContributeViewProps {
  staffId: string;
  staffName: string;
  orgName: string;
  path: string;
}

/** What colleagues see: they can leave a note, but not read existing ones. */
export function ContributeView({ staffId, staffName, orgName, path }: ContributeViewProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSignIn, setShowSignIn] = useState(false);

  const handleAdd = async (data: { content: string; rating: number; category?: string; image?: File | null }): Promise<ActionResult> => {
    setIsSubmitting(true);
    try {
      let imageUrl: string | undefined;
      if (data.image) {
        const formData = new FormData();
        formData.append('file', data.image);
        formData.append('userId', staffId);
        const upload = await uploadImage(formData);
        if (!upload.success) return upload;
        imageUrl = upload.data;
      }
      return await createAppreciation({ userId: staffId, content: data.content, rating: data.rating, category: data.category, imageUrl });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white font-montserrat">
      <main className="max-w-3xl mx-auto px-6 py-12 md:py-16 space-y-10">
        <header className="text-center space-y-3">
          <Building2 size={32} className="text-blue-500 mx-auto" />
          <p className="text-white/50 text-sm font-bold">{orgName}</p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Appreciate {staffName}</h1>
          <p className="text-white/50">Only {staffName} can see the notes left here.</p>
        </header>

        <AddAppreciationForm
          userId={staffId}
          onAdd={handleAdd}
          isSubmitting={isSubmitting}
          primaryColor="#3B82F6"
        />

        <section className="max-w-md mx-auto text-center">
          {showSignIn ? (
            <SignInForm area="organizations" color="#3B82F6" next={path} />
          ) : (
            <button onClick={() => setShowSignIn(true)} className="text-white/60 hover:text-white text-sm font-bold underline">
              Are you {staffName}? Sign in to read your notes
            </button>
          )}
        </section>
      </main>
    </div>
  );
}
