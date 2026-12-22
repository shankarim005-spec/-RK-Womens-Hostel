import { supabase, isSupabaseConfigured } from '../lib/supabase';

// Ephemeral in-memory storage for active MFA session
let activeMfaToken = null;
let activeMfaExpiresAt = null;

// Session storage key for maintaining verified session on page refresh within the same browser tab
const MFA_SESSION_STORAGE_KEY = 'rk_mfa_session_token';

/**
 * Initializes and retrieves cached MFA session from memory or current tab session
 */
export function getStoredMfaSession() {
  if (activeMfaToken && activeMfaExpiresAt && Date.now() < activeMfaExpiresAt) {
    return { token: activeMfaToken, expiresAt: activeMfaExpiresAt };
  }

  try {
    const raw = sessionStorage.getItem(MFA_SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.token && parsed.expiresAt && Date.now() < parsed.expiresAt) {
        activeMfaToken = parsed.token;
        activeMfaExpiresAt = parsed.expiresAt;
        return parsed;
      }
    }
  } catch {
    // Ignore storage parse errors
  }

  return null;
}

/**
 * Stores verified MFA session token in memory and tab session
 */
export function setStoredMfaSession(token, expiresAt) {
  activeMfaToken = token;
  activeMfaExpiresAt = typeof expiresAt === 'number' ? expiresAt : new Date(expiresAt).getTime();

  try {
    sessionStorage.setItem(
      MFA_SESSION_STORAGE_KEY,
      JSON.stringify({ token: activeMfaToken, expiresAt: activeMfaExpiresAt })
    );
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Clears stored MFA session completely
 */
export function clearStoredMfaSession() {
  activeMfaToken = null;
  activeMfaExpiresAt = null;
  try {
    sessionStorage.removeItem(MFA_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Dispatches a 6-digit MFA OTP code to the logged-in user's email via the secure Supabase Edge Function
 * There is only ONE atomic OTP issuance architecture: the send-mfa-otp Edge Function.
 * Direct database RPC fallback that bypasses email delivery is intentionally eliminated.
 */
export async function sendMfaOtp() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Please check your environment variables.');
  }

  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !session?.user) {
    throw new Error('No active user session found. Please enter your email and password first.');
  }

  try {
    const { data: edgeData, error: edgeError } = await supabase.functions.invoke('send-mfa-otp', {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (edgeError) {
      let serverError = edgeError.message || '';
      if (edgeError.context && typeof edgeError.context.json === 'function') {
        try {
          const errorJson = await edgeError.context.json();
          if (errorJson?.error) {
            serverError = errorJson.error;
          }
        } catch {
          // Ignore json parse error
        }
      }

      if (serverError.includes('Failed to send a request') || serverError.includes('404')) {
        throw new Error(
          'Supabase Edge Function "send-mfa-otp" is not deployed yet. Please deploy it using "npx supabase functions deploy send-mfa-otp".'
        );
      }

      throw new Error(serverError || 'Failed to dispatch verification code from server.');
    }

    if (!edgeData?.success) {
      throw new Error(edgeData?.error || 'Failed to dispatch verification code.');
    }

    return {
      success: true,
      email: edgeData.email || session.user.email,
      cooldownSeconds: edgeData.cooldown_seconds || 60,
      expiresInSeconds: edgeData.expires_in_seconds || 300,
      message: edgeData.message || `Verification code sent to ${session.user.email}`
    };
  } catch (err) {
    throw new Error(err.message || 'Unable to contact verification service. Please try again.');
  }
}

/**
 * Verifies the 6-digit OTP code against the server
 */
export async function verifyMfaOtp(rawOtp) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const cleanedOtp = String(rawOtp || '').trim();
  if (!/^\d{6}$/.test(cleanedOtp)) {
    return {
      success: false,
      error: 'Please enter a valid 6-digit verification code.'
    };
  }

  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !session?.user) {
    return {
      success: false,
      error: 'Session expired. Please log in again with your email and password.'
    };
  }

  const { data, error } = await supabase.rpc('verify_management_mfa_otp', {
    p_otp: cleanedOtp
  });

  if (error) {
    if (error.code === 'PGRST202' || error.message?.includes('does not exist')) {
      return {
        success: false,
        error: 'Supabase MFA functions not found. Please run the "supabase/mfa_setup.sql" script in your Supabase SQL Editor.'
      };
    }
    return {
      success: false,
      error: error.message || 'Server error verifying OTP code.'
    };
  }

  if (!data?.success) {
    return {
      success: false,
      error: data?.error || 'Invalid verification code.',
      attemptsLeft: data?.attempts_left
    };
  }

  const expiresAtMs = data.expires_at ? new Date(data.expires_at).getTime() : Date.now() + 8 * 60 * 60 * 1000;
  setStoredMfaSession(data.mfa_token, expiresAtMs);

  return {
    success: true,
    mfaToken: data.mfa_token,
    expiresAt: expiresAtMs
  };
}

/**
 * Validates active MFA session against Supabase
 */
export async function validateActiveMfaSession() {
  const cached = getStoredMfaSession();
  if (!cached?.token) {
    return { valid: false };
  }

  if (Date.now() >= cached.expiresAt) {
    clearStoredMfaSession();
    return { valid: false, reason: 'Session expired' };
  }

  if (!supabase || !isSupabaseConfigured) {
    return { valid: false };
  }

  try {
    const { data, error } = await supabase.rpc('check_management_mfa_session', {
      p_session_token: cached.token
    });

    if (error || !data?.valid) {
      clearStoredMfaSession();
      return { valid: false, reason: data?.reason || 'Invalid MFA session' };
    }

    return { valid: true };
  } catch {
    return { valid: false };
  }
}
