'use client';

import { useState, useEffect } from 'react';
import { Heart, Users, Home as HomeIcon, Smile, Flame, User } from 'lucide-react';
import { LandingHeader } from '@/components/landing/LandingHeader';
import { LandingBackground } from '@/components/landing/LandingBackground';
import { LandingHero } from '@/components/landing/LandingHero';
import { LandingFooter } from '@/components/landing/LandingFooter';

const SLIDES = [
  {
    id: 'lovers',
    title: 'For Lovers',
    header: "Communicate Your Love to your Partner",
    description: 'Keep the spark alive with private, encrypted notes of appreciation and love.',
    image: '/images/lovers.webp',
    icon: <Heart size={18} />,
    color: '#EC4899', // pink-500
    link: '/lovers'
  },
  {
    id: 'organizations',
    title: 'For Organizations',
    header: "Receive Appraisals for your staff and leaders",
    description: 'Boost employee morale and foster a culture of gratitude in your workplace.',
    image: '/images/organizations.webp',
    icon: <Users size={18} />,
    color: '#3B82F6', // blue-500
    link: '/organizations'
  },
  {
    id: 'family',
    title: 'For Family',
    header: "Appreciate your Family and Express your Love",
    description: 'Send meaningful appreciation messages and build a lasting catalogue of family love.',
    image: '/images/parents.webp',
    icon: <HomeIcon size={18} />,
    color: '#10B981', // emerald-500
    link: '#'
  },
  {
    id: 'friends',
    title: 'For Friends',
    header: "Share Appreciation with your Friends",
    description: 'Send meaningful tokens of gratitude and build a shared catalogue of joy.',
    image: '/images/friends.webp',
    icon: <Smile size={18} />,
    color: '#8B5CF6', // violet-500
    link: '#'
  },
  {
    id: 'bereavement',
    title: 'For Bereavement',
    header: "Send comfort and build tribute catalogues",
    description: 'Send comfort and build a lasting tribute catalogue for those we love.',
    image: '/images/bereavement_appreciation.webp',
    icon: <Flame size={18} />,
    color: '#94A3B8', // slate-400
    link: '#'
  },
  {
    id: 'personal',
    title: 'Personal',
    header: "Build a catalogue of self-appreciation",
    description: 'Build a private catalogue of self-appreciation and personal milestones.',
    image: '/images/personal_appreciation.webp',
    icon: <User size={18} />,
    color: '#FBBF24', // amber-400
    link: '#'
  }
];

export default function MainLanding() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full min-h-screen 2xl:max-h-full bg-black text-white overflow-hidden font-montserrat flex flex-col">
      <LandingBackground currentImage={SLIDES[currentSlide].image} />
      
      <div className="relative z-20 flex-1 flex flex-col">
        <LandingHeader />
        <LandingHero 
          currentSlide={SLIDES[currentSlide]} 
          onNext={() => setCurrentSlide((prev) => (prev + 1) % SLIDES.length)}
          onPrev={() => setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
        />
        <LandingFooter 
          slidesCount={SLIDES.length} 
          currentSlide={currentSlide} 
          onSlideChange={setCurrentSlide}
          activeColor={SLIDES[currentSlide].color}
        />
      </div>
    </div>
  );
}
