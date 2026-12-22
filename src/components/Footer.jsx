import React from 'react';
import { hostelConfig } from '../data/hostelData';
import { 
  MapPin, 
  Phone, 
  MessageCircle, 
  Mail, 
  ShieldCheck, 
  Home
} from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const handleLinkClick = (e, href) => {
    e.preventDefault();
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
    <footer className="bg-[#3B1F14] text-[#FFF9F2] border-t border-[#B98A63]/30">
      {/* Top Banner inside Footer */}
      <div className="border-b border-[#B98A63]/25 py-8 bg-[#2C160E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#8B3E18] flex items-center justify-center text-[#FFF9F2]">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-display text-lg font-bold text-[#FFF9F2] uppercase tracking-wider">RK Women's Hostel</h3>
              <p className="text-xs text-[#E8B66B]">Poonamallee, Chennai, Tamil Nadu - 600056</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Demo contact number – calling disabled"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 text-xs font-semibold text-[#FFF9F2] border border-[#B98A63]/40 opacity-60 cursor-not-allowed"
            >
              <Phone className="w-3.5 h-3.5 text-[#F6CF91]" />
              <span>{hostelConfig.contact.phoneDisplay.split('/')[0].trim()}</span>
            </button>

            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Demo contact number – WhatsApp disabled"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F6CF91] text-xs font-bold text-[#321B15] opacity-60 cursor-not-allowed"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-current stroke-none" />
              <span>WhatsApp Us</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Column 1: Brand & Bio */}
          <div className="lg:col-span-5 space-y-4">
            <h4 className="font-serif-display text-xl font-bold text-[#F6CF91]">
              A Comfortable Stay That Feels Like Home
            </h4>
            <p className="text-xs sm:text-sm text-[#FFF9F2]/80 leading-relaxed">
              RK Women's Hostel provides a secure, disciplined, and comfortable living environment for female college students and working professionals in Poonamallee, Chennai. Featuring nutritious South Indian home-cooked meals, 24/7 resident warden care, and clean rooms.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-[#F6CF91]">
              <ShieldCheck className="w-4 h-4 text-[#F6CF91]" />
              <span>Registered Women-Only Accommodation</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E8B66B]">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs text-[#FFF9F2]/80">
              <li>
                <a href="#home" onClick={(e) => handleLinkClick(e, '#home')} className="hover:text-[#F6CF91] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" onClick={(e) => handleLinkClick(e, '#about')} className="hover:text-[#F6CF91] transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#services" onClick={(e) => handleLinkClick(e, '#services')} className="hover:text-[#F6CF91] transition-colors">
                  Our Services
                </a>
              </li>
              <li>
                <a href="#rooms" onClick={(e) => handleLinkClick(e, '#rooms')} className="hover:text-[#F6CF91] transition-colors">
                  2, 3, 4 & 8 Sharing Rooms
                </a>
              </li>
              <li>
                <a href="#benefits" onClick={(e) => handleLinkClick(e, '#benefits')} className="hover:text-[#F6CF91] transition-colors">
                  Our Benefits
                </a>
              </li>
              <li>
                <a href="#food" onClick={(e) => handleLinkClick(e, '#food')} className="hover:text-[#F6CF91] transition-colors">
                  Food & Weekly Menu
                </a>
              </li>
              <li>
                <a href="#facilities" onClick={(e) => handleLinkClick(e, '#facilities')} className="hover:text-[#F6CF91] transition-colors">
                  Facilities
                </a>
              </li>
              <li>
                <a href="#contact" onClick={(e) => handleLinkClick(e, '#contact')} className="hover:text-[#F6CF91] transition-colors">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Visiting */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E8B66B]">
              Campus Office
            </h4>
            <div className="space-y-2.5 text-xs text-[#FFF9F2]/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F6CF91] shrink-0 mt-0.5" />
                <span>No. 48, Raja Aghragaram Street, Poonamallee, Chennai - 600056 (Near Mangalam Hospital)</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#F6CF91] shrink-0 mt-0.5" />
                <span>{hostelConfig.contact.phoneDisplay}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#F6CF91] shrink-0 mt-0.5" />
                <span>WhatsApp: {hostelConfig.contact.phoneDisplay}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#F6CF91] shrink-0 mt-0.5" />
                <span>{hostelConfig.contact.email}</span>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-[#EADBCE]">
              Gate Closing: <strong>10:00 PM</strong> • Visiting: <strong>9:00 AM – 10:00 PM</strong>
            </div>
          </div>

        </div>


        {/* Bottom copyright row */}
        <div className="mt-8 pt-6 border-t border-[#B98A63]/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFF9F2]/70">
          <div>
            © {currentYear} <strong>RK Women's Hostel</strong>. All rights reserved.
          </div>
          <div className="text-[11px] text-[#E8B66B]">
            Poonamallee, Chennai, Tamil Nadu
          </div>
        </div>

      </div>
    </footer>
  );
}
