import React from 'react';
import { hostelConfig } from '../data/hostelData';
import { 
  Phone, 
  MessageCircle, 
  ShieldCheck, 
  Sparkles 
} from 'lucide-react';
import roomCotImg from '../assets/about-room-cot.jpg';
import roomWardrobeImg from '../assets/about-room-wardrobe.jpg';
import roomStudyImg from '../assets/about-room-study.png';

export default function AboutSection() {
  const whatsappUrl = `https://wa.me/${hostelConfig.contact.whatsappNumber}?text=Hi%2C%20I%20would%20like%20to%20enquire%20about%20staying%20at%20RK%20Women's%20Hostel%2C%20Poonamallee.`;

  return (
    <section id="about" className="py-16 sm:py-24 bg-[#FFF9F2] relative overflow-hidden border-b border-[#E8D2BC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Column: 3-Image Gallery (occupies approx 50% of the section) */}
          <div data-reveal className="reveal-init reveal-image lg:col-span-6 w-full">
            <div className="about-gallery-grid w-full">
              
              {/* Image 1: The room photograph showing the bed, window, and cupboards (Large image on the LEFT, spans both rows) */}
              <div className="sm:row-span-2 rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E8D2BC] shadow-sm bg-[#F7EBDD] flex items-center justify-center p-2 sm:p-2.5 h-64 sm:h-full group hover:border-[#8B3E18]/50 transition-all duration-300">
                <img 
                  src={roomCotImg} 
                  alt="RK Women's Hostel Room showing bed, window, and cupboards" 
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              </div>

              {/* Image 2: The room photograph showing the bed and cupboard setup (Small image at upper right) */}
              <div className="rounded-2xl overflow-hidden border border-[#E8D2BC] shadow-sm bg-[#F7EBDD] flex items-center justify-center p-2 sm:p-2.5 h-52 sm:h-full group hover:border-[#8B3E18]/50 transition-all duration-300">
                <img 
                  src={roomWardrobeImg} 
                  alt="RK Women's Hostel Room showing bed and cupboard setup" 
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              </div>

              {/* Image 3: The study table, mirror, and storage cupboard photograph (Small image at lower right) */}
              <div className="rounded-2xl overflow-hidden border border-[#E8D2BC] shadow-sm bg-[#F7EBDD] flex items-center justify-center p-2 sm:p-2.5 h-52 sm:h-full group hover:border-[#8B3E18]/50 transition-all duration-300">
                <img 
                  src={roomStudyImg} 
                  alt="RK Women's Hostel Study table, mirror, and storage cupboard" 
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              </div>

            </div>
          </div>

          {/* Right Column: About Us Content */}
          <div className="lg:col-span-6 space-y-6 text-left">
            
            {/* Tag */}
            <div data-reveal className="reveal-init stagger-1 text-xs font-bold tracking-[0.2em] text-[#8B3E18] uppercase">
              ABOUT US
            </div>

            {/* Serif Heading */}
            <h2 data-reveal className="reveal-init reveal-heading stagger-2 font-serif-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#321B15] tracking-tight leading-[1.18]">
              A Place Designed for Your Comfort
            </h2>

            {/* Body Description */}
            <p data-reveal className="reveal-init reveal-paragraph stagger-3 text-sm sm:text-base text-[#76665D] leading-relaxed">
              RK Women's Hostel in Poonamallee provides a clean, well-maintained and homely environment for college students and working women. We offer comfortable rooms, homestyle meals and essential facilities to make your stay pleasant and hassle-free.
            </p>

            {/* Feature Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {/* Card 1 */}
              <div data-reveal className="reveal-init reveal-card stagger-4 p-4 rounded-2xl bg-[#F7EBDD] border border-[#E8D2BC] flex items-start gap-3 shadow-xs card-lift">
                <div className="w-10 h-10 rounded-xl bg-[#512B1B] text-[#F6CF91] flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                  <ShieldCheck className="w-5 h-5 stroke-[2]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#321B15]">Safety & Discipline</h3>
                  <p className="text-xs text-[#76665D] mt-1 leading-normal">
                    CCTV in common areas and 24/7 resident female warden.
                  </p>
                </div>
              </div>

              {/* Card 2 */}
              <div data-reveal className="reveal-init reveal-card stagger-5 p-4 rounded-2xl bg-[#F7EBDD] border border-[#E8D2BC] flex items-start gap-3 shadow-xs card-lift">
                <div className="w-10 h-10 rounded-xl bg-[#512B1B] text-[#F6CF91] flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                  <Sparkles className="w-5 h-5 stroke-[2]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#321B15]">Clean & Homely</h3>
                  <p className="text-xs text-[#76665D] mt-1 leading-normal">
                    Daily housekeeping, geyser hot water & purified RO water.
                  </p>
                </div>
              </div>
            </div>

            {/* Enquiry Buttons */}
            <div data-reveal className="reveal-init stagger-6 pt-2 flex flex-wrap items-center gap-4">
              
              {/* For Room Enquiries Pill */}
              <a 
                href="tel:+917094043339"
                className="inline-flex items-center gap-3.5 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-[#F7EBDD] border border-[#E8D2BC] hover:border-[#8B3E18] shadow-xs hover:shadow-sm btn-interactive group cursor-pointer select-none"
                title="Call +91 70940 43339 for Room Enquiries"
                aria-label="Call +91 70940 43339 for Room Enquiries"
              >
                <div className="w-10 h-10 rounded-full bg-[#8B3E18] text-[#FFF9F2] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
                  <Phone className="w-4 h-4 fill-current stroke-none" />
                </div>
                <div className="text-left leading-tight pr-1.5">
                  <div className="text-xs sm:text-sm font-bold text-[#321B15]">For Room Enquiries</div>
                  <div className="text-xs sm:text-sm font-bold text-[#8B3E18] mt-0.5 tracking-wide">+91 70940 43339</div>
                </div>
              </a>

              {/* WhatsApp Enquiry Pill */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-xs sm:text-sm font-bold text-[#321B15] bg-[#F6CF91] hover:bg-[#E8B66B] shadow-md shadow-[#F6CF91]/25 hover:shadow-lg hover:shadow-[#F6CF91]/35 btn-interactive cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-current stroke-none" />
                <span>WhatsApp Enquiry</span>
              </a>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
