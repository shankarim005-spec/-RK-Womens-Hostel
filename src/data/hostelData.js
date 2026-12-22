import foodCollageImg from '../assets/homestyle-food-collage.jpg';
import wifiFacilitiesImg from '../assets/wifi-facilities.png';
import room2SharingImg from '../assets/room-2-sharing.jpg';
import room3SharingImg from '../assets/room-3-sharing.jpg';
import room4SharingImg from '../assets/room-4-sharing.jpg';
import room8SharingImg from '../assets/room-8-sharing.png';
import pongalCelebrationImg from '../assets/pongal-celebration.jpg';
import ayudhaPoojaCelebrationImg from '../assets/ayudha-pooja-celebration.jpg';
import onamCelebrationImg from '../assets/onam-celebration.jpg';
import womensDayCelebrationImg from '../assets/womens-day-celebration.jpg';

export const hostelConfig = {
  name: "RK Women's Hostel",
  tagline: "A Comfortable Stay That Feels Like Home",
  location: {
    area: "Poonamallee",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600056",
    landmark: "No. 48, Raja Aghragaram Street, Poonamallee (Near Mangalam Hospital)",
    fullAddressPlaceholder: "No. 48, Raja Aghragaram Street, Poonamallee, Chennai, Tamil Nadu - 600056",
    addressNote: "No. 48, Raja Aghragaram Street, Poonamallee, Chennai-56.",
    googleMapsEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31093.4568913348!2d80.08803445!3d13.0489508!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5261d7b1b31ea9%3A0x7d6a5c165b45287c!2sPoonamallee%2C%20Chennai%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
    googleMapsDirectionsUrl: "https://maps.google.com/?q=No.+48+Raja+Aghragaram+Street+Poonamallee+Chennai+600056",
  },
  contact: {
    phoneDisplay: "+91 70940 43339",
    phoneCallable: "+917094043339",
    secondaryPhone: "+917094043339",
    whatsappNumber: "917094043339",
    email: "enquiry.rkhostel@gmail.com",
    visitingHours: "9:00 AM – 10:00 PM (All 7 Days)",
    gateClosingTime: "10:00 PM (Special late permission with prior intimation for working women)",
    wardenAvailability: "Resident female warden available 24/7 on campus",
  },

  // Services matching reference section
  services: [
    {
      id: "rooms",
      title: "Comfortable Rooms",
      description: "Well-maintained 2, 3, 4 & 8 sharing rooms to suit your needs.",
      icon: "Bed",
      image: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80",
      link: "#rooms"
    },
    {
      id: "food",
      title: "Homestyle Food",
      description: "Nutritious and healthy meals daily – breakfast, lunch and dinner.",
      icon: "Utensils",
      image: foodCollageImg,
      link: "#food"
    },
    {
      id: "wifi",
      title: "Wi-Fi & Facilities",
      description: "Essential amenities for a convenient and pleasant stay.",
      icon: "Wifi",
      image: wifiFacilitiesImg,
      link: "#facilities"
    }
  ],

  // Room types with AC/Non-AC labels and monthly rents
  rooms: [
    {
      id: "2-sharing",
      title: "2-Sharing AC Room",
      type: "AC Room",
      capacity: 2,
      isAC: true,
      badge: "Unavailable",
      badgeType: "unavailable",
      isAvailable: false,
      rent: "₹8,000",
      rentText: "₹8,000 / person / month",
      availabilityText: "Unavailable",
      image: room2SharingImg,
      description: "Clean and comfortable air-conditioned room with individual beds and shared wardrobe.",
      bullets: [
        "Air-conditioned room",
        "Individual bed with comfortable mattress",
        "Shared wardrobe & secure storage space",
        "Locker cupboard available for secure storage",
        "Attached Restroom"
      ],
      whatsappPrefill: "Hi, I would like to enquire about the 2-Sharing AC Room at RK Women's Hostel, Poonamallee.",
    },
    {
      id: "3-sharing",
      title: "3-Sharing AC Room",
      type: "AC Room",
      capacity: 3,
      isAC: true,
      badge: "Unavailable",
      badgeType: "unavailable",
      isAvailable: false,
      rent: "₹7,000",
      rentText: "₹7,000 / person / month",
      availabilityText: "Unavailable",
      image: room3SharingImg,
      description: "Clean and comfortable air-conditioned room with individual beds and shared wardrobe.",
      bullets: [
        "Air-conditioned room",
        "Individual bed",
        "Shared wardrobe",
        "Clean and comfortable room",
        "Common Restroom"
      ],
      whatsappPrefill: "Hi, I would like to enquire about the 3-Sharing AC Room at RK Women's Hostel, Poonamallee.",
    },
    {
      id: "4-sharing",
      title: "4-Sharing AC Room",
      type: "AC Room",
      capacity: 4,
      isAC: true,
      badge: "Unavailable",
      badgeType: "unavailable",
      isAvailable: false,
      rent: "₹6,000",
      rentText: "₹6,000 / person / month",
      availabilityText: "Unavailable",
      image: room4SharingImg,
      description: "Air-conditioned room with individual beds, shared wardrobe, and locker cupboards for secure storage.",
      bullets: [
        "Air-conditioned room",
        "Individual bed",
        "Shared wardrobe",
        "Locker cupboard available for secure storage",
        "Common Restroom"
      ],
      whatsappPrefill: "Hi, I would like to enquire about the 4-Sharing AC Room at RK Women's Hostel, Poonamallee.",
    },
    {
      id: "8-sharing",
      title: "8-Sharing Non-AC Room",
      type: "Non-AC Room",
      capacity: 8,
      isAC: false,
      badge: "Available",
      badgeType: "available",
      isAvailable: true,
      rent: "₹4,500",
      rentText: "₹4,500 / person / month",
      availabilityText: "Available",
      image: room8SharingImg,
      description: "Spacious Non-AC room offering budget-friendly accommodation with individual beds and locker cupboards.",
      bullets: [
        "Spacious Non-AC room",
        "Budget-friendly accommodation",
        "Individual bed",
        "Locker cupboard available for secure storage",
        "Common Restroom"
      ],
      whatsappPrefill: "Hi, I would like to enquire about the 8-Sharing Non-AC Room at RK Women's Hostel, Poonamallee.",
    },
  ],

  // Benefits for the deep coffee brown section
  benefits: [
    {
      title: "Clean & Comfortable Rooms",
      icon: "Bed",
    },
    {
      title: "Homestyle Meals",
      icon: "Utensils",
    },
    {
      title: "Wi-Fi & Essential Facilities",
      icon: "Wifi",
    },
    {
      title: "Ideal for Students & Working Women",
      icon: "Users",
    },
  ],

  food: {
    description: "Wholesome, hygienic, and authentic South Indian home-cooked meals prepared with care, pure RO water, and fresh market produce every day.",
    mealTimings: [
      { 
        meal: "Morning Milk", 
        time: "6:30 AM – 7:30 AM",
        description: "Milk provided; add your preferred mix."
      },
      { 
        meal: "Breakfast", 
        time: "6:30 AM – 9:30 AM",
        description: "Freshly prepared South Indian breakfast."
      },
      { 
        meal: "Lunch", 
        time: "12:30 PM – 2:30 PM",
        description: "Pack your lunch in the morning for college or work."
      },
      { 
        meal: "Evening Milk", 
        time: "6:00 PM – 7:00 PM",
        description: "Evening milk provided."
      },
      { 
        meal: "Dinner", 
        time: "8:00 PM – 9:30 PM",
        description: "Freshly prepared dinner."
      },
    ],
    weeklyMenuPlaceholder: [
      {
        day: "Monday",
        breakfast: "Pongal & Dal Sambar",
        lunch: "Variety Rice",
        dinner: "Chapathi, Channa & Egg",
      },
      {
        day: "Tuesday",
        breakfast: "Idly, Sambar & Chutney",
        lunch: "White Rice, Vegetable & Sambar",
        dinner: "Dosa, Sambar & Chutney",
      },
      {
        day: "Wednesday",
        breakfast: "Pasta",
        lunch: "White Rice & Keerai Kuzhambu",
        dinner: "Rice, Fish Fry & Kuzhambu",
      },
      {
        day: "Thursday",
        breakfast: "Upma or Kichadi",
        lunch: "Brinji",
        dinner: "Wheat Dosa & Chutney",
      },
      {
        day: "Friday",
        breakfast: "Idly, Sambar & Chutney",
        lunch: "Rice, Vegetable & Sambar",
        dinner: "Dosa, Sambar & Chutney",
      },
      {
        day: "Saturday",
        breakfast: "Semiya",
        lunch: "Rice with Kara Kuzhambu or Curd",
        dinner: "Egg Fried Rice",
      },
      {
        day: "Sunday",
        breakfast: "Poori & Potato Masala",
        lunch: "Rice, Chicken Gravy & Rasam",
        dinner: "Rice, Rasam & Appalam",
      },
    ],
    features: [
      "Purified RO water used for all cooking and drinking",
      "Freshly prepared meals served hot from the hostel kitchen",
      "Lunch is prepared in the morning so residents can pack and carry it for work or college",
      "Special festival sweets and traditional festive feast (Sadhya / Pongal)",
      "Strict kitchen hygiene and clean dining hall seating",
    ],
  },
  facilities: [
    {
      title: "Purified RO Drinking Water",
      description: "Multi-stage RO purification unit with 24/7 drinking water dispensers on all floors.",
      icon: "Droplets",
    },
    {
      title: "3-Time Homestyle Dining",
      description: "Nutritious breakfast, lunch (prepared in the morning for packing), and dinner prepared hygienically every day.",
      icon: "Utensils",
    },
    {
      title: "CCTV Surveillance",
      description: "Continuous CCTV monitoring in entry gates, corridors, and common areas for safety oversight.",
      icon: "ShieldCheck",
    },
    {
      title: "Resident Female Warden",
      description: "Full-time resident warden on campus to attend to medical needs, queries, and daily guidance.",
      icon: "HeartHandshake",
    },
    {
      title: "High-Speed Wi-Fi",
      description: "Reliable internet connectivity for online classes, examinations, and remote IT work.",
      icon: "Wifi",
    },
    {
      title: "Hot Water Facility",
      description: "Geyser installation in bathrooms providing hot water for morning baths throughout the year.",
      icon: "Flame",
    },
    {
      title: "Daily Housekeeping",
      description: "Dedicated staff for regular sweeping, mopping of rooms, and daily disinfection of bathrooms.",
      icon: "Sparkles",
    },
    {
      title: "Canteen Power Backup",
      description: "Power backup is available in the dining and canteen area.",
      icon: "Zap",
    },
    {
      title: "Shared Wardrobe",
      description: "Common wardrobe space is available for residents to store their belongings.",
      icon: "DoorClosed",
    },
    {
      title: "Locker Cupboards",
      description: "Lockable cupboards are available for residents to keep their personal belongings secure.",
      icon: "Lock",
    },
    {
      title: "Washing & Drying Terrace",
      description: "Designated laundry wash area and spacious sunny terrace for drying clothes securely.",
      icon: "Shirt",
    },
  ],

  festivals: [
    {
      title: "Pongal Thirunaal Celebration",
      timing: "Every January",
      description: "Residents come together to celebrate Pongal with festive decorations, traditional food, and joyful moments.",
      image: pongalCelebrationImg,
    },
    {
      title: "Ayudha Pooja & Saraswathi Pooja",
      timing: "September / October",
      description: "Residents celebrate Ayudha Pooja with festive decorations and traditional prayers. Pori, kadalai, and sweets are shared as part of the celebration.",
      image: ayudhaPoojaCelebrationImg,
    },
    {
      title: "Onam Festival & Pookkalam",
      timing: "August / September",
      description: "Celebrating Kerala's harvest festival with beautiful flower carpets (Pookkalam) and special festive lunch dishes.",
      image: onamCelebrationImg,
    },
    {
      title: "Women's Day Celebration",
      timing: "Every March",
      description: "Special celebrations honoring Women's Day filled with music, joy, and bonding that make RK Women's Hostel feel like a genuine home.",
      image: womensDayCelebrationImg,
    },
  ],
  nearbyLandmarks: [
    { name: "Poonamallee Bus Terminus", distance: "3 mins (800 m)" },
    { name: "Mangalam Hospital", distance: "2 mins walk" },
    { name: "Panimalar Engineering College", distance: "8–10 mins" },
    { name: "Saveetha Medical / Engineering Colleges", distance: "12–15 mins" },
    { name: "Sri Ramachandra Institute (SRMC Porur)", distance: "15 mins" },
    { name: "Outer Ring Road (ORR) Junction", distance: "5 mins" },
  ],
  faqs: [
    {
      q: "What room sharing options are offered at RK Women's Hostel?",
      a: "We offer 2-sharing, 4-sharing, and 8-sharing rooms with options for students and working women. Each room is equipped with comfortable beds, shared wardrobe space, locker cupboards for personal belongings, study spaces, fans, and proper ventilation.",
    },
    {
      q: "Is homestyle food included in the monthly rent?",
      a: "Yes, our monthly tariff typically includes 3 times wholesome home-style food (Breakfast, Lunch prepared in the morning for packing, and Dinner) along with morning and evening milk. Contact management for current meal plan options.",
    },
    {
      q: "What are the visiting hours and gate timings?",
      a: "Visitor hours for parents and authorized guardians are from 9:00 AM to 10:00 PM. For security, the main gate closes at 10:00 PM. Working women with late shifts can obtain pre-approved permissions with company ID verification.",
    },
    {
      q: "Are the room vacancy badges and prices on this website real-time?",
      a: "No, the prices and vacancy indicators on this public website are sample placeholders for visitor reference. Because room statuses change frequently with admissions, please call or WhatsApp the warden directly to verify immediate vacancy.",
    },
    {
      q: "Can parents visit the hostel before finalizing admission?",
      a: "Absolutely! We warmly encourage students and parents to visit our premises in Poonamallee in person, inspect the rooms and dining facilities, meet the resident warden, and talk to existing residents.",
    },
    {
      q: "What documents are required for admission?",
      a: "Government ID proof (Aadhaar card), college student ID or company employment ID card, two passport-sized photographs, and contact information for parents or local guardians.",
    },
  ],
};
