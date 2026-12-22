import React from 'react';
import { hostelConfig } from '../data/hostelData';
import hostelBuildingImg from '../assets/rk-hostel-building.jpg';
import { 
  Bed, 
  Utensils, 
  Wifi, 
  ShieldCheck, 
  MapPin, 
  ArrowRight 
} from 'lucide-react';

export default function Hero() {
  const scrollTo = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const navOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="home" className="relative bg-[#3B1F14] text-[#FFF9F2] pt-10 pb-16 lg:pt-16 lg:pb-20 overflow-hidden">
      
      {/* Subtle Coffee Brown Ambient Gradient Shapes with Gentle Breathing Motion */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-[#512B1B]/40 blur-3xl rounded-full pointer-events-none animate-gentle-breathe" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-[#512B1B]/50 blur-3xl rounded-full pointer-events-none animate-gentle-breathe stagger-4" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Main Grid: Headline + Real Hostel Building Image */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center mb-12 lg:mb-16">
          
          {/* Left Column: Headlines & Call to Actions (Sequenced Entrance) */}
          <div className="lg:col-span-6 space-y-6 text-left">
            
            {/* Tag with Accent Line matching Reference Image - Step 1: Gentle fade-in */}
            <div data-reveal className="reveal-init stagger-1 flex items-center gap-3">
              <span className="text-[11px] sm:text-xs font-bold tracking-widest text-[#E8B66B] uppercase">
                Women's Accommodation in Poonamallee
              </span>
              <span className="h-[1px] w-14 bg-[#B98A63]/60"></span>
            </div>

            {/* Main Headline - Step 2 & 3: Multi-line sequential upward fade-in */}
            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[54px] font-bold text-[#FFF9F2] tracking-tight leading-[1.12]">
              <span data-reveal className="reveal-init reveal-heading stagger-2 block">
                A Comfortable Stay
              </span>
              <span data-reveal className="reveal-init reveal-heading stagger-3 block text-[#F6CF91] font-semibold">
                That Feels Like Home
              </span>
            </h1>

            {/* Subtitle - Step 4: After heading */}
            <p data-reveal className="reveal-init reveal-paragraph stagger-4 text-sm sm:text-base text-[#FFF9F2]/85 max-w-xl leading-relaxed font-normal">
              RK Women's Hostel in Poonamallee offers a clean, comfortable and homely accommodation for college students and working women.
            </p>

            {/* Action Button: Prominent Explore Rooms Pill - Step 5: After description */}
            <div data-reveal className="reveal-init stagger-5 pt-2 sm:pt-3">
              <button
                onClick={() => scrollTo('rooms')}
                className="group w-full sm:w-[320px] h-[68px] sm:h-[72px] inline-flex items-center justify-center gap-3.5 px-8 rounded-full text-lg sm:text-[19px] font-bold text-[#321B15] bg-[#F6CF91] hover:bg-[#FBE3B8] shadow-lg shadow-[#F6CF91]/20 hover:shadow-xl hover:shadow-[#F6CF91]/35 hover:-translate-y-1.5 active:scale-[0.98] transition-all duration-300 cursor-pointer"
              >
                <span>Explore Rooms</span>
                <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 text-[#321B15] group-hover:translate-x-2 transition-transform duration-300 shrink-0" />
              </button>
            </div>

          </div>

          {/* Right Column: Real RK Women's Hostel Building Photograph with Bronze Border & Subtle Scale Reveal */}
          <div data-reveal className="reveal-init reveal-image stagger-2 lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-[#B98A63]/50 hover:border-[#F6CF91] transition-all duration-500 bg-[#512B1B] group">
              <img 
                src={hostelBuildingImg} 
                alt="RK Women's Hostel Building Exterior and Entrance in Poonamallee" 
                className="w-full h-[360px] sm:h-[430px] object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#3B1F14]/50 via-transparent to-transparent pointer-events-none" />
              
              {/* Subtle ambient corner light */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#F6CF91]/15 blur-2xl rounded-full pointer-events-none" />
            </div>
          </div>

        </div>

        {/* Bottom Feature Badges & Location Pill matching Reference Image */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pt-4 border-t border-[#B98A63]/30">
          
          {/* 4 Feature Highlights - Sequenced reveal */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
            
            {/* Feature 1: Comfortable Rooms */}
            <div data-reveal className="reveal-init stagger-5 flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-full bg-[#512B1B] border border-[#B98A63]/40 group-hover:border-[#F6CF91] group-hover:scale-105 transition-all duration-300 flex items-center justify-center text-[#F6CF91] shrink-0">
                <Bed className="w-5 h-5 text-[#F6CF91]" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-[#FFF9F2]">Comfortable Rooms</div>
                <div className="text-[11px] text-[#E8B66B]/90">2, 3, 4 & 8 Sharing</div>
              </div>
            </div>

            {/* Feature 2: Homely Food */}
            <div data-reveal className="reveal-init stagger-6 flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-full bg-[#512B1B] border border-[#B98A63]/40 group-hover:border-[#F6CF91] group-hover:scale-105 transition-all duration-300 flex items-center justify-center text-[#F6CF91] shrink-0">
                <Utensils className="w-5 h-5 text-[#F6CF91]" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-[#FFF9F2]">Homely Food</div>
                <div className="text-[11px] text-[#E8B66B]/90">Breakfast, Lunch & Dinner</div>
              </div>
            </div>

            {/* Feature 3: Free Wi-Fi */}
            <div data-reveal className="reveal-init stagger-7 flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-full bg-[#512B1B] border border-[#B98A63]/40 group-hover:border-[#F6CF91] group-hover:scale-105 transition-all duration-300 flex items-center justify-center text-[#F6CF91] shrink-0">
                <Wifi className="w-5 h-5 text-[#F6CF91]" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-[#FFF9F2]">Free Wi-Fi</div>
                <div className="text-[11px] text-[#E8B66B]/90">Stay Connected</div>
              </div>
            </div>

            {/* Feature 4: Safe & Secure */}
            <div data-reveal className="reveal-init stagger-8 flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-full bg-[#512B1B] border border-[#B98A63]/40 group-hover:border-[#F6CF91] group-hover:scale-105 transition-all duration-300 flex items-center justify-center text-[#F6CF91] shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#F6CF91]" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-[#FFF9F2]">Safe & Secure</div>
                <div className="text-[11px] text-[#E8B66B]/90">For Women</div>
              </div>
            </div>

          </div>

          {/* Location Pill on Far Right matching Reference Image */}
          <a
            data-reveal
            href={hostelConfig.location.googleMapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="reveal-init stagger-8 shrink-0 inline-flex items-center gap-3 px-5 py-3 rounded-full bg-[#F6CF91] hover:bg-[#E8B66B] text-[#321B15] shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] transition-all group self-start lg:self-auto cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#3B1F14] text-[#F6CF91] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-[#F6CF91]" />
            </div>
            <div className="text-left text-xs leading-tight pr-1">
              <div className="font-bold text-[#321B15]">Poonamallee, Chennai</div>
              <div className="text-[11px] text-[#512B1B]">Near Mangalam Hospital</div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#321B15] group-hover:translate-x-1 transition-transform" />
          </a>

        </div>

      </div>

    </section>
  );
}
