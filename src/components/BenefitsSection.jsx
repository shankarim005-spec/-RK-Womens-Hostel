import React from 'react';
import { hostelConfig } from '../data/hostelData';
import { Bed, Utensils, Wifi, Users, ArrowRight } from 'lucide-react';

const iconMap = {
  Bed,
  Utensils,
  Wifi,
  Users,
};

export default function BenefitsSection() {
  const whatsappGeneralUrl = `https://wa.me/${hostelConfig.contact.whatsappNumber}?text=Hi%2C%20I%20would%20like%20to%20enquire%20about%20staying%20at%20RK%20Women's%20Hostel%2C%20Poonamallee.`;

  return (
    <section id="benefits" className="py-16 sm:py-24 bg-[#512B1B] text-[#FFF9F2] relative overflow-hidden border-b border-[#3B1F14]">
      
      {/* Background Soft Coffee Gradient with Ambient Breathing Motion */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#3B1F14]/50 blur-3xl rounded-full pointer-events-none animate-gentle-breathe" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Column: Heading & CTA */}
          <div className="lg:col-span-4 space-y-6 text-left">
            <div data-reveal className="reveal-init stagger-1 text-xs font-bold tracking-widest text-[#E8B66B] uppercase">
              Our Benefits
            </div>

            <h2 data-reveal className="reveal-init reveal-heading stagger-2 font-serif-display text-3xl sm:text-4xl font-bold text-[#FFF9F2] tracking-tight leading-[1.18]">
              Comfort and Convenience in One Place
            </h2>

            <p data-reveal className="reveal-init reveal-paragraph stagger-3 text-sm text-[#FFF9F2]/85 leading-relaxed font-normal">
              A peaceful and homely environment with the facilities you need for a comfortable stay in Poonamallee.
            </p>

            <div data-reveal className="reveal-init stagger-4 pt-2">
              <a
                href={whatsappGeneralUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold text-[#321B15] bg-[#F6CF91] hover:bg-[#E8B66B] shadow-lg shadow-[#F6CF91]/20 btn-interactive cursor-pointer"
              >
                <span>Enquire Now</span>
                <ArrowRight className="w-4 h-4 text-[#321B15]" />
              </a>
            </div>
          </div>

          {/* Center Column: Large Bedroom Image */}
          <div data-reveal className="reveal-init reveal-image stagger-3 lg:col-span-4">
            <div className="rounded-3xl overflow-hidden shadow-2xl border-2 border-[#B98A63]/50 bg-[#3B1F14] group">
              <img 
                src="https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80" 
                alt="Well-furnished room at RK Women's Hostel" 
                className="w-full h-[320px] sm:h-[360px] object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
          </div>

          {/* Right Column: 2x2 Grid of Benefit Cards */}
          <div className="lg:col-span-4">
            <div className="grid grid-cols-2 gap-3.5">
              {hostelConfig.benefits.map((item, idx) => {
                const IconComponent = iconMap[item.icon] || Bed;
                const staggerClass = `stagger-${idx + 4}`;

                return (
                  <div 
                    key={idx}
                    data-reveal
                    className={`reveal-init reveal-card ${staggerClass} p-5 rounded-2xl bg-[#3B1F14] border border-[#B98A63]/30 hover:border-[#F6CF91]/60 card-lift flex flex-col items-center text-center justify-center min-h-[140px] shadow-sm group`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#512B1B] text-[#F6CF91] border border-[#B98A63]/30 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                      <IconComponent className="w-5 h-5 text-[#F6CF91]" />
                    </div>
                    <div className="text-xs font-bold text-[#FFF9F2] leading-snug">
                      {item.title}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
