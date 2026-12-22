import React, { useState, useEffect, useCallback } from 'react';
import { hostelConfig } from '../data/hostelData';
import { fetchRooms, isTwoSharingRoom } from '../services/roomsService';
import { 
  IndianRupee, 
  Calendar, 
  MessageCircle, 
  Phone, 
  ArrowRight,
  Home,
  Wind,
  RefreshCw,
  AlertCircle,
  Bath,
  Check,
  Snowflake
} from 'lucide-react';

export default function RoomsSection() {
  const [rooms, setRooms] = useState(hostelConfig.rooms);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const [isEmpty, setIsEmpty] = useState(false);

  const loadRoomsData = useCallback(async () => {
    setError(null);
    try {
      const result = await fetchRooms();
      if (result.rooms && result.rooms.length > 0) {
        setRooms(result.rooms);
      }
      setIsLive(result.isLive);
      setIsEmpty(result.isEmpty);
      if (result.error) {
        setError(result.error);
      }
    } catch (err) {
      console.error("Error loading rooms:", err);
      setError("Failed to fetch rooms from Supabase. Displaying sample availability.");
      setRooms(hostelConfig.rooms);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoomsData();
  }, [loadRoomsData]);

  return (
    <section id="rooms" className="py-16 sm:py-24 bg-[#FFF9F2] relative border-b border-[#EADBCE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div data-reveal className="reveal-init stagger-1 flex items-center gap-2 mb-1">
              <span className="text-xs font-bold tracking-widest text-[#8B3E18] uppercase">
                Our Rooms
              </span>
              {isLive && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  <span>{isEmpty ? "Live DB Connected" : "Live Availability"}</span>
                </span>
              )}
            </div>
            <h2 data-reveal className="reveal-init reveal-heading stagger-2 font-serif-display text-3xl sm:text-4xl font-bold text-[#321B15] tracking-tight">
              Choose Your Room
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-left md:text-right max-w-lg">
            <p data-reveal className="reveal-init reveal-paragraph stagger-3 text-xs sm:text-sm text-[#76665D]">
              Different room options are available. Contact us to know the latest availability and rent details.
            </p>
            <a
              data-reveal
              href="#contact"
              className="reveal-init stagger-4 inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-full border border-[#B98A63] text-[#321B15] text-xs font-bold hover:bg-[#F6CF91] hover:border-[#F6CF91] btn-interactive shrink-0 self-start sm:self-auto cursor-pointer shadow-xs"
            >
              <span>View All Rooms</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Database Error State with Retry (Non-blocking) */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-800 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Database Notice:</strong> {error}
              </span>
            </div>
            <button
              onClick={loadRoomsData}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 font-bold transition-colors text-amber-900"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Loading Skeleton State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {[1, 2, 3, 4].map((i) => (
              <div 
                key={i} 
                className="bg-[#FFF9F2] rounded-3xl overflow-hidden border border-[#B98A63]/30 shadow-md flex flex-col justify-between animate-pulse"
              >
                <div>
                  <div className="h-52 bg-[#EADBCE]/50 w-full" />
                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="h-5 bg-[#EADBCE]/70 rounded-md w-3/4" />
                    <div className="space-y-2 py-2">
                      <div className="h-3 bg-[#EADBCE]/50 rounded-md w-full" />
                      <div className="h-3 bg-[#EADBCE]/50 rounded-md w-5/6" />
                      <div className="h-3 bg-[#EADBCE]/50 rounded-md w-4/6" />
                    </div>
                    <div className="pt-3 border-t border-[#EADBCE] space-y-2">
                      <div className="h-4 bg-[#EADBCE]/60 rounded-md w-1/2" />
                      <div className="h-5 bg-[#EADBCE]/70 rounded-full w-24" />
                    </div>
                  </div>
                </div>
                <div className="p-5 sm:p-6 pt-0 grid grid-cols-2 gap-2">
                  <div className="h-9 bg-[#EADBCE]/60 rounded-xl" />
                  <div className="h-9 bg-[#EADBCE]/60 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* 4 Room Cards Responsive Grid: 1 on mobile, 2 on medium, 4 on desktop */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {rooms.map((room, idx) => {
              const whatsappPrefill = room.whatsappPrefill || 
                `Hi, I would like to enquire about ${room.title || `Room ${room.room_number}`} at RK Women's Hostel, Poonamallee.`;
              const encodedWhatsapp = `https://wa.me/${hostelConfig.contact.whatsappNumber}?text=${encodeURIComponent(whatsappPrefill)}`;
              const staggerClass = `stagger-${(idx % 4) + 1}`;
              
              return (
                <div 
                  key={room.id}
                  data-reveal
                  className={`reveal-init reveal-card ${staggerClass} bg-[#FFF9F2] rounded-3xl overflow-hidden border border-[#B98A63]/30 shadow-md card-lift hover:border-[#8B3E18]/60 flex flex-col justify-between group`}
                >
                  <div>
                    {/* Room Image with AC and Availability Badges */}
                    <div className="relative h-52 overflow-hidden bg-[#F3E5D5]">
                      <img 
                        src={room.image} 
                        alt={`${room.title} at RK Women's Hostel`}
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out" 
                      />

                      {/* AC / Non-AC Label Badge */}
                      <div className="absolute top-3 left-3">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-xs transition-transform duration-300 group-hover:scale-105 ${
                          room.isAC 
                            ? 'bg-[#8B3E18] text-[#FFF9F2]' 
                            : 'bg-[#512B1B] text-[#F6CF91] border border-[#B98A63]/40'
                        }`}>
                          <Wind className="w-3 h-3" />
                          <span>{room.type}</span>
                        </span>
                      </div>
                    </div>

                    {/* Room Details */}
                    <div className="p-5 sm:p-6">
                      <h3 className="font-serif-display text-lg sm:text-xl font-bold text-[#321B15] mb-3 group-hover:text-[#8B3E18] transition-colors">
                        {room.title}
                      </h3>

                      {/* Bullet Points with Facility Icons */}
                      <div className="space-y-2 mb-5">
                        {(() => {
                          const isTwo = isTwoSharingRoom(room.capacity, room.raw_room_type || room.title || room.id || '');
                          const restroomText = isTwo ? "Attached Restroom" : "Common Restroom";
                          const rawBullets = Array.isArray(room.bullets) ? room.bullets : [];
                          const hasRestroom = rawBullets.some(b => /restroom|bathroom/i.test(b));
                          const displayBullets = hasRestroom 
                            ? rawBullets.map(b => /restroom|bathroom/i.test(b) ? restroomText : b)
                            : [...rawBullets, restroomText];

                          return displayBullets.map((bullet, bIdx) => {
                            const isRestroom = /restroom|bathroom/i.test(bullet);
                            const IconComponent = isRestroom ? Bath : Home;
                            return (
                              <div key={bIdx} className="flex items-center gap-2 text-xs text-[#76665D]">
                                <IconComponent className="w-3.5 h-3.5 text-[#8B3E18] shrink-0" />
                                <span>{bullet}</span>
                              </div>
                            );
                          });
                        })()}
                      </div>

                      {/* Rent & Availability Row */}
                      <div className="pt-4 border-t border-[#EADBCE] space-y-2.5">
                        
                        {/* Monthly Rent Info */}
                        <div className="flex items-start gap-2">
                          <IndianRupee className="w-4 h-4 text-[#8B3E18] mt-0.5 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-[10px] text-[#76665D] font-medium">Monthly Rent</div>
                            <div className="text-xs sm:text-sm font-bold text-[#321B15] leading-tight mb-2">
                              {room.rentText}
                            </div>

                            {/* Rent Inclusions & AC Notice */}
                            <div className="pt-2 border-t border-[#EADBCE]/70 space-y-1">
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#166534] leading-tight">
                                <Check className="w-3.5 h-3.5 text-[#166534] shrink-0 stroke-[2.5]" />
                                <span>Food, EB &amp; Wi-Fi Included</span>
                              </div>
                              {Boolean(room.isAC ?? (room.type && room.type.toLowerCase().includes('ac') && !room.type.toLowerCase().includes('non'))) && (
                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8B3E18] leading-tight">
                                  <Snowflake className="w-3.5 h-3.5 text-[#8B3E18] shrink-0" />
                                  <span>AC Charges Extra</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Availability Info with animated indicator */}
                        <div className="flex items-start gap-2">
                          <Calendar className="w-4 h-4 text-[#8B3E18] mt-0.5 shrink-0" />
                          <div>
                            <div className="text-[10px] text-[#76665D] font-medium mb-1">Availability</div>
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold shadow-2xs ${
                              room.isAvailable
                                ? 'bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]/40'
                                : 'bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5]/40'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${room.isAvailable ? 'bg-[#16A34A]' : 'bg-[#DC2626]'}`} />
                              <span>{room.availabilityText}</span>
                            </span>
                          </div>
                        </div>

                      </div>

                    </div>
                  </div>

                  {/* Bottom Action Buttons: Deep Brown WhatsApp & Ivory/Bronze Call Now */}
                  <div className="p-5 sm:p-6 pt-0 grid grid-cols-2 gap-2">
                    <a
                      href={encodedWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold text-[#FFF9F2] bg-[#512B1B] hover:bg-[#3B1F14] btn-interactive shadow-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-current stroke-none text-[#F6CF91]" />
                      <span className="truncate">Enquire</span>
                    </a>

                    <a
                      href={`tel:${hostelConfig.contact.phoneCallable}`}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold text-[#321B15] bg-[#F3E5D5] hover:bg-[#EADBCE] border border-[#B98A63]/40 btn-interactive shadow-xs"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#8B3E18]" />
                      <span>Call Now</span>
                    </a>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}
