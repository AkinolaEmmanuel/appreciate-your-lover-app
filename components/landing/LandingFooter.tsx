'use client';

interface LandingFooterProps {
  slidesCount: number;
  currentSlide: number;
  onSlideChange: (index: number) => void;
  activeColor: string;
}

export function LandingFooter({ slidesCount, currentSlide, onSlideChange, activeColor }: LandingFooterProps) {
  return (
    <footer className="w-full">
      <div className="max-w-6xl mx-auto flex flex-col items-center gap-8">
        <div className="flex items-center justify-center gap-4">
          {Array.from({ length: slidesCount }).map((_, index) => (
            <button
              key={index}
              onClick={() => onSlideChange(index)}
              className={`h-1.5 rounded-full cursor-pointer transition-all duration-700 shadow-md ${index === currentSlide ? 'w-16' : 'w-6 bg-white/10 hover:bg-white/20'}`}
              style={{ backgroundColor: index === currentSlide ? activeColor : '' }}
            />
          ))}
        </div>
        
        <p className="my-3 text-xs text-white tracking-[0.4em] select-none text-center">
            Built by <a className='underline' href="https://akinolaemmanuel.netlify.app" target="_blank" rel="noopener noreferrer">Emmanuel Akinola</a>
        </p>
      </div>
    </footer>
  );
}
