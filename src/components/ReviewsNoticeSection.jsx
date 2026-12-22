import React from 'react';
import { hostelConfig } from '../data/hostelData';
import { 
  CheckCircle, 
  MessageSquare, 
  PhoneCall, 
  ClipboardCheck
} from 'lucide-react';

export default function ReviewsNoticeSection() {
  const whatsappUrl = `https://wa.me/${hostelConfig.contact.whatsappNumber}?text=Hi%2C%20I%20would%20like%20to%20plan%20a%20visit%20to%20RK%20Women's%20Hostel%20in%20Poonamallee.`;

  return (
    <section className="pt-6 sm:pt-8 lg:pt-10 pb-14 sm:pb-18 bg-[#FFF9F2] border-b border-[#EADBCE]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div data-reveal className="reveal-init reveal-card bg-[#F3E5D5]/80 rounded-3xl border border-[#B98A63]/40 p-8 sm:p-12 shadow-sm relative overflow-hidden card-lift">
          
          <div className="relative z-10 text-center max-w-2xl mx-auto space-y-4">
            
            <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#321B15]">
              We Value Direct Experience Over Fabricated Reviews
            </h3>

            <p className="text-sm sm:text-base text-[#76665D] leading-relaxed">
              At <strong>RK Women's Hostel</strong>, we do not display simulated ratings or unverified testimonials. Accommodation is an important decision for every woman and parent.
            </p>

            <p className="text-xs sm:text-sm text-[#76665D] leading-relaxed">
              We warmly invite you to visit our premises in <strong>Poonamallee, Chennai</strong>. Tour our rooms, sample the homestyle food, meet our resident warden, and talk directly with our residents before making your decision.
            </p>

            {/* Checklist Box */}
            <div className="pt-6 text-left">
              <div className="p-6 rounded-2xl bg-[#FFF9F2] border border-[#B98A63]/30 shadow-xs">
                <div className="flex items-center gap-2 mb-3.5 text-xs font-bold text-[#321B15] uppercase tracking-wider">
                  <ClipboardCheck className="w-4 h-4 text-[#8B3E18]" />
                  <span>4-Step In-Person Evaluation Checklist:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs text-[#76665D]">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#8B3E18] shrink-0 mt-0.5" />
                    <span><strong className="text-[#321B15]">1. Inspect the Room:</strong> Check natural light, bed size, locker cupboard lock & bathroom hygiene.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#8B3E18] shrink-0 mt-0.5" />
                    <span><strong className="text-[#321B15]">2. Sample the Food:</strong> Experience our pure RO drinking water and fresh meal preparations.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#8B3E18] shrink-0 mt-0.5" />
                    <span><strong className="text-[#321B15]">3. Verify Security:</strong> Check gate timings, visitor log procedures & CCTV coverage.</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#8B3E18] shrink-0 mt-0.5" />
                    <span><strong className="text-[#321B15]">4. Talk to Hostellers:</strong> Chat with existing residents to hear honest feedback firsthand.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-xs font-bold text-[#321B15] bg-[#F6CF91] hover:bg-[#E8B66B] shadow-md shadow-[#F6CF91]/20 transition-all cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#321B15]" />
                <span>Schedule a Campus Walkthrough</span>
              </a>

              <a
                href={`tel:${hostelConfig.contact.phoneCallable}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-bold text-[#321B15] bg-[#FFF9F2] hover:bg-[#EADBCE] border border-[#B98A63]/50 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-[#8B3E18]" />
                <span>Call Owner ({hostelConfig.contact.phoneDisplay.split('/')[0].trim()})</span>
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
