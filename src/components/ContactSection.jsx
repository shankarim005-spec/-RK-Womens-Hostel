import React, { useState } from 'react';
import { hostelConfig } from '../data/hostelData';
import { 
  Phone, 
  MessageCircle, 
  MapPin, 
  Navigation, 
  Clock, 
  ChevronDown, 
  ArrowRight 
} from 'lucide-react';

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    roomType: '',
    moveInDate: '',
    message: '',
  });

  const handleSendWhatsApp = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Please enter your name.');
      return;
    }
    if (!formData.phone.trim()) {
      alert('Please enter your mobile number.');
      return;
    }

    let messageText = `Hi RK Women's Hostel,\n\nI would like to enquire about accommodation:\n`;
    messageText += `• Name: ${formData.name.trim()}\n`;
    messageText += `• Mobile: ${formData.phone.trim()}\n`;
    if (formData.roomType) {
      messageText += `• Room Type: ${formData.roomType}\n`;
    }
    if (formData.moveInDate) {
      messageText += `• Expected Move-in: ${formData.moveInDate}\n`;
    }
    if (formData.message.trim()) {
      messageText += `• Message: ${formData.message.trim()}\n`;
    }
    messageText += `\nPlease let me know the availability and visit schedule. Thank you!`;

    const whatsappUrl = `https://wa.me/${hostelConfig.contact.whatsappNumber}?text=${encodeURIComponent(messageText)}`;
    window.open(whatsappUrl, '_blank');
  };

  const directWhatsAppUrl = `https://wa.me/${hostelConfig.contact.whatsappNumber}?text=${encodeURIComponent("Hi, I would like to enquire about room availability at RK Women's Hostel, Poonamallee.")}`;

  return (
    <section id="contact" className="py-14 sm:py-20 bg-[#FAF1E6] border-b border-[#EADBCE]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div data-reveal className="reveal-init stagger-1 flex items-center justify-center gap-3 mb-2.5">
            <span className="h-[1px] w-10 sm:w-12 bg-[#B98A63]/60"></span>
            <span className="text-[11px] sm:text-xs font-bold tracking-[0.2em] text-[#8B3E18] uppercase">
              GET IN TOUCH
            </span>
            <span className="h-[1px] w-10 sm:w-12 bg-[#B98A63]/60"></span>
          </div>
          <h2 data-reveal className="reveal-init reveal-heading stagger-2 font-serif-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#321B15] tracking-tight leading-tight">
            Let's Connect
          </h2>
          <p data-reveal className="reveal-init reveal-paragraph stagger-3 mt-2 text-xs sm:text-sm text-[#76665D] max-w-xl mx-auto leading-relaxed">
            Have questions about rooms or availability? Contact us to plan your visit.
          </p>
        </div>

        {/* Two-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          
          {/* LEFT CARD — Contact Information */}
          <div data-reveal className="reveal-init reveal-card stagger-4 bg-[#FFFDFB] rounded-3xl border border-[#E7D6C5] shadow-xs p-6 sm:p-8 flex flex-col justify-between card-lift">
            <div>
              {/* Heading with subtle accent underline */}
              <div className="mb-6">
                <h3 className="font-serif-display text-2xl sm:text-[26px] font-bold text-[#321B15] relative inline-block pb-1">
                  Contact Information
                  <span className="absolute bottom-0 left-0 w-8 h-[2px] bg-[#8B3E18] rounded-full" />
                </h3>
                <p className="text-xs sm:text-sm text-[#76665D] mt-2 leading-relaxed">
                  Reach out to us directly for room enquiries, availability or any other information.
                </p>
              </div>

              {/* 3 Contact Rows */}
              <div className="space-y-4 pt-2">
                
                {/* 1. Call Owner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EADBCE]/80">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full bg-[#F5E6D3] flex items-center justify-center shrink-0 text-[#512B1B]">
                      <Phone className="w-5 h-5 text-[#321B15]" />
                    </div>
                    <div>
                      <div className="font-bold text-[#321B15] text-[15px] sm:text-base leading-snug">
                        Call Owner
                      </div>
                      <div className="text-xs sm:text-sm text-[#76665D] font-medium mt-0.5">
                        {hostelConfig.contact.phoneDisplay}
                      </div>
                    </div>
                  </div>

                  <a 
                    href={`tel:${hostelConfig.contact.phoneCallable}`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#512B1B] hover:bg-[#3B1F14] text-[#FFF9F2] text-xs font-bold transition-colors shadow-xs shrink-0 self-start sm:self-auto cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5 fill-current stroke-none text-[#FFF9F2]" />
                    <span>Call Now</span>
                  </a>
                </div>

                {/* 2. WhatsApp */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EADBCE]/80">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full bg-[#DCFCE7] flex items-center justify-center shrink-0 text-[#16A34A]">
                      <MessageCircle className="w-5 h-5 fill-current stroke-none text-[#16A34A]" />
                    </div>
                    <div>
                      <div className="font-bold text-[#321B15] text-[15px] sm:text-base leading-snug">
                        WhatsApp
                      </div>
                      <div className="text-xs sm:text-sm text-[#76665D] font-medium mt-0.5">
                        {hostelConfig.contact.phoneDisplay}
                      </div>
                    </div>
                  </div>

                  <a 
                    href={directWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#00A859] hover:bg-[#008f4c] text-white text-xs font-bold transition-colors shadow-xs shrink-0 self-start sm:self-auto cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current stroke-none text-white" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>

                {/* 3. Hostel Address */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-full bg-[#F5E6D3] flex items-center justify-center shrink-0 text-[#512B1B] mt-0.5">
                      <MapPin className="w-5 h-5 text-[#321B15]" />
                    </div>
                    <div>
                      <div className="font-bold text-[#321B15] text-[15px] sm:text-base leading-snug">
                        Hostel Address
                      </div>
                      <div className="text-[11.5px] sm:text-xs text-[#76665D] max-w-[240px] leading-relaxed mt-0.5">
                        {hostelConfig.location.addressNote || "No. 48, Raja Aghragaram Street, Poonamallee, Chennai – 600056"}
                      </div>
                    </div>
                  </div>

                  <a 
                    href={hostelConfig.location.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#F5E6D3] hover:bg-[#EADBCE] text-[#321B15] text-xs font-bold transition-colors border border-[#B98A63]/30 shrink-0 self-start sm:self-auto cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#321B15]" />
                    <span>View on Maps</span>
                  </a>
                </div>

              </div>
            </div>

            {/* Compact Visiting Hours & Closing Time Box */}
            <div className="mt-8 p-4 rounded-2xl bg-[#F5E6D3]/70 border border-[#DEC8B5]/50 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#8B3E18] text-[#FFF9F2] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-[#FFF9F2]" />
              </div>
              <div className="w-[1.5px] h-8 bg-[#DEC8B5]" />
              <div>
                <div className="text-xs font-bold text-[#321B15]">
                  Closing Time: 10:00 PM
                </div>
                <div className="text-xs text-[#76665D] font-medium mt-0.5">
                  Visiting Hours: 9:00 AM – 10:00 PM (All 7 Days)
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT CARD — Room Enquiry Form */}
          <div data-reveal className="reveal-init reveal-card stagger-5 bg-[#FFFDFB] rounded-3xl border border-[#E7D6C5] shadow-xs p-6 sm:p-8 flex flex-col justify-between card-lift">
            <div>
              {/* Heading with subtle accent underline */}
              <div className="mb-6">
                <h3 className="font-serif-display text-2xl sm:text-[26px] font-bold text-[#321B15] relative inline-block pb-1">
                  Room Enquiry
                  <span className="absolute bottom-0 left-0 w-8 h-[2px] bg-[#8B3E18] rounded-full" />
                </h3>
                <p className="text-xs sm:text-sm text-[#76665D] mt-2 leading-relaxed">
                  Fill in your details and send an enquiry directly on WhatsApp.
                </p>
              </div>

              {/* Enquiry Form */}
              <form onSubmit={handleSendWhatsApp} className="space-y-4">
                
                {/* Row 1: Your Name & Mobile Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#321B15] mb-1.5">
                      Your Name *
                    </label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Priya Sundar"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7D6C5] focus:border-[#8B3E18] focus:ring-2 focus:ring-[#8B3E18]/20 focus:shadow-xs text-xs sm:text-sm bg-[#FFFDFB] text-[#321B15] placeholder:text-[#A8988F] outline-none transition-all duration-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#321B15] mb-1.5">
                      Mobile Number *
                    </label>
                    <input 
                      type="tel"
                      required
                      placeholder="e.g. 9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7D6C5] focus:border-[#8B3E18] focus:ring-2 focus:ring-[#8B3E18]/20 focus:shadow-xs text-xs sm:text-sm bg-[#FFFDFB] text-[#321B15] placeholder:text-[#A8988F] outline-none transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Row 2: Room Type & Move-in Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#321B15] mb-1.5">
                      Room Type Interested In
                    </label>
                    <div className="relative">
                      <select 
                        value={formData.roomType}
                        onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                        className="w-full appearance-none px-3.5 py-2.5 rounded-xl border border-[#E7D6C5] focus:border-[#8B3E18] focus:ring-2 focus:ring-[#8B3E18]/20 focus:shadow-xs text-xs sm:text-sm bg-[#FFFDFB] text-[#321B15] outline-none pr-9 cursor-pointer transition-all duration-200"
                      >
                        <option value="">Select room type</option>
                        {hostelConfig.rooms.map((room) => (
                          <option key={room.id} value={`${room.title} (${room.rent}/mo)`}>
                            {room.title} ({room.rent}/mo)
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#76665D] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#321B15] mb-1.5">
                      Expected Move-in Date
                    </label>
                    <input 
                      type="date"
                      value={formData.moveInDate}
                      onChange={(e) => setFormData({ ...formData, moveInDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7D6C5] focus:border-[#8B3E18] focus:ring-2 focus:ring-[#8B3E18]/20 focus:shadow-xs text-xs sm:text-sm bg-[#FFFDFB] text-[#321B15] outline-none cursor-pointer transition-all duration-200"
                    />
                  </div>
                </div>

                {/* Row 3: Message (Optional) */}
                <div>
                  <label className="block text-xs font-bold text-[#321B15] mb-1.5">
                    Message (Optional)
                  </label>
                  <textarea 
                    rows="3"
                    placeholder="e.g. Food options, bus pickup points, parking, or any other questions..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7D6C5] focus:border-[#8B3E18] focus:ring-2 focus:ring-[#8B3E18]/20 focus:shadow-xs text-xs sm:text-sm bg-[#FFFDFB] text-[#321B15] placeholder:text-[#A8988F] outline-none resize-none transition-all duration-200"
                  />
                </div>

                {/* Bottom Full-Width Dark Brown Button */}
                <div className="pt-2">
                  <button 
                    type="submit"
                    className="w-full py-3.5 px-6 rounded-2xl bg-[#512B1B] hover:bg-[#3B1F14] text-[#FFF9F2] font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-md shadow-[#512B1B]/20 btn-interactive cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 fill-current stroke-none text-[#F6CF91]" />
                    <span>Send Enquiry via WhatsApp</span>
                    <ArrowRight className="w-4 h-4 text-[#F6CF91]" />
                  </button>
                </div>

              </form>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
