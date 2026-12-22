import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { hostelConfig } from '../data/hostelData';
import room2SharingImg from '../assets/room-2-sharing.jpg';
import room3SharingImg from '../assets/room-3-sharing.jpg';
import room4SharingImg from '../assets/room-4-sharing.jpg';
import room8SharingImg from '../assets/room-8-sharing.png';

/**
 * Maps room image based on capacity / sharing type
 */
export function getRoomImage(capacity, roomType = '') {
  const cap = Number(capacity);
  const typeStr = String(roomType).toLowerCase();

  if (cap === 2 || typeStr.includes('2')) return room2SharingImg;
  if (cap === 3 || typeStr.includes('3')) return room3SharingImg;
  if (cap === 4 || typeStr.includes('4')) return room4SharingImg;
  if (cap === 8 || typeStr.includes('8')) return room8SharingImg;
  return room4SharingImg;
}

/**
 * Determines whether a room is a 2-sharing room based on room type or capacity.
 * Applies to all 2-sharing rooms, including AC and Non-AC rooms.
 * Does not rely only on room numbers.
 */
export function isTwoSharingRoom(capacity, roomType = '') {
  const cap = Number(capacity);
  if (cap === 2) return true;

  const typeStr = String(roomType || '').toLowerCase();
  // Match "2-sharing", "2 sharing", "2 share", "2-share", "two sharing", "2-bed", "2 bed", "2 seater", "2-seater"
  if (/\b(?:2|two)[ -]?(?:sharing|share|bed|seater|person)\b/i.test(typeStr)) {
    return true;
  }
  if (
    typeStr.includes('2-sharing') ||
    typeStr.includes('2 sharing') ||
    typeStr.includes('two sharing') ||
    typeStr.includes('two-sharing')
  ) {
    return true;
  }

  return false;
}

/**
 * Generates appropriate amenity bullets based on room type and capacity
 */
export function getRoomBullets(isAC, capacity, roomType = '') {
  const isTwoSharing = isTwoSharingRoom(capacity, roomType);
  const restroomFacility = isTwoSharing ? "Attached Restroom" : "Common Restroom";

  return [
    isAC ? "Air-conditioned room" : "Clean, well-ventilated room",
    "Individual bed with comfortable mattress",
    "Shared wardrobe & secure storage space",
    Number(capacity) <= 4 ? "Locker cupboard available for secure storage" : "Economical shared budget option",
    restroomFacility
  ];
}

/**
 * Normalizes a database row from the `Rooms` table to UI format
 * Schema: id, room_number, room_type, capacity, occupied_beds, monthly_fee
 */
export function transformDbRoomToUi(row) {
  const capacity = Number(row.capacity) || 1;
  // Support both occupied_beds and occuped_beds
  const occupiedBeds = Number(row.occupied_beds ?? row.occuped_beds ?? 0);
  const availableBeds = Math.max(0, capacity - occupiedBeds);
  const isAvailable = availableBeds > 0;

  const roomTypeStr = String(row.room_type || '').trim();
  const isAC = roomTypeStr.toLowerCase().includes('ac') && !roomTypeStr.toLowerCase().includes('non');

  const formattedFee = row.monthly_fee
    ? `₹${Number(row.monthly_fee).toLocaleString('en-IN')}`
    : 'Contact for rent';

  const roomTitle = row.room_type
    ? (row.room_type.includes(String(row.room_number)) ? row.room_type : `${row.room_type} (Room ${row.room_number})`)
    : `Room ${row.room_number}`;

  return {
    id: row.id,
    room_number: row.room_number,
    raw_room_type: row.room_type,
    title: roomTitle,
    type: isAC ? "AC Room" : "Non-AC Room",
    isAC: isAC,
    badge: isAvailable ? "Available" : "Unavailable",
    badgeType: isAvailable ? "available" : "unavailable",
    isAvailable: isAvailable,
    capacity: capacity,
    occupied_beds: occupiedBeds,
    available_beds: availableBeds,
    rent: formattedFee,
    monthly_fee: row.monthly_fee,
    rentText: `${formattedFee} / person / month`,
    availabilityText: isAvailable
      ? (availableBeds === 1 ? '1 Bed Available' : `${availableBeds} Beds Available`)
      : 'Unavailable',
    image: getRoomImage(capacity, row.room_type),
    description: `${isAC ? 'Air-conditioned' : 'Non-AC'} room for ${capacity} residents with individual beds and wardrobe.`,
    bullets: getRoomBullets(isAC, capacity, row.room_type),
    whatsappPrefill: `Hi, I would like to enquire about Room ${row.room_number} (${row.room_type}) at RK Women's Hostel, Poonamallee.`
  };
}

/**
 * Fetch rooms from Supabase Rooms table.
 * Falls back to hostelConfig.rooms if Supabase is not configured or query fails.
 * Only read-only (SELECT) operation.
 */
export async function fetchRooms() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      rooms: hostelConfig.rooms,
      isLive: false,
      isEmpty: false,
      error: null
    };
  }

  try {
    // Query 'Rooms' table with select('*')
    let { data, error } = await supabase
      .from('Rooms')
      .select('*')
      .order('room_number', { ascending: true });

    if (error && (error.code === '42P01' || error.message?.includes('does not exist'))) {
      const lowercaseResult = await supabase
        .from('rooms')
        .select('*')
        .order('room_number', { ascending: true });
      data = lowercaseResult.data;
      error = lowercaseResult.error;
    }

    if (error) {
      console.warn("Supabase fetch error, using sample fallback data:", error);
      return {
        rooms: hostelConfig.rooms,
        isLive: false,
        isEmpty: false,
        error: error.message
      };
    }

    // If table currently has no records, provide sample rooms so UI remains intact
    if (!data || data.length === 0) {
      return {
        rooms: hostelConfig.rooms,
        isLive: true,
        isEmpty: true,
        error: null
      };
    }

    const transformedRooms = data.map(transformDbRoomToUi);
    return {
      rooms: transformedRooms,
      isLive: true,
      isEmpty: false,
      error: null
    };
  } catch (err) {
    console.warn("Exception fetching rooms:", err);
    return {
      rooms: hostelConfig.rooms,
      isLive: false,
      isEmpty: false,
      error: err.message || "Failed to load rooms"
    };
  }
}

/**
 * Update room details in Supabase (room_number, room_type, capacity, occupied_beds, monthly_fee).
 * Requires authorized management user session and Supabase RLS write policies.
 */
export async function updateRoom(roomId, updates) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Live updates unavailable.');
  }

  // Ensure roomId matches database integer ID type
  const parsedId = isNaN(Number(roomId)) ? roomId : Number(roomId);

  let { data, error } = await supabase
    .from('Rooms')
    .update(updates)
    .eq('id', parsedId)
    .select();

  if (error && (error.code === '42P01' || error.message?.includes('does not exist'))) {
    const lowercaseResult = await supabase
      .from('rooms')
      .update(updates)
      .eq('id', parsedId)
      .select();
    data = lowercaseResult.data;
    error = lowercaseResult.error;
  }

  if (error) {
    throw error;
  }

  // Detect silent RLS block: when RLS has no UPDATE policy or MFA verification is absent, PostgREST returns data: []
  if (!data || data.length === 0) {
    throw new Error(
      'Database update blocked by Supabase Row Level Security (RLS). Please ensure your account has management privileges and an active Two-Factor Authentication (2FA) verification.'
    );
  }

  return data[0];
}

