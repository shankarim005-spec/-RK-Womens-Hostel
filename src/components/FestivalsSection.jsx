import React, { useState, useEffect } from 'react';
import { hostelConfig } from '../data/hostelData';
import { Calendar, Heart, Sparkles } from 'lucide-react';

export default function FestivalsSection() {
  const festivals = hostelConfig.festivals;
  // Extended array with 1 clone of the first slide at the end for seamless infinite right-to-left loop
  const extendedFestivals = [...festivals, festivals[0]];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [animKey, setAnimKey] = useState(0);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  // Listen to reduced motion changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      const handler = (e) => setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, []);

  // Continuous Automatic 3-Second Loop
  useEffect(() => {
    if (prefersReducedMotion) return;

    const timer = setInterval(() => {
      setIsTransitioning(true);
      setCurrentIndex((prev) => prev + 1);
    }, 3000);

    return () => clearInterval(timer);
  }, [festivals.length, prefersReducedMotion, animKey]);

  // When transition to the cloned slide (index 4) completes, silently reset to index 0
  const handleTransitionEnd = (e) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;

    if (currentIndex >= festivals.length) {
      setIsTransitioning(false);
      setCurrentIndex(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsTransitioning(true);
        });
      });
    }
  };

  // Fallback safety timeout for silent loop reset
  useEffect(() => {
    if (currentIndex >= festivals.length) {
      const resetTimeout = setTimeout(() => {
        setIsTransitioning(false);
        setCurrentIndex(0);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIsTransitioning(true);
          });
        });
      }, 1000);
      return () => clearTimeout(resetTimeout);
    }
  }, [currentIndex, festivals.length]);

  const handleSelectSlide = (targetIndex) => {
    setIsTransitioning(true);
    setCurrentIndex(targetIndex);
    setAnimKey((prev) => prev + 1);
  };

  const activeDisplayIndex = currentIndex % festivals.length;

  // Specific celebratory highlights for each festival
  const celebrationDetails = [
    {
      label: "Traditional Tamil Harvest",
      category: "Heritage Festival",
      highlights: ["Traditional Sweet Pongal", "Rangoli & Kolam Designs", "Joyful Festive Dining"],
    },
    {
      label: "Auspicious Autumn Prayers",
      category: "Divine Blessings",
      highlights: ["Saraswathi & Ayudha Pooja Prayers", "Pori, Kadalai & Sweets Sharing", "Hostel-Wide Evening Lighting"],
    },
    {
      label: "Kerala Harvest & Pookkalam",
      category: "Floral Splendor",
      highlights: ["Handmade Floral Pookkalam", "Traditional Feast Dishes", "Community Photo Sessions"],
    },
    {
      label: "Honoring Womanhood",
      category: "Annual Celebration",
      highlights: ["Music, Laughter & Joy", "Celebration Gifts & Games", "Special Homestyle Dinner"],
    },
  ];

  return (
    <section 
      id="celebrations" 
      className="pt-10 sm:pt-14 lg:pt-16 pb-6 sm:pb-8 lg:pb-8 bg-[#FAF1E6] border-b border-[#EADBCE] relative overflow-hidden selection:bg-[#8B3E18] selection:text-[#FFF9F2]"
      aria-roledescription="carousel"
      aria-label="Hostel Celebrations Carousel"
    >
      {/* Anchor alias for backwards compatibility */}
      <div id="festivals" className="absolute -top-24 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading matching website theme */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div data-reveal className="reveal-init stagger-1 flex items-center justify-center gap-2 mb-2">
            <span className="h-[1px] w-10 bg-[#B98A63]/60" />
            <span className="text-xs font-bold tracking-widest text-[#8B3E18] uppercase">
              Hostel Community & Culture
            </span>
            <span className="h-[1px] w-10 bg-[#B98A63]/60" />
          </div>
          <h2 data-reveal className="reveal-init reveal-heading stagger-2 font-serif-display text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#321B15] tracking-tight">
            Celebrations at RK Women's Hostel
          </h2>
          <p data-reveal className="reveal-init reveal-paragraph stagger-3 mt-2.5 text-xs sm:text-sm text-[#76665D] max-w-xl mx-auto leading-relaxed">
            From festive feasts to cultural milestones, experience the warmth, sisterhood, and cherished moments that make hostel life feel like home.
          </p>
        </div>

        {/* Continuous Seamless Automatic Celebration Carousel (3-Second Loop) */}
        <div data-reveal className="reveal-init reveal-card stagger-4 bg-[#FFFDFB] rounded-3xl border border-[#EADBCE] shadow-md p-6 sm:p-8 lg:p-10 relative overflow-hidden transition-all duration-500">
          
          {/* Subtle Ambient Background Accents */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#F3E5D5]/50 blur-3xl rounded-full pointer-events-none animate-gentle-breathe" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#E8B66B]/15 blur-3xl rounded-full pointer-events-none animate-gentle-breathe stagger-3" />

          {/* Responsive Split-Layout Slide Content */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Side: Large Celebration Image Track (Slides Smoothly from Right to Left) */}
            <div className="lg:col-span-6 relative">
              <div className="relative h-[300px] sm:h-[380px] lg:h-[430px] w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg border-2 border-[#EADBCE] bg-[#F3E5D5] group">
                <div 
                  className="flex h-full w-full"
                  onTransitionEnd={handleTransitionEnd}
                  style={{
                    transform: `translateX(-${currentIndex * 100}%)`,
                    transition: isTransitioning 
                      ? (prefersReducedMotion ? 'none' : 'transform 950ms cubic-bezier(0.25, 1, 0.35, 1)') 
                      : 'none',
                    willChange: 'transform'
                  }}
                >
                  {extendedFestivals.map((fest, idx) => {
                    const slideNum = (idx % festivals.length) + 1;
                    return (
                      <div key={idx} className="w-full h-full shrink-0 flex-none relative">
                        <img
                          src={fest.image}
                          alt={`${fest.title} at RK Women's Hostel`}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                        
                        {/* Floating Gradient Overlay at the bottom */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#3B1F14]/70 via-transparent to-transparent pointer-events-none" />

                        {/* Floating Date Badge on Image */}
                        <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#3B1F14]/90 text-[#FFF9F2] text-xs font-semibold border border-[#B98A63]/40 shadow-md backdrop-blur-xs select-none">
                          <Calendar className="w-3.5 h-3.5 text-[#F6CF91] shrink-0" />
                          <span>{fest.timing}</span>
                        </div>

                        {/* Floating Slide Counter Badge */}
                        <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B3E18] text-[#FFF9F2] text-[11px] font-bold tracking-wider uppercase shadow-md select-none">
                          <span>0{slideNum}</span>
                          <span className="opacity-60">/</span>
                          <span className="opacity-80">0{festivals.length}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Side: Synchronized Text Track & Fixed Progress Indicators */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-5 h-full">
              
              {/* Sliding Text Track Window (Moves in perfect lockstep with the image track) */}
              <div className="overflow-hidden w-full">
                <div 
                  className="flex w-full"
                  style={{
                    transform: `translateX(-${currentIndex * 100}%)`,
                    transition: isTransitioning 
                      ? (prefersReducedMotion ? 'none' : 'transform 950ms cubic-bezier(0.25, 1, 0.35, 1)') 
                      : 'none',
                    willChange: 'transform'
                  }}
                >
                  {extendedFestivals.map((fest, idx) => {
                    const details = celebrationDetails[idx % festivals.length];
                    return (
                      <div key={idx} className="w-full shrink-0 flex-none space-y-5 pr-1">
                        {/* Category Row */}
                        <div className="flex items-center gap-3">
                          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3E5D5] text-[#8B3E18] border border-[#B98A63]/30 text-xs font-bold uppercase tracking-wider">
                            <Sparkles className="w-3 h-3 text-[#8B3E18]" />
                            <span>{details.category}</span>
                          </div>
                        </div>

                        {/* Celebration Title */}
                        <div>
                          <h3 className="font-serif-display text-2xl sm:text-3xl lg:text-[34px] font-bold text-[#321B15] leading-tight tracking-tight">
                            {fest.title}
                          </h3>

                          {/* Timing with Accent Tag */}
                          <div className="mt-2.5 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#8B3E18]">
                            <Calendar className="w-4 h-4 text-[#8B3E18] shrink-0" />
                            <span>Celebrated {fest.timing}</span>
                            <span className="inline-block w-1 h-1 rounded-full bg-[#B98A63]" />
                            <span className="text-[#76665D] font-normal">{details.label}</span>
                          </div>
                        </div>

                        {/* Description */}
                        <p className="text-sm sm:text-base text-[#76665D] leading-relaxed font-normal">
                          {fest.description}
                        </p>

                        {/* 3 Festive Highlights Badges */}
                        <div className="pt-2">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#321B15] mb-2.5 flex items-center gap-1.5">
                            <Heart className="w-3.5 h-3.5 text-[#8B3E18] fill-[#8B3E18]/15" />
                            <span>Festive Highlights</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {details.highlights.map((item, i) => (
                              <span 
                                key={i}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F2] text-[#321B15] border border-[#EADBCE] text-xs font-medium shadow-2xs transition-transform duration-200 hover:scale-102"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-[#8B3E18]" />
                                <span>{item}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Progress Indicators: Compact, slim bars with subtle spacing */}
              <div className="pt-2.5 sm:pt-3 border-t border-[#EADBCE]">
                <div className="text-[13.5px] sm:text-sm text-[#76665D] mb-1.5 font-medium">
                  <span>Celebration {activeDisplayIndex + 1} of {festivals.length}</span>
                </div>

                <div className="grid grid-cols-4 gap-1.5 sm:gap-2 max-w-[280px]">
                  {festivals.map((fest, idx) => {
                    const isActive = idx === activeDisplayIndex;
                    const isPassed = idx < activeDisplayIndex;

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectSlide(idx)}
                        aria-label={`Go to slide ${idx + 1}: ${fest.title}`}
                        className="group relative h-[7px] rounded-full bg-[#EADBCE]/70 overflow-hidden cursor-pointer transition-all focus:outline-none focus:ring-2 focus:ring-[#8B3E18]"
                      >
                        {isActive && (
                          <div
                            key={`${activeDisplayIndex}-${animKey}`}
                            className={`h-full bg-gradient-to-r from-[#8B3E18] to-[#512B1B] rounded-full ${
                              prefersReducedMotion ? 'w-full' : 'animate-carousel-3s'
                            }`}
                          />
                        )}
                        {isPassed && (
                          <div className="h-full w-full bg-[#8B3E18] rounded-full opacity-80" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
