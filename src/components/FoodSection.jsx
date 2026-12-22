import React, { useState } from 'react';
import { hostelConfig } from '../data/hostelData';
import { 
  Utensils, 
  Clock, 
  Coffee, 
  Sun, 
  Moon, 
  Calendar
} from 'lucide-react';

/* Custom SVG icons matching reference screenshot */
function MilkSplashIcon({ className = "w-6 h-6" }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.8" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
      aria-hidden="true"
    >
      {/* Splash drops above top right rim */}
      <path d="M18 2.2c-.3 1 0 1.6.6 2 .5.4.9.4.9 0 0-1-.8-1.7-1.5-2z" fill="currentColor" stroke="none" />
      <circle cx="15.8" cy="4" r="0.8" fill="currentColor" stroke="none" />
      {/* Glass */}
      <path d="M7 6.5h10l-1.2 12.8a1.8 1.8 0 0 1-1.8 1.7H10a1.8 1.8 0 0 1-1.8-1.7L7 6.5z" />
      {/* Milk fill line */}
      <path d="M7.8 12.5c1.4.5 2.8.5 4.2 0s2.8-.5 4.2 0" strokeWidth="1.5" />
    </svg>
  );
}

function SteamingIdliIcon({ className = "w-6 h-6" }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.8" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
      aria-hidden="true"
    >
      {/* 3 Steam waves */}
      <path d="M9.5 3c-.4.7-.4 1.3 0 2" strokeWidth="1.5" />
      <path d="M12 2c-.4.7-.4 1.3 0 2" strokeWidth="1.5" />
      <path d="M14.5 3c-.4.7-.4 1.3 0 2" strokeWidth="1.5" />
      {/* Left Idli */}
      <path d="M4.5 14.8c0-2.6 2.2-4.5 4.8-4.5 2.4 0 4.4 1.5 4.8 3.6" />
      <path d="M4.5 14.8c0 1.6 2 2.7 4.8 2.7 1.6 0 3.1-.4 4.1-1.2" />
      {/* Right Idli */}
      <path d="M13.5 10.8c2.4 0 4.8 1.6 4.8 4 0 1.6-2 2.7-4.8 2.7-1 0-1.8-.1-2.6-.5" />
    </svg>
  );
}

function SteamingBowlIcon({ className = "w-6 h-6" }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.8" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
      aria-hidden="true"
    >
      {/* Steam lines */}
      <path d="M9.5 2.5c-.4.6-.4 1.2 0 1.8" strokeWidth="1.5" />
      <path d="M12 1.5c-.4.6-.4 1.2 0 1.8" strokeWidth="1.5" />
      <path d="M14.5 2.5c-.4.6-.4 1.2 0 1.8" strokeWidth="1.5" />
      {/* Spoon / Chopstick */}
      <path d="M15 5.5l4-3" strokeWidth="1.8" />
      {/* Mound of rice */}
      <path d="M6 10c1-2.4 3.5-3.6 6-3.6s5 1.2 6 3.6" strokeWidth="1.6" />
      {/* Bowl */}
      <path d="M4.5 10h15c-.4 5-3.5 8-7.5 8s-7.1-3-7.5-8z" />
      {/* Bowl base */}
      <path d="M9 18h6" strokeWidth="1.8" />
    </svg>
  );
}

function PlateCutleryIcon({ className = "w-6 h-6" }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.8" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
      aria-hidden="true"
    >
      {/* Fork */}
      <path d="M4 6v3.5a1.5 1.5 0 0 0 1.5 1.5v7" />
      <path d="M7 6v3.5a1.5 1.5 0 0 1-1.5 1.5" />
      <path d="M5.5 6v4" />
      {/* Plate */}
      <circle cx="12" cy="12" r="5.5" />
      <circle cx="12" cy="12" r="3.2" strokeWidth="1.2" />
      {/* Knife */}
      <path d="M18.5 6v6a1.5 1.5 0 0 1-1.5 1.5v4.5" />
      <path d="M18.5 6c1 0 1.5 1.5 1.5 3.5v2.5h-1.5" />
    </svg>
  );
}

const mealIconMap = {
  "Morning Milk": MilkSplashIcon,
  "Breakfast": SteamingIdliIcon,
  "Lunch": SteamingBowlIcon,
  "Evening Milk": MilkSplashIcon,
  "Dinner": PlateCutleryIcon,
};

