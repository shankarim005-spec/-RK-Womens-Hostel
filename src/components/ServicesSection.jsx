import React from 'react';
import { hostelConfig } from '../data/hostelData';
import { Bed, Utensils, Wifi, ArrowRight } from 'lucide-react';

const iconMap = {
  Bed,
  Utensils,
  Wifi,
};

export default function ServicesSection() {
  const scrollTo = (href) => {
    const element = document.querySelector(href);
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
    <section id="services" className="py-16 sm:py-24 bg-[#F3E5D5] border-b border-[#EADBCE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div data-reveal className="reveal-init stagger-1 text-xs font-bold tracking-widest text-[#8B3E18] uppercase mb-2">
            Our Services
          </div>
          <h2 data-reveal className="reveal-init reveal-heading stagger-2 font-serif-display text-3xl sm:text-4xl font-bold text-[#321B15] tracking-tight">
            Everything You Need for a Comfortable Stay
          </h2>
          <p data-reveal className="reveal-init reveal-paragraph stagger-3 mt-3 text-sm sm:text-base text-[#76665D]">
            We provide essential facilities and a homely environment to make your stay easy and convenient.
          </p>
        </div>

        {/* 3 Services Cards in a Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {hostelConfig.services.map((service, idx) => {
            const IconComponent = iconMap[service.icon] || Bed;
            const staggerClass = `stagger-${idx + 4}`;

            return (
              <div 
                key={service.id}
                data-reveal
                onClick={() => scrollTo(service.link)}
                className={`reveal-init reveal-card ${staggerClass} bg-[#FFF9F2] rounded-3xl overflow-hidden border border-[#B98A63]/30 shadow-sm card-lift hover:border-[#8B3E18]/60 flex flex-col justify-between group cursor-pointer`}
              >
                <div>
                  {/* Card Image with Floating Icon Badge */}
                  <div className="relative h-56 sm:h-60 overflow-hidden bg-[#F7EBDD]">
                    <img 
                      src={service.image} 
                      alt={service.title} 
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Circular Icon Badge */}
                    <div className="absolute top-4 left-4 w-11 h-11 rounded-2xl bg-[#FFF9F2] shadow-md flex items-center justify-center text-[#321B15] border border-[#B98A63]/30">
                      <IconComponent className="w-5 h-5 text-[#8B3E18]" />
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6">
                    <h3 className="font-serif-display text-xl font-bold text-[#321B15] group-hover:text-[#8B3E18] transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#76665D] mt-2 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </div>

                {/* Bottom Row with Arrow Button */}
                <div className="px-6 pb-6 pt-0 flex justify-end">
                  <div className="w-10 h-10 rounded-full bg-[#512B1B] group-hover:bg-[#8B3E18] text-[#F6CF91] flex items-center justify-center shadow-sm transition-all">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
