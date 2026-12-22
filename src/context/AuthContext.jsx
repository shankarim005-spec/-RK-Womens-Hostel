import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  getStoredMfaSession, 
  clearStoredMfaSession, 
  sendMfaOtp, 
  verifyMfaOtp 
} from '../services/mfaService';
import {
  sendPasswordResetEmail,
  updatePasswordAfterRecovery
} from '../services/authService';

const AuthContext = createContext({
  user: null,
  session: null,
  loading: true,
  isConfigured: false,
  isMfaVerified: false,
  mfaPending: false,
  mfaEmail: '',
  isPasswordRecovery: false,
  signIn: async () => {},
  sendMfaCode: async () => {},
  verifyMfaCode: async () => {},
  cancelMfa: async () => {},
  signOut: async () => {},
  requestPasswordReset: async () => {},
  resetPassword: async () => {},
});

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMfaVerified, setIsMfaVerified] = useState(false);
  const [mfaPending, setMfaPending] = useState(false);
  const [mfaEmail, setMfaEmail] = useState('');
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    // Check active session on initial load
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.warn('Supabase auth session error:', error.message);
      }
      const activeUser = data?.session?.user ?? null;
      setSession(data?.session ?? null);
      setUser(activeUser);

      // Validate if current session has already verified MFA in this tab
      if (activeUser) {
        const stored = getStoredMfaSession();
        if (stored && stored.token && Date.now() < stored.expiresAt) {
          setIsMfaVerified(true);
        } else {
          setIsMfaVerified(false);
        }
      } else {
        setIsMfaVerified(false);
        clearStoredMfaSession();
      }

      setLoading(false);
    }).catch((err) => {
      console.warn('Failed to load session:', err);
      setLoading(false);
    });

    // Listen to authentication state changes (SIGN_IN, SIGN_OUT, PASSWORD_RECOVERY, TOKEN_REFRESHED)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, currentSession) => {
      setSession(currentSession ?? null);
      setUser(currentSession?.user ?? null);

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        // Ensure recovery session NEVER bypasses MFA or enters dashboard directly
        setIsMfaVerified(false);
        setMfaPending(false);
      } else if (event === 'SIGNED_OUT' || !currentSession?.user) {
        setIsMfaVerified(false);
        setMfaPending(false);
        setMfaEmail('');
        setIsPasswordRecovery(false);
        clearStoredMfaSession();
      }

      setLoading(false);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  /**
   * Step 2: Sign in management user with email & password via Supabase Auth (Factor 1)
   * Does NOT grant dashboard access; flags session as requiring MFA (Factor 2).
   */
  const signIn = async (email, password) => {
    if (!supabase || !isSupabaseConfigured) {
      throw new Error('Supabase client is not configured. Please check your environment variables.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      throw error;
    }

    setSession(data.session);
    setUser(data.user);
    setMfaPending(true);
    setMfaEmail(email.trim());
    setIsMfaVerified(false);
    setIsPasswordRecovery(false);

    return data;
  };

  /**
   * Step 3: Send 6-digit OTP to the registered management email
   */
  const sendMfaCode = async () => {
    return await sendMfaOtp();
  };

  /**
   * Step 5: Verify the 6-digit OTP code (Factor 2)
   */
  const verifyMfaCode = async (otp) => {
    const result = await verifyMfaOtp(otp);
    if (result.success) {
      setIsMfaVerified(true);
      setMfaPending(false);
    }
    return result;
  };

  /**
   * Abort MFA verification and reset to login
   */
  const cancelMfa = async () => {
    await signOut();
    setMfaPending(false);
    setMfaEmail('');
    setIsMfaVerified(false);
    clearStoredMfaSession();
  };

  /**
   * Sign out management user and wipe all session and MFA state
   */
  const signOut = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Error during sign out:', err);
      }
    }
    setSession(null);
    setUser(null);
    setIsMfaVerified(false);
    setMfaPending(false);
    setMfaEmail('');
    setIsPasswordRecovery(false);
    clearStoredMfaSession();
  };

  /**
   * Password Recovery: Request password reset email link
   */
  const requestPasswordReset = async (targetEmail) => {
    return await sendPasswordResetEmail(targetEmail);
  };

  /**
   * Password Recovery: Update password and immediately terminate recovery session.
   * Requires a fresh email + password + MFA login cycle.
   */
  const resetPassword = async (newPassword) => {
    const result = await updatePasswordAfterRecovery(newPassword);
    // Explicitly sign out recovery session so it never persists or bypasses MFA
    await signOut();
    return result;
  };

  const value = {
    user,
    session,
    loading,
    isConfigured: isSupabaseConfigured,
    isMfaVerified,
    mfaPending,
    mfaEmail,
    isPasswordRecovery,
    signIn,
    sendMfaCode,
    verifyMfaCode,
    cancelMfa,
    signOut,
    requestPasswordReset,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
