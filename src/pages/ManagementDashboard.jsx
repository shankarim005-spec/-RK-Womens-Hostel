import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { verifyManagementAuthorization } from '../services/authService';
import { fetchRooms, updateRoom } from '../services/roomsService';
import {
  LogOut,
  ShieldCheck,
  Bed,
  Users,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Loader2,
  Lock,
  Edit2,
  X,
  Check,
  Home,
  User,
  ChevronDown,
  CheckCircle2,
  Layers
} from 'lucide-react';

export default function ManagementDashboard({ onNavigate }) {
  const { user, loading: authLoading, isMfaVerified, signOut } = useAuth();

  const [isAuthorized, setIsAuthorized] = useState(null); // null = checking, true = authorized, false = denied
  const [authDeniedReason, setAuthDeniedReason] = useState('');
  
  const [roomsData, setRoomsData] = useState([]);
  const [_isLiveDb, setIsLiveDb] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [roomsError, setRoomsError] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [_lastRefreshed, setLastRefreshed] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Room Editing Modal / State
  const [editingRoom, setEditingRoom] = useState(null);
  const [editRoomNumber, setEditRoomNumber] = useState('');
  const [editRoomType, setEditRoomType] = useState('');
  const [editCapacity, setEditCapacity] = useState(1);
  const [editOccupiedBeds, setEditOccupiedBeds] = useState(0);
  const [editMonthlyFee, setEditMonthlyFee] = useState(0);
  const [isSavingRoom, setIsSavingRoom] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [saveErrorMsg, setSaveErrorMsg] = useState('');

  // 1. Session & Authorization Guard on page load and refresh
  useEffect(() => {
    let isMounted = true;

    // Check preview query parameter for development / inspection
    const isPreview = typeof window !== 'undefined' && window.location.search.includes('preview=true');

    if (!authLoading) {
      if ((!user || !isMfaVerified) && !isPreview) {
        // Unauthenticated or 2FA not completed -> redirect to login
        onNavigate('/management-login');
        return;
      }

      if (isPreview && !user) {
        setIsAuthorized(true);
        return;
      }

      // Check management authorization (authentication != authorization)
      verifyManagementAuthorization(user).then((result) => {
        if (!isMounted) return;
        if (result.isAuthorized) {
          setIsAuthorized(true);
        } else {
          setIsAuthorized(false);
          setAuthDeniedReason(result.reason || 'Account not authorized for management access.');
        }
      });
    }

    return () => {
      isMounted = false;
    };
  }, [user, authLoading, isMfaVerified, onNavigate]);

  // 2. Fetch room inventory from existing Supabase Rooms table
  const loadRooms = useCallback(async () => {
    setLoadingRooms(true);
    setRoomsError(null);
    try {
      const res = await fetchRooms();
      setRoomsData(res.rooms || []);
      setIsLiveDb(res.isLive);
      setRoomsError(res.error);
      setLastRefreshed(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err) {
      setRoomsError(err.message || 'Failed to fetch rooms');
    } finally {
      setLoadingRooms(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      loadRooms();
    }
  }, [isAuthorized, loadRooms]);

  // 3. Handle Logout -> Redirect to public homepage ('/')
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
      onNavigate('/');
    } catch (err) {
      console.error('Logout error:', err);
      onNavigate('/');
    } finally {
      setIsLoggingOut(false);
    }
  };

  // 4. Handle Opening Room Edit Modal - Populates all 5 editable fields
  const handleOpenEdit = (room) => {
    setEditingRoom(room);
    setEditRoomNumber(room.room_number ? String(room.room_number) : '');
    setEditRoomType(room.raw_room_type || room.title || '');
    setEditCapacity(room.capacity ?? 1);
    setEditOccupiedBeds(room.occupied_beds ?? 0);
    setEditMonthlyFee(room.monthly_fee ?? (Number(String(room.rent || '').replace(/[^\d]/g, '')) || 0));
    setSaveSuccessMsg('');
    setSaveErrorMsg('');
  };

  // 5. Handle Room Update Save with strict validation
  const handleSaveRoomUpdate = async (e) => {
    e.preventDefault();
    if (!editingRoom) return;

    if (!isAuthorized || (!isMfaVerified && !(typeof window !== 'undefined' && window.location.search.includes('preview=true')))) {
      setSaveErrorMsg('Unauthorized: Only verified management users with two-factor authentication can update room data.');
      return;
    }

    setSaveErrorMsg('');
    setSaveSuccessMsg('');

    // Field 1 & 2: Required non-empty strings
    const trimmedNumber = String(editRoomNumber || '').trim();
    if (!trimmedNumber) {
      setSaveErrorMsg('Room number is required.');
      return;
    }

    const trimmedType = String(editRoomType || '').trim();
    if (!trimmedType) {
      setSaveErrorMsg('Room type is required.');
      return;
    }

    // Field 3: Total capacity must be a positive integer (> 0)
    const capacityNum = parseInt(editCapacity, 10);
    if (isNaN(capacityNum) || capacityNum <= 0) {
      setSaveErrorMsg('Total capacity must be a positive integer greater than 0.');
      return;
    }

    // Field 4: Occupied beds must be between 0 and capacity
    const occupiedNum = parseInt(editOccupiedBeds, 10);
    if (isNaN(occupiedNum) || occupiedNum < 0) {
      setSaveErrorMsg('Occupied beds cannot be negative.');
      return;
    }

    if (occupiedNum > capacityNum) {
      setSaveErrorMsg(`Occupied beds (${occupiedNum}) cannot exceed total room capacity (${capacityNum}).`);
      return;
    }

    // Field 5: Monthly rent must not be negative
    const feeNum = parseFloat(editMonthlyFee);
    if (isNaN(feeNum) || feeNum < 0) {
      setSaveErrorMsg('Monthly rent must be a valid non-negative number.');
      return;
    }

    setIsSavingRoom(true);

    try {
      const updates = {
        room_number: trimmedNumber,
        room_type: trimmedType,
        capacity: capacityNum,
        occupied_beds: occupiedNum,
        monthly_fee: feeNum
      };

      await updateRoom(editingRoom.id, updates);

      setSaveSuccessMsg(`Room ${trimmedNumber} updated successfully!`);
      
      // Reload live room inventory and recalculate all metrics
      await loadRooms();
      
      // Close modal after brief success confirmation
      setTimeout(() => {
        setEditingRoom(null);
      }, 1200);
    } catch (err) {
      console.error('Failed to update room:', err);
      const msg = err.message || '';
      if (msg.includes('row-level security') || msg.includes('RLS') || err.code === '42501') {
        setSaveErrorMsg('Supabase RLS Blocked: Your account lacks UPDATE permission on the "Rooms" table. Please apply the RLS update policy.');
      } else {
        setSaveErrorMsg(msg || 'Failed to update room in Supabase.');
      }
    } finally {
      setIsSavingRoom(false);
    }
  };

  // Dynamic calculations from actual room data
  const totalRooms = roomsData.length;
  const totalCapacity = useMemo(() => {
    return roomsData.reduce((acc, r) => acc + (Number(r.capacity) || 0), 0);
  }, [roomsData]);

  const totalOccupied = useMemo(() => {
    return roomsData.reduce((acc, r) => acc + (Number(r.occupied_beds) || 0), 0);
  }, [roomsData]);

  const totalAvailable = useMemo(() => {
    return Math.max(0, totalCapacity - totalOccupied);
  }, [totalCapacity, totalOccupied]);

  const occupancyRate = useMemo(() => {
    return totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;
  }, [totalCapacity, totalOccupied]);

  const availableRate = useMemo(() => {
    return Math.max(0, 100 - occupancyRate);
  }, [occupancyRate]);

  // Group rooms by type for "Room Type Wise Occupancy" table
  const roomTypeGroups = useMemo(() => {
    const map = new Map();

    roomsData.forEach((room) => {
      const rawType = room.raw_room_type || room.title || (room.capacity ? `${room.capacity}-Sharing` : 'Standard');
      // Normalize clean title: strip extra parentheses and room numbers
      const cleanType = rawType.replace(/\(.*\)/, '').replace(/Room\s*\d+/i, '').trim() || 'Standard';

      const cap = Number(room.capacity) || 1;
      const occ = Number(room.occupied_beds) || 0;
      const avail = Math.max(0, cap - occ);

      if (!map.has(cleanType)) {
        map.set(cleanType, {
          typeName: cleanType,
          roomCount: 0,
          totalBeds: 0,
          occupiedBeds: 0,
          availableBeds: 0
        });
      }

      const item = map.get(cleanType);
      item.roomCount += 1;
      item.totalBeds += cap;
      item.occupiedBeds += occ;
      item.availableBeds += avail;
    });

    return Array.from(map.values()).map((item) => {
      const rate = item.totalBeds > 0 ? Math.round((item.occupiedBeds / item.totalBeds) * 100) : 0;
      return {
        ...item,
        occupancyRate: rate
      };
    });
  }, [roomsData]);

  // Donut chart geometry calculations (viewBox: 0 0 240 240, center: 120, 120, radius: 82)
  const donutRadius = 82;
  const donutCircumference = 2 * Math.PI * donutRadius; // ~515.22
  const occupiedLength = totalCapacity > 0 ? (totalOccupied / totalCapacity) * donutCircumference : 0;
  const availableLength = totalCapacity > 0 ? (totalAvailable / totalCapacity) * donutCircumference : 0;

  // Loading Screen while session or authorization is being verified
  if (authLoading || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-[#FFF9F2] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#8B3E18] text-[#FFF9F2] flex items-center justify-center shadow-lg mb-4 animate-pulse">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div className="flex items-center gap-2.5 text-[#321B15] font-semibold text-lg">
          <Loader2 className="w-5 h-5 animate-spin text-[#8B3E18]" />
          <span>Verifying Management Authorization...</span>
        </div>
        <p className="text-xs text-[#76665D] mt-2">Checking Supabase session & management security privileges</p>
      </div>
    );
  }

  // Unauthorized Screen if user signed in but is NOT authorized as management
  if (isAuthorized === false) {
    return (
      <div className="min-h-screen bg-[#FFF9F2] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-red-200 shadow-xl text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="font-serif-display text-2xl font-bold text-[#321B15]">
            Access Denied
          </h2>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-700 bg-red-50 border border-red-200 py-1 px-3 rounded-full inline-block mt-2">
            Unauthorized User
          </p>
          <p className="text-sm text-[#76665D] mt-4 leading-relaxed">
            {authDeniedReason || `You are logged in as ${user?.email}, but this account is not granted management permissions.`}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 px-4 rounded-lg bg-[#8B3E18] hover:bg-[#6E3113] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer"
            >
              Sign Out & Return to Homepage
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/management-login')}
              className="w-full py-2.5 px-4 rounded-lg bg-[#FFF9F2] hover:bg-[#F3E5D5] text-[#321B15] text-xs font-semibold transition-colors border border-[#EADBCE] cursor-pointer"
            >
              Switch Management Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-[#321B15] flex flex-col selection:bg-[#8B3E18] selection:text-[#FFF9F2]">
      
      {/* 1. Header: Clean logo with NO decorative leaves/botanicals */}
      <header className="bg-white border-b border-[#EADBCE] sticky top-0 z-40">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          
          {/* Logo & Brand Name - Minimal, Elegant Architectural Emblem */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FAF5EE] border border-[#EADBCE] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-[#8B3E18]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 10.5L12 3l9 7.5" />
                <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                <path d="M10 21v-6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v6" />
              </svg>
            </div>
            <span className="font-serif-display text-xl sm:text-2xl font-bold tracking-tight text-[#3B1F14]">
              RK Women&apos;s Hostel
            </span>
          </div>

          {/* Right Action Controls: Email, Management Badge, Public Site, Log Out */}
          <div className="flex items-center gap-2.5 sm:gap-4 flex-wrap">
            
            {/* User Avatar + Email + Management Badge */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#374151] text-white flex items-center justify-center shrink-0 shadow-2xs">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <div className="hidden sm:flex flex-col items-start leading-tight">
                <span className="text-xs sm:text-sm font-bold text-[#321B15]">
                  {user?.email || 'admin@rkhostel.com'}
                </span>
                <span className="inline-flex items-center gap-1 bg-[#8B3E18] text-white text-[10px] font-semibold px-2 py-0.5 rounded-full mt-0.5">
                  <span>Management</span>
                  <ChevronDown className="w-3 h-3 text-white" />
                </span>
              </div>
            </div>

            {/* Public Site Button */}
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg border border-[#8B3E18] text-[#8B3E18] hover:bg-[#F3E5D5]/50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              title="Return to the live public resident-facing site"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </button>

            {/* Log Out Button */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-[#8B3E18] hover:bg-[#6E3113] text-white text-xs sm:text-sm font-semibold transition-colors shadow-2xs disabled:opacity-60 cursor-pointer"
              title="Log out and return to the public homepage"
            >
              {isLoggingOut ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
              ) : (
                <LogOut className="w-3.5 h-3.5 text-white" />
              )}
              <span>{isLoggingOut ? 'Signing Out...' : 'Log Out'}</span>
            </button>

          </div>
        </div>
      </header>

      {/* 2. Main Layout: Sidebar on the left + Main Content on the right */}
      <div className="flex-1 flex flex-col md:flex-row w-full max-w-[1600px] mx-auto">
        
        {/* Left Sidebar Navigation */}
        <aside className="w-full md:w-56 lg:w-60 shrink-0 p-4 md:p-6 space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer text-left ${
              activeTab === 'dashboard'
                ? 'bg-[#F3E5D5] text-[#3B1F14]'
                : 'text-[#76665D] hover:text-[#321B15] hover:bg-[#F3E5D5]/40'
            }`}
          >
            <Home className="w-4 h-4 shrink-0 text-[#3B1F14]" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('rooms');
              const el = document.getElementById('room-inventory');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer text-left ${
              activeTab === 'rooms'
                ? 'bg-[#F3E5D5] text-[#3B1F14] font-bold'
                : 'text-[#76665D] hover:text-[#321B15] hover:bg-[#F3E5D5]/40'
            }`}
          >
            <Bed className="w-4 h-4 shrink-0 text-[#76665D]" />
            <span>Room Management</span>
          </button>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-7">
          
          {/* Main Heading and Subtitle */}
          <div>
            <h1 className="font-serif-display text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#3B1F14] tracking-tight">
              Management Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-[#76665D] mt-1">
              Live room inventory, bed occupancy analytics and rate administration
            </p>
          </div>

          {/* 1. Four Summary Cards at the Top */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            
            {/* Total Rooms */}
            <div className="bg-white border border-[#EADBCE] rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#76665D]">Total Rooms</span>
                <div className="w-8 h-8 rounded-lg bg-[#FAF5EE] text-[#3B1F14] flex items-center justify-center shrink-0">
                  <Home className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-serif-display font-bold text-[#3B1F14]">
                  {loadingRooms ? '—' : totalRooms}
                </div>
                <div className="text-[11px] text-[#76665D] mt-0.5">
                  Configured Wings
                </div>
              </div>
            </div>

            {/* Total Capacity */}
            <div className="bg-white border border-[#EADBCE] rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#76665D]">Total Capacity</span>
                <div className="w-8 h-8 rounded-lg bg-[#FAF5EE] text-[#8B3E18] flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-serif-display font-bold text-[#3B1F14]">
                  {loadingRooms ? '—' : totalCapacity}
                </div>
                <div className="text-[11px] text-[#76665D] mt-0.5">
                  Total Hostel Beds
                </div>
              </div>
            </div>

            {/* Available Beds */}
            <div className="bg-white border border-[#EADBCE] rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#76665D]">Available Beds</span>
                <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] text-[#B98A63] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-serif-display font-bold text-[#3B1F14]">
                  {loadingRooms ? '—' : totalAvailable}
                </div>
                <div className="text-[11px] text-[#76665D] mt-0.5">
                  {loadingRooms ? '—' : `${availableRate}% Vacant`}
                </div>
              </div>
            </div>

            {/* Occupied Beds */}
            <div className="bg-white border border-[#F0DCD8] rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#76665D]">Occupied Beds</span>
                <div className="w-8 h-8 rounded-lg bg-[#FDF6F5] text-[#8B3E18] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-serif-display font-bold text-[#8B3E18]">
                  {loadingRooms ? '—' : totalOccupied}
                </div>
                <div className="text-[11px] text-[#76665D] mt-0.5">
                  {loadingRooms ? '—' : `${occupancyRate}% Occupied`}
                </div>
              </div>
            </div>

          </div>

          {/* 2. Side-by-Side: Room Occupancy Overview (Left) & Room Type Wise Occupancy (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            
            {/* LEFT: Room Occupancy Overview Donut Chart */}
            <div className="bg-white border border-[#EADBCE] rounded-2xl p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-3.5 border-b border-[#F0E2D4]">
                  <div>
                    <h2 className="font-serif-display text-base sm:text-lg font-bold text-[#3B1F14]">
                      Room Occupancy Overview
                    </h2>
                    <p className="text-xs text-[#76665D] mt-0.5">
                      Live capacity utilization ratio
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FAF5EE] text-[#8B3E18] border border-[#EADBCE]">
                    <span className="w-2 h-2 rounded-full bg-[#8B3E18] animate-pulse"></span>
                    <span>Live Sync</span>
                  </span>
                </div>

                {/* Donut Chart Visual */}
                <div className="py-4 flex flex-col items-center justify-center">
                  <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 240 240">
                      {/* Background circular track */}
                      <circle
                        cx="120"
                        cy="120"
                        r={donutRadius}
                        fill="none"
                        stroke="#F5EBE1"
                        strokeWidth="24"
                      />
                      
                      {/* Available Beds Segment (Soft Golden Beige) */}
                      {totalCapacity > 0 && availableLength > 0 && (
                        <circle
                          cx="120"
                          cy="120"
                          r={donutRadius}
                          fill="none"
                          stroke="#D4A373"
                          strokeWidth="24"
                          strokeDasharray={`${availableLength} ${donutCircumference}`}
                          strokeDashoffset={-occupiedLength}
                          strokeLinecap="round"
                          className="transition-all duration-700 ease-out"
                        />
                      )}

                      {/* Occupied Beds Segment (Terracotta) */}
                      {totalCapacity > 0 && occupiedLength > 0 && (
                        <circle
                          cx="120"
                          cy="120"
                          r={donutRadius}
                          fill="none"
                          stroke="#8B3E18"
                          strokeWidth="24"
                          strokeDasharray={`${occupiedLength} ${donutCircumference}`}
                          strokeDashoffset="0"
                          strokeLinecap="round"
                          className="transition-all duration-700 ease-out"
                        />
                      )}
                    </svg>

                    {/* Donut Center Display */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
                      <span className="font-serif-display text-3xl sm:text-4xl font-bold text-[#3B1F14] leading-none">
                        {loadingRooms ? '—' : `${occupancyRate}%`}
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#76665D] mt-1.5">
                        Occupancy
                      </span>
                      <span className="text-[11px] font-semibold text-[#8B3E18] mt-0.5">
                        {loadingRooms ? 'Loading beds...' : `${totalOccupied} of ${totalCapacity} Beds`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Breakdown Pills */}
              <div className="space-y-2.5 pt-3 border-t border-[#F0E2D4]">
                <div className="grid grid-cols-2 gap-2.5">
                  
                  {/* Occupied Pill */}
                  <div className="p-2.5 bg-[#FDF6F5] border border-[#F0DCD8] rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#8B3E18] shrink-0"></span>
                      <span className="text-xs font-semibold text-[#321B15]">Occupied</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-[#8B3E18]">
                        {loadingRooms ? '—' : `${totalOccupied} Beds`}
                      </div>
                      <div className="text-[10px] text-[#76665D]">
                        {loadingRooms ? '—' : `${occupancyRate}%`}
                      </div>
                    </div>
                  </div>

                  {/* Available Pill */}
                  <div className="p-2.5 bg-[#FAF7F2] border border-[#EADBCE] rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#D4A373] shrink-0"></span>
                      <span className="text-xs font-semibold text-[#321B15]">Available</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-[#3B1F14]">
                        {loadingRooms ? '—' : `${totalAvailable} Beds`}
                      </div>
                      <div className="text-[10px] text-[#76665D]">
                        {loadingRooms ? '—' : `${availableRate}%`}
                      </div>
                    </div>
                  </div>

                </div>

                {/* Card Footer Subtext */}
                <div className="p-2 bg-[#FAF5EE] rounded-xl border border-[#EADBCE]/80 text-center text-xs text-[#76665D]">
                  <span className="font-semibold text-[#321B15]">Total Capacity:</span> {loadingRooms ? '—' : `${totalCapacity} beds`} across {loadingRooms ? '—' : `${totalRooms} rooms`}
                </div>
              </div>
            </div>

            {/* RIGHT: Room Type Wise Occupancy Table - Minimized without empty space */}
            <div className="bg-white border border-[#EADBCE] rounded-2xl p-5 sm:p-6 shadow-2xs">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#F0E2D4]">
                <div>
                  <h2 className="font-serif-display text-base sm:text-lg font-bold text-[#3B1F14]">
                    Room Type Wise Occupancy
                  </h2>
                  <p className="text-xs text-[#76665D] mt-0.5">
                    Breakdown by room configuration & sharing type
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#76665D] px-2.5 py-1 rounded-full bg-[#FAF5EE] border border-[#EADBCE]">
                  {roomTypeGroups.length} Categories
                </span>
              </div>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#EADBCE] text-[#76665D] font-bold">
                      <th className="py-2.5 pr-2 font-semibold">Room Type</th>
                      <th className="py-2.5 px-2 text-center font-semibold">Rooms</th>
                      <th className="py-2.5 px-2 text-center font-semibold">Beds</th>
                      <th className="py-2.5 px-2 text-center font-semibold">Occ.</th>
                      <th className="py-2.5 px-2 text-center font-semibold">Avail.</th>
                      <th className="py-2.5 pl-2 text-right font-semibold">Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E2D4]">
                    {loadingRooms ? (
                      <tr>
                        <td colSpan="6" className="py-6 text-center text-[#76665D]">
                          <Loader2 className="w-4 h-4 animate-spin text-[#8B3E18] mx-auto mb-1" />
                          <span>Loading occupancy...</span>
                        </td>
                      </tr>
                    ) : roomTypeGroups.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-6 text-center text-[#76665D]">
                          No room type records found.
                        </td>
                      </tr>
                    ) : (
                      roomTypeGroups.map((group) => (
                        <tr key={group.typeName} className="hover:bg-[#FAF5EE]/60 transition-colors">
                          <td className="py-2.5 pr-2 font-bold text-[#321B15] whitespace-nowrap">
                            {group.typeName}
                          </td>
                          <td className="py-2.5 px-2 text-center text-[#76665D]">
                            {group.roomCount}
                          </td>
                          <td className="py-2.5 px-2 text-center text-[#76665D]">
                            {group.totalBeds}
                          </td>
                          <td className="py-2.5 px-2 text-center font-bold text-[#8B3E18]">
                            {group.occupiedBeds}
                          </td>
                          <td className="py-2.5 px-2 text-center text-[#321B15]">
                            {group.availableBeds}
                          </td>
                          <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              group.occupancyRate >= 80
                                ? 'bg-[#FDF6F5] text-[#8B3E18] border border-[#F0DCD8]'
                                : 'bg-[#FAF5EE] text-[#3B1F14] border border-[#EADBCE]'
                            }`}>
                              {group.occupancyRate}%
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* =========================================================================
              ROOM INVENTORY & MANAGEMENT: Live Supabase Table + Updates
             ========================================================================= */}
          <div id="room-inventory" className="bg-white border border-[#EADBCE] rounded-2xl shadow-2xs overflow-hidden">
            
            {/* Card Header with Refresh Inventory Button */}
            <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#F0E2D4]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5EE] border border-[#EADBCE] flex items-center justify-center text-[#8B3E18]">
                  <Bed className="w-5 h-5 text-[#8B3E18]" />
                </div>
                <div>
                  <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#3B1F14]">
                    Room Inventory & Management
                  </h2>
                  <p className="text-xs text-[#76665D] mt-0.5">
                    Individual room status, bed availability and monthly rent administration
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={loadRooms}
                disabled={loadingRooms}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8B3E18] hover:bg-[#6E3113] text-white text-xs sm:text-sm font-semibold shadow-2xs disabled:opacity-60 cursor-pointer transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loadingRooms ? 'animate-spin' : ''}`} />
                <span>Refresh Inventory</span>
              </button>
            </div>

            {/* Notice / Error if database error occurred */}
            {roomsError && (
              <div className="mx-6 my-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Database notice: {roomsError}. Displaying current records.</span>
              </div>
            )}

            {/* Room Table */}
            <div className="overflow-x-auto">
              {loadingRooms ? (
                <div className="p-12 text-center text-[#76665D]">
                  <Loader2 className="w-6 h-6 animate-spin text-[#8B3E18] mx-auto mb-2" />
                  <p className="text-xs font-medium">Loading room records from Supabase...</p>
                </div>
              ) : roomsData.length === 0 ? (
                <div className="p-12 text-center text-[#76665D]">
                  <p className="text-sm font-medium">No room records found.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#FAF5EE] border-b border-[#EADBCE] text-[#321B15] font-bold text-xs uppercase tracking-wider">
                      <th className="py-3.5 px-4 sm:px-6">Room No.</th>
                      <th className="py-3.5 px-4">Room Type</th>
                      <th className="py-3.5 px-4 text-center">Total Beds</th>
                      <th className="py-3.5 px-4 text-center">Occupied</th>
                      <th className="py-3.5 px-4 text-center">Available</th>
                      <th className="py-3.5 px-4">Monthly Rent (₹)</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 sm:px-6 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E2D4]">
                    {roomsData.map((room, idx) => {
                      const roomNum = room.room_number ? String(room.room_number) : String(idx + 101);
                      const rawType = room.raw_room_type || room.title || (room.capacity ? `${room.capacity}-Sharing` : '2-Sharing');
                      const displayType = rawType.replace(/\(.*\)/, '').replace(/Room\s*\d+/i, '').trim();
                      const totalBeds = Number(room.capacity) || 1;
                      const occupied = Number(room.occupied_beds) || 0;
                      const available = Math.max(0, totalBeds - occupied);
                      const isAvailable = available > 0;
                      const rentNumber = room.monthly_fee 
                        ? Number(room.monthly_fee) 
                        : (Number(String(room.rent || '').replace(/[^\d]/g, '')) || 7000);

                      return (
                        <tr key={room.id} className="hover:bg-[#FAF5EE]/60 transition-colors">
                          <td className="py-3.5 px-4 sm:px-6 text-[#321B15] font-bold">
                            {roomNum}
                          </td>
                          <td className="py-3.5 px-4 text-[#76665D] font-medium">
                            {displayType || `${totalBeds}-Sharing`}
                          </td>
                          <td className="py-3.5 px-4 text-center text-[#321B15]">
                            {totalBeds}
                          </td>
                          <td className="py-3.5 px-4 text-center text-[#8B3E18] font-bold">
                            {occupied}
                          </td>
                          <td className="py-3.5 px-4 text-center text-[#321B15]">
                            {available}
                          </td>
                          <td className="py-3.5 px-4 text-[#321B15] font-semibold">
                            ₹{rentNumber.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                              isAvailable
                                ? 'bg-[#DCFCE7] text-[#16A34A]'
                                : 'bg-[#FEE2E2] text-[#DC2626]'
                            }`}>
                              {isAvailable ? 'Available' : 'Occupied'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 sm:px-6 text-right">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(room)}
                              className="inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-lg bg-[#8B3E18] hover:bg-[#6E3113] text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                              title="Update room details"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Update</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

          </div>

        </main>

      </div>

      {/* 3. Room Update Modal: Fully integrated with Supabase updates */}
      {editingRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-cinematic-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-[#EADBCE] shadow-2xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto animate-modal-pop">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0E2D4]">
              <div>
                <h3 className="font-serif-display text-xl sm:text-2xl font-bold text-[#3B1F14]">
                  Edit Room {editRoomNumber || editingRoom.room_number}
                </h3>
                <p className="text-xs text-[#76665D] mt-0.5">
                  Update live inventory in Supabase
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRoom(null)}
                className="p-1.5 rounded-lg text-[#76665D] hover:text-[#321B15] hover:bg-[#F3E5D5] transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {saveErrorMsg && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start gap-2 animate-fadeIn">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">{saveErrorMsg}</span>
              </div>
            )}

            {saveSuccessMsg && (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2 animate-fadeIn">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-semibold">{saveSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveRoomUpdate} className="mt-5 space-y-4">
              {/* 2-Column Grid for Room Number & Room Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Field 1: Room Number */}
                <div>
                  <label className="block text-xs font-bold text-[#321B15] uppercase tracking-wider mb-1.5">
                    Room Number *
                  </label>
                  <input
                    type="text"
                    value={editRoomNumber}
                    onChange={(e) => setEditRoomNumber(e.target.value)}
                    placeholder="e.g. 101"
                    className="w-full py-2.5 px-3.5 rounded-xl border border-[#EADBCE] bg-[#FFF9F2]/60 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#8B3E18] focus:border-[#8B3E18]"
                    required
                  />
                </div>

                {/* Field 2: Room Type */}
                <div>
                  <label className="block text-xs font-bold text-[#321B15] uppercase tracking-wider mb-1.5">
                    Room Type *
                  </label>
                  <input
                    type="text"
                    value={editRoomType}
                    onChange={(e) => setEditRoomType(e.target.value)}
                    placeholder="e.g. 2-Sharing AC"
                    className="w-full py-2.5 px-3.5 rounded-xl border border-[#EADBCE] bg-[#FFF9F2]/60 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#8B3E18] focus:border-[#8B3E18]"
                    required
                  />
                </div>
              </div>

              {/* 2-Column Grid for Capacity & Occupied Beds */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Field 3: Total Capacity */}
                <div>
                  <label className="block text-xs font-bold text-[#321B15] uppercase tracking-wider mb-1.5">
                    Total Capacity (Beds) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={editCapacity}
                    onChange={(e) => setEditCapacity(e.target.value)}
                    className="w-full py-2.5 px-3.5 rounded-xl border border-[#EADBCE] bg-[#FFF9F2]/60 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#8B3E18] focus:border-[#8B3E18]"
                    required
                  />
                </div>

                {/* Field 4: Occupied Beds */}
                <div>
                  <label className="block text-xs font-bold text-[#321B15] uppercase tracking-wider mb-1.5">
                    Occupied Beds *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={Math.max(0, parseInt(editCapacity || 0, 10))}
                    step="1"
                    value={editOccupiedBeds}
                    onChange={(e) => setEditOccupiedBeds(e.target.value)}
                    className="w-full py-2.5 px-3.5 rounded-xl border border-[#EADBCE] bg-[#FFF9F2]/60 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#8B3E18] focus:border-[#8B3E18]"
                    required
                  />
                </div>
              </div>

              {/* Dynamic Availability Indicator */}
              <div className="p-3 bg-[#FFF9F2] rounded-xl border border-[#EADBCE] flex items-center justify-between text-xs">
                <span className="text-[#76665D] font-medium">Calculated Available Beds:</span>
                <span className={`font-bold px-2.5 py-0.5 rounded-full text-xs ${
                  Math.max(0, parseInt(editCapacity || 0, 10) - parseInt(editOccupiedBeds || 0, 10)) > 0
                    ? 'bg-[#DCFCE7] text-[#16A34A]'
                    : 'bg-[#FEE2E2] text-[#DC2626]'
                }`}>
                  {Math.max(0, parseInt(editCapacity || 0, 10) - parseInt(editOccupiedBeds || 0, 10))} Beds Open
                </span>
              </div>

              {/* Field 5: Monthly Rent */}
              <div>
                <label className="block text-xs font-bold text-[#321B15] uppercase tracking-wider mb-1.5">
                  Monthly Rent (₹ per person) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={editMonthlyFee}
                  onChange={(e) => setEditMonthlyFee(e.target.value)}
                  placeholder="e.g. 7000"
                  className="w-full py-2.5 px-3.5 rounded-xl border border-[#EADBCE] bg-[#FFF9F2]/60 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#8B3E18] focus:border-[#8B3E18]"
                  required
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#F0E2D4]">
                <button
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  disabled={isSavingRoom}
                  className="py-2 px-4 rounded-lg text-xs font-bold text-[#76665D] hover:bg-[#F3E5D5] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingRoom}
                  className="py-2 px-5 rounded-lg bg-[#8B3E18] hover:bg-[#6E3113] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md hover:shadow-lg disabled:opacity-60 flex items-center gap-2 cursor-pointer"
                >
                  {isSavingRoom ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
