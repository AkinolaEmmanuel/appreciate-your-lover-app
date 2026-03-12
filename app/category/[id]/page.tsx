'use client';

import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ChevronLeft, ArrowRight, Heart, Users, Home, Smile, Flame, User, Shield, Zap, Target, Sparkles } from 'lucide-react';
import Link from 'next/link';

const CATEGORY_DATA = {
  lovers: {
    title: 'For Lovers',
    description: 'Keep the spark alive with private, encrypted notes of appreciation and love.',
    longDescription: 'Our flagship experience designed for deep connection. Share your most intimate thoughts in a secure, digital vault. Whether it is an anniversary, a special occasion, or just a Tuesday, your partner deserves to know they are loved.',
    image: '/images/lovers.webp',
    icon: <Heart size={32} />,
    color: '#EC4899',
    features: [
      { icon: <Shield size={20} />, text: 'End-to-End Encryption' },
      { icon: <Heart size={20} />, text: 'Secret Key Unlocking' },
      { icon: <ArrowRight size={20} />, text: 'Valentine Transition' }
    ]
  },
  organizations: {
    title: 'Organizations',
    description: 'Boost employee morale and foster a culture of gratitude in your workplace.',
    longDescription: 'High-performing teams are built on recognition. Standardize how your people are appreciated, and watch engagement soar. A simple note of thanks can be the difference between a job and a career.',
    image: '/images/organizations.webp',
    icon: <Users size={32} />,
    color: '#3B82F6',
    features: [
      { icon: <Target size={20} />, text: 'Team Engagement' },
      { icon: <Users size={20} />, text: 'Culture Building' },
      { icon: <Zap size={20} />, text: 'Real-time Recognition' }
    ]
  },
  family: {
    title: 'For Family',
    description: 'Send meaningful appreciation messages and build a lasting catalogue of family love.',
    longDescription: 'The heart of the home is gratitude. Express your deepest thanks to parents, siblings, or children through direct messaging. Build a living library of positive affirmations that your family can revisit whenever they need a reminder of how much they are valued.',
    image: '/images/parents.webp',
    icon: <Home size={32} />,
    color: '#10B981',
    features: [
      { icon: <Heart size={20} />, text: 'Gratitude Messaging' },
      { icon: <Users size={20} />, text: 'Family Love Catalogue' },
      { icon: <Sparkles size={20} />, text: 'Positive Affirmations' }
    ]
  },
  friends: {
    title: 'For Friends',
    description: 'Send meaningful tokens of gratitude and build a shared catalogue of joy.',
    longDescription: 'Good friends are the family we choose. In a world of fleeting digital interactions, send your friends something that lasts. Build a shared catalogue of appreciation that serves as a testament to the strength and history of your bond.',
    image: '/images/friends.webp',
    icon: <Smile size={32} />,
    color: '#8B5CF6',
    features: [
      { icon: <Users size={20} />, text: 'Friendship Tokens' },
      { icon: <Smile size={20} />, text: 'Joyful Messaging' },
      { icon: <Heart size={20} />, text: 'Bond Catalogue' }
    ]
  },
  bereavement: {
    title: 'Bereavement',
    description: 'Send comfort and build a lasting tribute catalogue for those we love.',
    longDescription: 'A sacred space for those who are no longer with us. Send messages of comfort and share precious memories to build a collective tribute catalogue that celebrates a life well-lived and offers healing to the living.',
    image: '/images/bereavement_appreciation.webp',
    icon: <Flame size={32} />,
    color: '#94A3B8',
    features: [
      { icon: <Flame size={20} />, text: 'Tribute Messaging' },
      { icon: <Users size={20} />, text: 'Memory Catalogue' },
      { icon: <Heart size={20} />, text: 'Collective Healing' }
    ]
  },
  personal: {
    title: 'Personal',
    description: 'Build a private catalogue of self-appreciation and personal milestones.',
    longDescription: 'The most important relationship you have is with yourself. Build a private catalogue of personal affirmations, achievements, and self-appreciation. A living record of your growth that you can return to whenever you need to reconnect with your worth and progress.',
    image: '/images/personal_appreciation.webp',
    icon: <User size={32} />,
    color: '#FBBF24',
    features: [
      { icon: <Target size={20} />, text: 'Growth Catalogue' },
      { icon: <User size={20} />, text: 'Self-Appreciation' },
      { icon: <Zap size={20} />, text: 'Milestone Archive' }
    ]
  }
};

export default function CategoryPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const data = CATEGORY_DATA[id as keyof typeof CATEGORY_DATA];

  if (!data) return null;

  return (
    <div className="min-h-screen bg-black text-white font-montserrat">
      {/* Background Image Container */}
      <div className="fixed inset-0 z-0">
        <motion.div 
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.4 }}
          className="w-full h-full bg-cover bg-center"
          style={{ backgroundImage: `url(${data.image})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
      </div>

      <main className="relative z-10 max-w-5xl mx-auto px-8 md:px-12 lg:px-16 pt-32 pb-20 min-h-screen flex flex-col justify-center">
        {/* Navigation */}
        <button 
          onClick={() => router.back()}
          className="absolute top-12 left-8 md:left-12 flex items-center gap-2 text-white/50 hover:text-white transition-all uppercase tracking-[0.2em] text-[10px] font-black group"
        >
          <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </button>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div 
            className="inline-flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] mb-8 px-8 py-3 rounded-full bg-white/5 backdrop-blur-xl border border-white/10"
            style={{ color: data.color, borderColor: `${data.color}33` }}
          >
            {data.icon}
            <span>{data.title}</span>
          </div>

          <h1 className="text-6xl md:text-8xl font-black mb-8 tracking-tighter uppercase leading-[0.9]">
            {data.title} <br />
            <span className="text-white/20">Experience</span>
          </h1>

          <p className="text-xl md:text-2xl text-white/60 leading-relaxed mb-12 max-w-2xl font-medium">
            {data.longDescription}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {data.features.map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + (i * 0.1) }}
                className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-3xl"
              >
                <div className="mb-4" style={{ color: data.color }}>{feature.icon}</div>
                <p className="text-xs font-black uppercase tracking-widest text-white/70">{feature.text}</p>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <Link 
              href={id === 'lovers' ? '/lovers' : '#'}
              className="w-full sm:w-auto px-12 py-6 rounded-full text-white text-lg font-black transition-all hover:scale-105 active:scale-95 shadow-2xl tracking-[0.1em] uppercase overflow-hidden relative group text-center"
              style={{ backgroundColor: data.color }}
            >
              <span className="relative z-10">Get Started</span>
              <div className="absolute inset-0 bg-black/10 translate-y-full group-hover:translate-y-0 transition-transform" />
            </Link>
            
            <button 
              onClick={() => router.back()}
              className="w-full sm:w-auto px-12 py-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white text-lg font-medium backdrop-blur-md transition-all tracking-[0.1em]"
            >
              Explore Others
            </button>
          </div>
        </motion.div>
      </main>

      {/* Decorative Elements 
      <div className="fixed bottom-12 right-12 z-10 opacity-20 pointer-events-none">
        <Sparkles size={64} />
      </div>
      */}
    </div>
  );
}
