import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { clearStoredMfaSession } from '../services/mfaService';
import { 
  Lock, 
  Eye, 
  EyeOff, 
  Loader2, 
  AlertCircle, 
  ShieldCheck, 
  ArrowLeft,
  Check,
  X
} from 'lucide-react';

export default function ResetPassword({ onNavigate }) {
  const { resetPassword, isPasswordRecovery, user } = useAuth();

  const [isVerifyingLink, setIsVerifyingLink] = useState(true);
  const [linkError, setLinkError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // 1. Inspect URL parameters and Supabase Auth session on mount
  useEffect(() => {
    let isMounted = true;

    const checkRecoverySession = async () => {
      // Check for URL hash or query errors from Supabase Auth (e.g. otp_expired, access_denied)
      const hash = window.location.hash || '';
      const search = window.location.search || '';
      const combinedParams = new URLSearchParams(hash.replace(/^#/, '') || search.replace(/^\?/, ''));

      const errorDescription = combinedParams.get('error_description');
      const errorCode = combinedParams.get('error_code');

      if (errorDescription || errorCode) {
        if (!isMounted) return;
        setLinkError(
          errorCode === 'otp_expired' || errorDescription?.toLowerCase().includes('expired')
            ? 'This password reset link has expired. For security, password reset links are single-use and time-limited.'
            : errorDescription?.replace(/\+/g, ' ') || 'This password reset link is invalid or has already been used.'
        );
        setIsVerifyingLink(false);
        return;
      }

      // If already flagged by AuthContext as PASSWORD_RECOVERY
      if (isPasswordRecovery) {
        if (!isMounted) return;
        setIsVerifyingLink(false);
        return;
      }

      // Check current session from Supabase client
      if (supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (!isMounted) return;

          if (session?.user) {
            setIsVerifyingLink(false);
            return;
          }
        } catch {
          // Ignore session check error
        }
      }

      // Allow a brief grace period for Supabase to parse the URL hash/code
      const timeout = setTimeout(async () => {
        if (!isMounted) return;
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            setIsVerifyingLink(false);
            return;
          }
        }
        setLinkError('No active password reset session found. The link may have expired or already been used. Please request a new reset link.');
        setIsVerifyingLink(false);
      }, 1800);

      return () => clearTimeout(timeout);
    };

    checkRecoverySession();

    return () => {
      isMounted = false;
    };
  }, [isPasswordRecovery]);

  // Password validation indicators
  const passwordHasMinLen = newPassword.length >= 8;
  const passwordHasUpper = /[A-Z]/.test(newPassword);
  const passwordHasLower = /[a-z]/.test(newPassword);
  const passwordHasNumberOrSpecial = /[0-9\W]/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const isPasswordValid = passwordHasMinLen && passwordHasUpper && passwordHasLower && passwordHasNumberOrSpecial && passwordsMatch;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isPasswordValid) {
      if (newPassword !== confirmPassword) {
        setErrorMessage('New password and confirmation password do not match.');
      } else {
        setErrorMessage('Please satisfy all password complexity requirements.');
      }
      return;
    }

    setIsSubmitting(true);

    try {
      // Updates password and immediately terminates recovery session
      await resetPassword(newPassword);

      // Wipe any lingering MFA session
      clearStoredMfaSession();

      // Redirect to Management Login with success query param
      onNavigate('/management-login?reset=success');
    } catch (err) {
      console.warn('Password update error:', err);
      setErrorMessage(err.message || 'Failed to update password. The reset session may have expired.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-[#321B15] flex flex-col justify-between selection:bg-[#8B3E18] selection:text-[#FFF9F2]">
      {/* Top subtle bar */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#76665D] hover:text-[#8B3E18] transition-colors py-1.5 px-3 rounded-lg hover:bg-[#F3E5D5]/60 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Public Website</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#8B3E18] bg-[#F3E5D5] px-3 py-1 rounded-full border border-[#B98A63]/30">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Management Portal • Password Reset</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-md">
          <div className="bg-white/95 rounded-2xl sm:rounded-3xl shadow-xl shadow-[#3B1F14]/5 border border-[#EADBCE] p-7 sm:p-9 backdrop-blur-sm animate-cinematic-fade-up">
            
            {/* Branding Header */}
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-[#8B3E18] text-[#FFF9F2] flex items-center justify-center mx-auto mb-4 shadow-md shadow-[#8B3E18]/20">
                <Lock className="w-8 h-8 text-[#FFF9F2]" />
              </div>

              <h1 className="font-serif-display text-2xl sm:text-[27px] font-bold text-[#321B15] uppercase tracking-tight leading-tight">
                Set New Password
              </h1>
              <p className="text-xs sm:text-sm text-[#76665D] font-medium mt-1">
                {user?.email ? `Creating new password for ${user.email}` : "Create a secure new password for your management account"}
              </p>
            </div>

            {/* Error Alert Banner */}
            {errorMessage && (
              <div 
                role="alert"
                className="mb-6 p-3.5 bg-red-50/90 border border-red-200 rounded-xl flex items-start gap-3 text-red-800 text-sm animate-fadeIn"
              >
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium leading-snug">
                  {errorMessage}
                </div>
              </div>
            )}

            {/* State 1: Verifying Recovery Link */}
            {isVerifyingLink ? (
              <div className="py-10 text-center space-y-4">
                <Loader2 className="w-8 h-8 animate-spin text-[#8B3E18] mx-auto" />
                <p className="text-sm font-semibold text-[#76665D]">
                  Verifying password reset authorization...
                </p>
              </div>
            ) : linkError ? (
              /* State 2: Invalid or Expired Link */
              <div className="space-y-6">
                <div 
                  role="alert"
                  className="p-4 bg-amber-50/90 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-900 text-sm"
                >
                  <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div className="flex-1 font-medium leading-snug">
                    {linkError}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('/management-login')}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#8B3E18] to-[#512B1B] text-[#FFF9F2] text-sm font-bold uppercase tracking-wider shadow-md hover:from-[#6E3113] hover:to-[#3B1F14] hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Request a New Reset Link</span>
                </button>
              </div>
            ) : (
              /* State 3: Valid Session - Password Reset Form */
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* New Password */}
                <div>
                  <label 
                    htmlFor="reset-new-password" 
                    className="block text-xs font-bold text-[#321B15] uppercase tracking-wider mb-2"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#76665D]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="reset-new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter strong new password"
                      disabled={isSubmitting}
                      className="w-full pl-10 pr-11 py-3 rounded-xl border border-[#EADBCE] bg-[#FFF9F2]/40 text-[#321B15] text-sm font-medium placeholder:text-[#76665D]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8B3E18] focus:border-[#8B3E18] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#76665D] hover:text-[#8B3E18] focus:outline-none transition-colors cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label 
                    htmlFor="reset-confirm-password" 
                    className="block text-xs font-bold text-[#321B15] uppercase tracking-wider mb-2"
                  >
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#76665D]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="reset-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      disabled={isSubmitting}
                      className="w-full pl-10 pr-11 py-3 rounded-xl border border-[#EADBCE] bg-[#FFF9F2]/40 text-[#321B15] text-sm font-medium placeholder:text-[#76665D]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8B3E18] focus:border-[#8B3E18] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#76665D] hover:text-[#8B3E18] focus:outline-none transition-colors cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Password Strength Checklist */}
                <div className="p-3 bg-[#FFF9F2]/80 rounded-xl border border-[#EADBCE] text-[11px] space-y-1.5 text-[#76665D]">
                  <p className="font-bold text-[#321B15] uppercase tracking-wider text-[10px] mb-1">
                    Password Requirements:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <div className={`flex items-center gap-1.5 ${passwordHasMinLen ? 'text-emerald-700 font-semibold' : ''}`}>
                      {passwordHasMinLen ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5 text-red-500" />}
                      <span>8+ characters</span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${passwordHasUpper ? 'text-emerald-700 font-semibold' : ''}`}>
                      {passwordHasUpper ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5 text-red-500" />}
                      <span>1 uppercase letter (A-Z)</span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${passwordHasLower ? 'text-emerald-700 font-semibold' : ''}`}>
                      {passwordHasLower ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5 text-red-500" />}
                      <span>1 lowercase letter (a-z)</span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${passwordHasNumberOrSpecial ? 'text-emerald-700 font-semibold' : ''}`}>
                      {passwordHasNumberOrSpecial ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5 text-red-500" />}
                      <span>1 number or symbol</span>
                    </div>
                  </div>
                  {confirmPassword.length > 0 && (
                    <div className={`flex items-center gap-1.5 pt-1 border-t border-[#EADBCE]/60 ${passwordsMatch ? 'text-emerald-700 font-semibold' : 'text-red-700'}`}>
                      {passwordsMatch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5 text-red-500" />}
                      <span>{passwordsMatch ? 'Passwords match' : 'Passwords do not match'}</span>
                    </div>
                  )}
                </div>

                {/* Submit Reset Button */}
                <button
                  type="submit"
                  disabled={!isPasswordValid || isSubmitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#8B3E18] to-[#512B1B] text-[#FFF9F2] text-sm font-bold uppercase tracking-wider shadow-md hover:from-[#6E3113] hover:to-[#3B1F14] hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#F6CF91]" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <span>Update Password &amp; Return to Login</span>
                  )}
                </button>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => onNavigate('/management-login')}
                    className="text-xs font-semibold text-[#76665D] hover:text-[#8B3E18] inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Cancel and Return to Login</span>
                  </button>
                </div>
              </form>
            )}

            {/* Security Notice */}
            <div className="mt-7 pt-5 border-t border-[#F0E2D4] text-center">
              <p className="text-[11px] text-[#76665D] leading-relaxed flex items-center justify-center gap-1.5">
                <Lock className="w-3 h-3 text-[#8B3E18] shrink-0 inline" />
                <span>Restricted to authorized RK Women's Hostel management personnel only.</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="py-4 text-center text-xs text-[#76665D]">
        © 2026 RK Women's Hostel, Poonamallee. All rights reserved.
      </div>
    </div>
  );
}