export default function FoodSection() {
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const currentDayMenu = hostelConfig.food.weeklyMenuPlaceholder[activeDayIndex];

  return (
    <section id="food" className="py-14 sm:py-20 bg-[#FFF9F2] border-b border-[#EADBCE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading matching reference screenshot */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div data-reveal className="reveal-init stagger-1 flex items-center justify-center gap-3 mb-2.5">
            <span className="h-[1px] w-8 sm:w-12 bg-[#B98A63]/60"></span>
            <span className="text-xs font-bold tracking-[0.2em] text-[#8B3E18] uppercase">
              HOMESTYLE DINING
            </span>
            <span className="h-[1px] w-8 sm:w-12 bg-[#B98A63]/60"></span>
          </div>
          <h2 data-reveal className="reveal-init reveal-heading stagger-2 font-serif-display text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#321B15] tracking-tight leading-tight">
            Fresh South Indian Food &amp; Weekly Menu
          </h2>
          <p data-reveal className="reveal-init reveal-paragraph stagger-3 mt-3 text-sm sm:text-[15px] text-[#76665D] leading-relaxed max-w-2xl mx-auto">
            Wholesome, hygienic, and authentic South Indian home-cooked meals prepared with care, pure RO water, and fresh market produce every day.
          </p>
        </div>

        {/* 5 Food Timing Cards in a Single Row on Desktop */}
        <div className="max-w-6xl mx-auto mb-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 xl:gap-4 items-stretch">
            {hostelConfig.food.mealTimings.map((timing, idx) => {
              const IconComp = mealIconMap[timing.meal] || Utensils;
              const staggerClass = `stagger-${idx + 1}`;

              return (
                <div 
                  key={idx} 
                  data-reveal
                  className={`reveal-init reveal-card ${staggerClass} p-4 sm:p-5 lg:py-5 lg:px-3.5 xl:px-4.5 rounded-2xl bg-[#F8EFE4] border border-[#E7D6C5] shadow-xs text-center flex flex-col items-center justify-start transition-all duration-300 ease-out hover:-translate-y-[5px] hover:border-[#8B3E18] hover:shadow-lg hover:shadow-[#512B1B]/12 group cursor-pointer`}
                >
                  {/* Top Circular Icon Badge */}
                  <div className="w-12 h-12 rounded-full bg-[#EADBCE]/60 flex items-center justify-center text-[#512B1B] mb-3 border border-[#DEC4AC]/40 shrink-0">
                    <IconComp className="w-6 h-6 text-[#512B1B]" />
                  </div>

                  {/* Meal Title */}
                  <h3 className="font-bold text-[#321B15] text-[15px] sm:text-base mb-2.5">
                    {timing.meal}
                  </h3>

                  {/* Timing Badge - changes to dark brown on card hover */}
                  <div 
                    tabIndex={0}
                    role="note"
                    aria-label={`${timing.meal} timing: ${timing.time}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF9F2] text-[#512B1B] text-xs font-semibold border border-[#E5D5C5] mb-3 group-hover:bg-[#512B1B] group-hover:text-[#FFF9F2] group-hover:border-[#512B1B] group-hover:shadow-md group-hover:shadow-[#512B1B]/20 transition-all duration-300 ease-out select-none"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#512B1B] group-hover:text-[#FFF9F2] transition-colors duration-300 shrink-0" />
                    <span className="transition-colors duration-300 whitespace-nowrap">{timing.time}</span>
                  </div>

                  {/* Short Description */}
                  {timing.description && (
                    <p className="text-xs text-[#76665D] leading-relaxed mt-auto max-w-[200px]">
                      {timing.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly Menu Interactive Showcase */}
        <div data-reveal className="reveal-init stagger-3 bg-[#F3E5D5]/70 rounded-3xl border border-[#B98A63]/30 p-6 sm:p-8 shadow-sm">
          
          <div className="pb-6 border-b border-[#B98A63]/30">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#8B3E18]" />
              <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-[#321B15]">
                Sample Weekly Food Schedule
              </h3>
            </div>
            <p className="text-xs text-[#76665D] mt-1">
              Select a day to view the scheduled breakfast, lunch, and dinner preparations.
            </p>
          </div>

          {/* Days Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto py-5 no-scrollbar">
            {hostelConfig.food.weeklyMenuPlaceholder.map((item, index) => (
              <button
                key={item.day}
                onClick={() => setActiveDayIndex(index)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                  activeDayIndex === index
                    ? 'bg-[#512B1B] text-[#F6CF91] shadow-sm scale-102 border border-[#B98A63]/50'
                    : 'bg-[#FFF9F2] text-[#321B15] hover:bg-[#EADBCE] border border-[#B98A63]/30'
                }`}
              >
                {item.day}
              </button>
            ))}
          </div>

          {/* Active Day Menu Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            
            {/* Breakfast Card */}
            <div className="p-5 rounded-2xl bg-[#FFF9F2] border border-[#B98A63]/30 shadow-xs relative overflow-hidden group hover:border-[#8B3E18]/60 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-[#F3E5D5] text-[#8B3E18] flex items-center justify-center mb-3">
                <Coffee className="w-5 h-5" />
              </div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8B3E18]">Breakfast</div>
              <h4 className="font-serif-display text-lg font-bold text-[#321B15] mt-1 mb-2">Morning Delight</h4>
              <p className="text-xs sm:text-sm text-[#76665D] leading-relaxed">
                {currentDayMenu.breakfast}
              </p>
            </div>

            {/* Lunch Card */}
            <div className="p-5 rounded-2xl bg-[#FFF9F2] border border-[#B98A63]/30 shadow-xs relative overflow-hidden group hover:border-[#8B3E18]/60 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-[#F3E5D5] text-[#8B3E18] flex items-center justify-center mb-3">
                <Sun className="w-5 h-5" />
              </div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8B3E18]">Lunch (Morning Packing)</div>
              <h4 className="font-serif-display text-lg font-bold text-[#321B15] mt-1 mb-2">Traditional South Indian Meal</h4>
              <p className="text-xs sm:text-sm text-[#76665D] leading-relaxed">
                {currentDayMenu.lunch}
              </p>
            </div>

            {/* Dinner Card */}
            <div className="p-5 rounded-2xl bg-[#FFF9F2] border border-[#B98A63]/30 shadow-xs relative overflow-hidden group hover:border-[#8B3E18]/60 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-[#F3E5D5] text-[#8B3E18] flex items-center justify-center mb-3">
                <Moon className="w-5 h-5" />
              </div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8B3E18]">Dinner</div>
              <h4 className="font-serif-display text-lg font-bold text-[#321B15] mt-1 mb-2">Comforting Tiffin / Dinner</h4>
              <p className="text-xs sm:text-sm text-[#76665D] leading-relaxed">
                {currentDayMenu.dinner}
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
