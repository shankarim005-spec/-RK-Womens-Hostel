import React, { useState, useEffect } from 'react';
import { hostelConfig } from '../data/hostelData';
import { 
  MessageCircle, 
  Menu, 
  X, 
  ChevronRight,
  Home
} from 'lucide-react';

export default function Navbar({ onNavigate }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);

      const sections = ['home', 'about', 'services', 'rooms', 'benefits', 'food', 'facilities', 'celebrations', 'contact'];
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 130 && rect.bottom >= 130) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Display links in exact requested order
  const navLinks = [
    { name: 'Home', href: '#home', id: 'home' },
    { name: 'About Us', href: '#about', id: 'about' },
    { name: 'Rooms', href: '#rooms', id: 'rooms' },
    { name: 'Food & Menu', href: '#food', id: 'food' },
    { name: 'Facilities', href: '#facilities', id: 'facilities' },
    { name: 'Celebrations', href: '#celebrations', id: 'celebrations' },
    { name: 'Contact', href: '#contact', id: 'contact' },
  ];

  const handleLinkClick = (e, href, id) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setActiveSection(id);
    const element = document.querySelector(href);
    if (element) {
      const navOffset = 85;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate('/management-login');
    } else {
      window.history.pushState({}, '', '/management-login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const whatsappGeneralUrl = `https://wa.me/${hostelConfig.contact.whatsappNumber}?text=Hi%2C%20I%20would%20like%20to%20enquire%20about%20accommodation%20at%20RK%20Women's%20Hostel%2C%20Poonamallee.`;

  return (
    <>
      {/* Sticky Hotel-Style Navbar in Warm Ivory */}
      <header 
        className={`sticky top-0 z-50 animate-navbar-entrance transition-all duration-300 ${
          isScrolled 
            ? 'bg-[#FFF9F2]/98 backdrop-blur-md shadow-md py-3 border-b border-[#EADBCE]' 
            : 'bg-[#FFF9F2] py-4 border-b border-[#F0E2D4]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6 xl:px-8 flex items-center justify-between gap-3 lg:gap-4 xl:gap-6">
          
          {/* Hostel Branding: Top-left logo clickable entry point for management login */}
          <a 
            href="/management-login" 
            onClick={handleLogoClick}
            aria-label="RK Women's Hostel - Management Login"
            className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none shrink-0 cursor-pointer"
          >
            {/* Logo Icon */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 lg:w-10 lg:h-10 xl:w-11 xl:h-11 rounded-xl bg-[#8B3E18] flex items-center justify-center text-[#FFF9F2] shadow-sm group-hover:bg-[#6e3113] transition-colors shrink-0">
              <svg className="w-5 h-5 sm:w-5.5 sm:h-5.5 fill-none stroke-current" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 10.5L12 3l9 7.5" />
                <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                <path d="M10 21v-6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v6" />
              </svg>
            </div>

            <div>
              {/* Bold Serif Hostel Name */}
              <div className="font-serif-display text-lg sm:text-xl lg:text-[20px] xl:text-[23px] font-bold tracking-tight text-[#321B15] uppercase leading-none whitespace-nowrap group-hover:text-[#8B3E18] transition-colors">
                RK WOMEN'S HOSTEL
              </div>
              {/* Location directly below hostel name */}
              <div className="text-[10px] sm:text-[11px] lg:text-[11px] xl:text-[12px] text-[#76665D] font-medium tracking-wide mt-1">
                Poonamallee, Chennai
              </div>
            </div>
          </a>

          {/* Desktop Navigation Links: Responsive sizing and gap to prevent any right-edge overflow */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2.5 2xl:gap-3.5">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href, link.id)}
                  className={`relative py-1.5 px-2 lg:px-2.5 xl:px-3 text-xs lg:text-[13px] xl:text-[14.5px] 2xl:text-[15px] font-semibold transition-colors duration-200 whitespace-nowrap ${
                    isActive 
                      ? 'text-[#8B3E18]' 
                      : 'text-[#321B15] hover:text-[#8B3E18]'
                  }`}
                >
                  {link.name}
                  {/* Subtle Terracotta Underline for Active Link */}
                  {isActive && (
                    <span className="absolute bottom-0 left-1.5 right-1.5 h-[2px] bg-[#8B3E18] rounded-full" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Action: Deep Brown WhatsApp Pill Button (Always fully visible inside viewport) */}
          <div className="hidden sm:flex items-center shrink-0">
            <a
              href={whatsappGeneralUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 lg:px-4.5 xl:px-5 py-2 lg:py-2.5 text-xs xl:text-sm font-semibold text-[#FFF9F2] bg-[#512B1B] hover:bg-[#3B1F14] rounded-full shadow-md shadow-[#512B1B]/20 btn-interactive transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5 xl:w-4 xl:h-4 fill-current stroke-none text-[#F6CF91]" />
              <span>WhatsApp Enquiry</span>
            </a>
          </div>

          {/* Mobile Menu Hamburger Button */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <a
              href={whatsappGeneralUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sm:hidden p-2 text-[#FFF9F2] bg-[#512B1B] rounded-full hover:bg-[#3B1F14]"
              aria-label="WhatsApp Enquiry"
            >
              <MessageCircle className="w-4 h-4 fill-current stroke-none text-[#F6CF91]" />
            </a>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl text-[#321B15] bg-[#F3E5D5] hover:bg-[#EADBCE] transition-colors focus:outline-none cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-xs animate-cinematic-fade-in"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="fixed top-0 right-0 bottom-0 w-5/6 max-w-sm bg-[#FFF9F2] p-6 shadow-2xl flex flex-col justify-between overflow-y-auto border-l border-[#EADBCE] animate-[slideInFromRight_0.35s_cubic-bezier(0.16,1,0.3,1)_both]">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#EADBCE]">
                <a 
                  href="/management-login"
                  onClick={handleLogoClick}
                  aria-label="RK Women's Hostel - Management Login"
                  className="flex items-center gap-2.5 group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#8B3E18] flex items-center justify-center text-[#FFF9F2] group-hover:bg-[#6e3113] transition-colors">
                    <Home className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif-display text-base font-bold text-[#321B15] uppercase tracking-wider group-hover:text-[#8B3E18] transition-colors">RK Women's Hostel</h3>
                    <p className="text-[11px] text-[#76665D]">Poonamallee, Chennai</p>
                  </div>
                </a>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-[#76665D] hover:text-[#321B15] hover:bg-[#F3E5D5] transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links in exact requested order */}
              <div className="py-5 space-y-1">
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href, link.id)}
                    className="flex items-center justify-between px-3.5 py-3 text-base font-semibold text-[#321B15] hover:bg-[#F3E5D5] hover:text-[#8B3E18] rounded-xl transition-all duration-200 hover:translate-x-1"
                  >
                    <span>{link.name}</span>
                    <ChevronRight className="w-4 h-4 text-[#B98A63]" />
                  </a>
                ))}
              </div>
            </div>

            {/* Bottom Actions inside drawer */}
            <div className="pt-6 border-t border-[#EADBCE] space-y-3">
              <a
                href={whatsappGeneralUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full text-xs font-bold text-[#FFF9F2] bg-[#512B1B] hover:bg-[#3B1F14] shadow-sm btn-interactive"
              >
                <MessageCircle className="w-4 h-4 fill-current stroke-none" />
                <span>WhatsApp Enquiry</span>
              </a>

              <a
                href={`tel:${hostelConfig.contact.phoneCallable}`}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs font-semibold text-[#321B15] bg-[#F3E5D5] hover:bg-[#EADBCE] border border-[#B98A63]/30 btn-interactive"
              >
                <span>Call {hostelConfig.contact.phoneDisplay.split('/')[0].trim()}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
