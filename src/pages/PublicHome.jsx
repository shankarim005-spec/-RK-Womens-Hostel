import React from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import AboutSection from '../components/AboutSection';
import ServicesSection from '../components/ServicesSection';
import RoomsSection from '../components/RoomsSection';
import BenefitsSection from '../components/BenefitsSection';
import FoodSection from '../components/FoodSection';
import FacilitiesSection from '../components/FacilitiesSection';
import FestivalsSection from '../components/FestivalsSection';
import ReviewsNoticeSection from '../components/ReviewsNoticeSection';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';
import FloatingActions from '../components/FloatingActions';

export default function PublicHome({ onNavigate }) {
  useScrollReveal();
  return (
    <div className="min-h-screen bg-[#FFF9F2] text-[#321B15] font-sans antialiased selection:bg-[#8B3E18] selection:text-[#FFF9F2] flex flex-col">
      {/* 1. Warm Ivory Sticky Navbar */}
      <Navbar onNavigate={onNavigate} />

      {/* Main Content Sections Matching Reference Design */}
      <main className="flex-1">
        {/* 2. Hero Section with Large Room Image & Floating Details Bar */}
        <Hero />

        {/* 3. About Us with Image Collage & Video Tour Icon */}
        <AboutSection />

        {/* 4. Our Services (3-Card Hotel Style Amenities) */}
        <ServicesSection />

        {/* 5. Our Rooms (2, 3, 4 & 8 Sharing Cards) */}
        <RoomsSection />

        {/* 6. Our Benefits (Deep Coffee Brown Section with 2x2 Feature Grid) */}
        <BenefitsSection />

        {/* 7. Dining, Food Timings & Weekly Menu */}
        <FoodSection />

        {/* 8. Comprehensive Campus Facilities */}
        <FacilitiesSection />

        {/* 9. Festivals & Cultural Celebrations */}
        <FestivalsSection />

        {/* 11. Visitor Guidance & Evaluation Checklist */}
        <ReviewsNoticeSection />

        {/* 12. Contact Details, WhatsApp Form, Google Maps & FAQs */}
        <ContactSection />
      </main>

      {/* 13. Deep Chocolate Footer */}
      <Footer />

      {/* 14. Floating WhatsApp, Call & Back-To-Top Actions */}
      <FloatingActions />
    </div>
  );
}
