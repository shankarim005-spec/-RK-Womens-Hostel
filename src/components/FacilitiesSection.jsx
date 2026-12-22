import React from 'react';
import { hostelConfig } from '../data/hostelData';
import { 
  Droplets, 
  Utensils, 
  ShieldCheck, 
  HeartHandshake, 
  Wifi, 
  Flame, 
  Sparkles, 
  Zap, 
  Shirt, 
  Lock, 
  DoorClosed, 
  CheckCircle 
} from 'lucide-react';

const iconMap = {
  Droplets,
  Utensils,
  ShieldCheck,
  HeartHandshake,
  Wifi,
  Flame,
  Sparkles,
  Zap,
  Shirt,
  Lock,
  DoorClosed,
};

export default function FacilitiesSection() {
  return (
    <section id="facilities" className="py-16 sm:py-24 bg-[#F3E5D5] border-b border-[#EADBCE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div data-reveal className="reveal-init stagger-1 text-xs font-bold tracking-widest text-[#8B3E18] uppercase mb-2">
            Campus Amenities
          </div>
          <h2 data-reveal className="reveal-init reveal-heading stagger-2 font-serif-display text-3xl sm:text-4xl font-bold text-[#321B15] tracking-tight">
            Facilities Provided for Residents
          </h2>
          <p data-reveal className="reveal-init reveal-paragraph stagger-3 mt-3 text-sm sm:text-base text-[#76665D]">
            Carefully maintained essential amenities to ensure day-to-day comfort, academic focus, hygiene, and security.
          </p>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {hostelConfig.facilities.map((facility, index) => {
            const IconComponent = iconMap[facility.icon] || CheckCircle;
            const staggerClass = `stagger-${(index % 4) + 1}`;

            return (
              <div 
                key={index}
                data-reveal
                className={`reveal-init reveal-card ${staggerClass} bg-[#FFF9F2] p-6 rounded-3xl border border-[#B98A63]/30 shadow-xs card-lift hover:border-[#8B3E18]/60 flex flex-col group`}
              >
                <div className="w-12 h-12 rounded-2xl bg-[#F3E5D5] group-hover:bg-[#512B1B] text-[#8B3E18] group-hover:text-[#F6CF91] flex items-center justify-center transition-colors mb-4 border border-[#B98A63]/30">
                  <IconComponent className="w-6 h-6" />
                </div>
                <h3 className="font-serif-display text-base font-bold text-[#321B15] group-hover:text-[#8B3E18] transition-colors">
                  {facility.title}
                </h3>
                <p className="text-xs text-[#76665D] mt-2 leading-relaxed">
                  {facility.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
