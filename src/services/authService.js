import { supabase, isSupabaseConfigured } from '../lib/supabase';

/**
 * Validates whether an authenticated Supabase user is explicitly authorized for management.
 *
 * Requirements:
 * 1. A valid Supabase login alone DOES NOT grant management permissions.
 * 2. Does NOT guess or grant access to arbitrary email patterns.
 * 3. Does NOT query unverified tables that do not exist in the database schema.
 * 4. Checks explicit role assigned in Supabase Auth metadata (app_metadata or user_metadata).
 * 5. Supports explicit VITE_MANAGEMENT_EMAILS environment variable configuration.
 *
 * @param {object} user - Supabase user object containing id, email, app_metadata, user_metadata
 * @returns {Promise<{ isAuthorized: boolean, role?: string, reason?: string }>}
 */
export async function verifyManagementAuthorization(user) {
  if (!user || !user.id) {
    return { 
      isAuthorized: false, 
      reason: 'No authenticated user session found.' 
    };
  }

  // 1. Check explicit management role in app_metadata (immutable by users; set only by Supabase Admin / SQL)
  const appRole = String(user.app_metadata?.role || '').trim().toLowerCase();
  if (appRole === 'management' || appRole === 'admin') {
    return { 
      isAuthorized: true, 
      role: appRole,
      source: 'app_metadata'
    };
  }

  // 2. NOTE: user_metadata is intentionally NOT trusted for authorization because it can be 
  // edited by the client (supabase.auth.updateUser). Only app_metadata or server-side allowlists are honored.

  // 3. Check explicit management email in VITE_MANAGEMENT_EMAILS (server/build-time allowlist)
  const envEmails = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_MANAGEMENT_EMAILS : undefined;
  if (envEmails) {
    const allowedList = envEmails
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    const userEmail = (user.email || '').trim().toLowerCase();
    if (userEmail && allowedList.includes(userEmail)) {
      return { 
        isAuthorized: true, 
        role: 'management',
        source: 'env_allowlist'
      };
    }
  }

  // User is authenticated in Supabase but lacks explicit management authorization
  return {
    isAuthorized: false,
    reason: `Access Denied: The account "${user.email}" (User ID: ${user.id}) does not have management permissions assigned. Please assign the 'management' role in Supabase Auth to enable access.`
  };
}

/**
 * Dispatches a password reset link to the user's email via native Supabase Auth.
 * Avoids user enumeration by returning a standardized, neutral confirmation message.
 *
 * @param {string} rawEmail - Email address requesting password recovery
 * @returns {Promise<{ success: boolean, message: string }>}
 */
export async function sendPasswordResetEmail(rawEmail) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase client is not configured. Please check your environment variables.');
  }

  const trimmedEmail = String(rawEmail || '').trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  const redirectUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/reset-password`
    : undefined;

  const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
    redirectTo: redirectUrl,
  });

  if (error) {
    const errorMsg = (error.message || '').toLowerCase();
    const status = error.status || 0;

    if (status === 429 || errorMsg.includes('rate limit') || errorMsg.includes('over_email_send_rate_limit')) {
      throw new Error('Rate limit exceeded. For security, please wait a minute before requesting another reset link.');
    }

    if (errorMsg.includes('email not confirmed')) {
      throw new Error('This email address has not been confirmed yet in Supabase Auth.');
    }

    // Generic error fallback for network or unexpected issues
    throw new Error(error.message || 'Unable to process reset request. Please try again.');
  }

  return {
    success: true,
    message: 'If this email is registered, a password reset link has been sent. Please check your inbox and click the link to proceed.',
  };
}

/**
 * Updates user password during an active recovery session.
 * Enforces strong password criteria client-side before calling Supabase Auth.
 *
 * @param {string} newPassword - New password to set
 * @returns {Promise<{ success: boolean }>}
 */
export async function updatePasswordAfterRecovery(newPassword) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase client is not configured.');
  }

  if (!newPassword || newPassword.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  if (!/[A-Z]/.test(newPassword)) {
    throw new Error('Password must contain at least one uppercase letter (A-Z).');
  }

  if (!/[a-z]/.test(newPassword)) {
    throw new Error('Password must contain at least one lowercase letter (a-z).');
  }

  if (!/[0-9\W]/.test(newPassword)) {
    throw new Error('Password must contain at least one number (0-9) or special character.');
  }

  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    const errorMsg = (error.message || '').toLowerCase();
    if (errorMsg.includes('should be different')) {
      throw new Error('New password must be different from your previous password.');
    }
    throw new Error(error.message || 'Failed to update password. Please try again.');
  }

  return {
    success: true,
    user: data.user,
  };
}
