import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { verifyManagementAuthorization } from '../services/authService';
import { 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  Loader2, 
  AlertCircle, 
  ShieldCheck, 
  ArrowLeft,
  KeyRound,
  RotateCw,
  Clock,
  CheckCircle2,
  Send
} from 'lucide-react';

export default function ManagementLogin({ onNavigate }) {
  const { 
    user, 
    loading: authLoading, 
    signIn, 
    signOut, 
    isConfigured, 
    isMfaVerified,
    sendMfaCode,
    verifyMfaCode,
    cancelMfa,
    requestPasswordReset
  } = useAuth();

  // Navigation / View step:
  // 'credentials' -> standard login (email + password)
  // 'otp' -> login 2FA verification
  // 'forgot_email' -> enter email to request password reset link
  const [step, setStep] = useState('credentials');

  // Step 1: Login Credentials State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successNotice, setSuccessNotice] = useState(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.get('reset') === 'success') {
        return 'Your password has been reset successfully! Please sign in with your new password and complete two-factor authentication.';
      }
    }
    return '';
  });

  // Step 2: Login 2FA State
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [attemptsRemaining, setAttemptsRemaining] = useState(5);
  const [expirySeconds, setExpirySeconds] = useState(300);
  const [resendCooldown, setResendCooldown] = useState(60);
  const otpInputRefs = useRef([]);

  // Forgot Password Flow State (Native Reset Link)
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [isSendingResetLink, setIsSendingResetLink] = useState(false);
  const [resetLinkSent, setResetLinkSent] = useState(false);

  // Clean URL parameter without triggering state re-renders
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('reset=success')) {
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, '', cleanUrl);
    }
  }, []);

  // If already authenticated AND verified with MFA, redirect to dashboard
  useEffect(() => {
    let isMounted = true;
    if (!authLoading && user && isMfaVerified) {
      verifyManagementAuthorization(user).then((authResult) => {
        if (!isMounted) return;
        if (authResult.isAuthorized) {
          onNavigate('/management-dashboard');
        } else {
          signOut();
          setErrorMessage(authResult.reason || 'Access Denied: Your account is not authorized for hostel management.');
        }
      });
    }
    return () => {
      isMounted = false;
    };
  }, [user, authLoading, isMfaVerified, onNavigate, signOut]);

  // Login 2FA: Expiry countdown timer (5 minutes = 300 seconds)
  useEffect(() => {
    if (step !== 'otp' || expirySeconds <= 0) return;

    const interval = setInterval(() => {
      setExpirySeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setErrorMessage('The verification code has expired. Please request a new code.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step, expirySeconds]);

  // Login 2FA: Resend cooldown timer (60 seconds)
  useEffect(() => {
    if (step !== 'otp' || resendCooldown <= 0) return;

    const interval = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [step, resendCooldown]);

  // Auto-focus first OTP input when transitioning to Login OTP step
  useEffect(() => {
    if (step === 'otp') {
      const timer = setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [step]);

  // Format seconds to MM:SS
  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  /**
   * Step 2: Email & Password verification (Login)
   */
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Please enter your management email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    if (!isConfigured) {
      setErrorMessage('Supabase is not configured yet. Please check your environment variables in .env.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Step 2: Password Authentication
      const authData = await signIn(trimmedEmail, password);
      
      // Step 2.5: Verify Role Authorization before proceeding to 2FA
      const authResult = await verifyManagementAuthorization(authData.user);
      if (!authResult.isAuthorized) {
        await signOut();
        setErrorMessage(
          authResult.reason || 
          'Access Denied: This account is authenticated in Supabase but lacks management authorization privileges.'
        );
        return;
      }

      // Step 3: Trigger 6-digit OTP to the registered admin email
      try {
        const sendResult = await sendMfaCode();
        setSuccessNotice(sendResult?.message || `A 6-digit verification code has been sent to ${trimmedEmail}`);
      } catch (sendErr) {
        setErrorMessage(sendErr.message || 'Failed to dispatch verification code. Please check Supabase configuration.');
      }

      // Transition to Step 4: OTP Verification Screen
      setStep('otp');
      setOtpDigits(['', '', '', '', '', '']);
      setExpirySeconds(300);
      setResendCooldown(60);
      setAttemptsRemaining(5);
    } catch (err) {
      console.warn('Login attempt failed:', err);
      const rawMsg = (err.message || '').toLowerCase();
      
      if (rawMsg.includes('invalid login credentials') || rawMsg.includes('invalid_grant')) {
        setErrorMessage('Invalid email or password. Please verify your management credentials and try again.');
      } else if (rawMsg.includes('email not confirmed')) {
        setErrorMessage('Your email has not been confirmed yet. Please verify your email in Supabase Auth or disable email confirmation in Supabase settings.');
      } else if (rawMsg.includes('network') || rawMsg.includes('fetch')) {
        setErrorMessage('Network error connecting to Supabase. Please check your internet connection.');
      } else {
        setErrorMessage(err.message || 'Authentication failed. Please verify your management credentials.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle individual OTP input changes (Login 2FA)
   */
  const handleOtpChange = (index, value) => {
    const cleaned = value.replace(/\D/g, '');
    const newDigits = [...otpDigits];

    if (!cleaned) {
      newDigits[index] = '';
      setOtpDigits(newDigits);
      return;
    }

    newDigits[index] = cleaned[cleaned.length - 1];
    setOtpDigits(newDigits);
    setErrorMessage('');

    if (index < 5 && cleaned) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        otpInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    const digitsOnly = pasteData.replace(/\D/g, '').slice(0, 6);

    if (!digitsOnly) return;

    const newDigits = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = digitsOnly[i] || '';
    }
    setOtpDigits(newDigits);
    setErrorMessage('');

    const nextEmptyIndex = newDigits.findIndex((d) => !d);
    if (nextEmptyIndex !== -1) {
      otpInputRefs.current[nextEmptyIndex]?.focus();
    } else {
      otpInputRefs.current[5]?.focus();
    }
  };

  /**
   * Handle Login 2FA Verification
   */
  const handleVerifyOtp = async (e) => {
    e?.preventDefault();
    setErrorMessage('');

    const fullCode = otpDigits.join('');
    if (fullCode.length !== 6) {
      setErrorMessage('Please enter all 6 digits of your verification code.');
      return;
    }

    if (expirySeconds <= 0) {
      setErrorMessage('Your verification code has expired. Please click "Resend Code" to receive a new one.');
      return;
    }

    setIsVerifyingOtp(true);

    try {
      const verifyResult = await verifyMfaCode(fullCode);

      if (!verifyResult.success) {
        setErrorMessage(verifyResult.error || 'Invalid verification code.');
        if (typeof verifyResult.attemptsLeft === 'number') {
          setAttemptsRemaining(verifyResult.attemptsLeft);
        }
        return;
      }

      const authResult = await verifyManagementAuthorization(user);
      if (!authResult.isAuthorized) {
        await cancelMfa();
        setErrorMessage(authResult.reason || 'Account not authorized for management access.');
        setStep('credentials');
        return;
      }

      onNavigate('/management-dashboard');
    } catch (err) {
      console.warn('OTP Verification error:', err);
      setErrorMessage(err.message || 'Verification failed. Please check the code and try again.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResendingOtp) return;

    setIsResendingOtp(true);
    setErrorMessage('');
    setSuccessNotice('');

    try {
      const result = await sendMfaCode();
      setSuccessNotice(result?.message || 'A new 6-digit verification code has been dispatched.');
      setResendCooldown(result?.cooldownSeconds || 60);
      setExpirySeconds(result?.expiresInSeconds || 300);
      setOtpDigits(['', '', '', '', '', '']);
      setAttemptsRemaining(5);
      otpInputRefs.current[0]?.focus();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to resend verification code. Please wait before retrying.');
    } finally {
      setIsResendingOtp(false);
    }
  };

  // ================= FORGOT PASSWORD (RESET LINK) HANDLERS =================

  /**
   * Open Forgot Password Reset Link Flow
   */
  const handleOpenForgotPassword = () => {
    setErrorMessage('');
    setSuccessNotice('');
    setResetLinkSent(false);
    setRecoveryEmail(email.trim()); // Prefill from login email if already entered
    setStep('forgot_email');
  };

  /**
   * Send Password Reset Link Email via native Supabase Auth
   */
  const handleSendResetLink = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');

    const targetEmail = recoveryEmail.trim();
    if (!targetEmail) {
      setErrorMessage('Please enter your registered management email address.');
      return;
    }

    setIsSendingResetLink(true);

    try {
      const result = await requestPasswordReset(targetEmail);
      setResetLinkSent(true);
      setSuccessNotice(result.message || 'If this email is registered, a password reset link has been sent. Please check your inbox and click the link to reset your password.');
    } catch (err) {
      console.warn('Password reset link request error:', err);
      setErrorMessage(err.message || 'Failed to send password reset link. Please try again.');
    } finally {
      setIsSendingResetLink(false);
    }
  };

  /**
   * Return back to standard login screen from any state
   */
  const handleBackToLogin = async () => {
    if (step === 'otp') {
      await cancelMfa();
    }
    setStep('credentials');
    setOtpDigits(['', '', '', '', '', '']);
    setResetLinkSent(false);
    setErrorMessage('');
    setSuccessNotice('');
  };

  const isOtpComplete = otpDigits.every((d) => d !== '');

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-[#321B15] flex flex-col justify-between selection:bg-[#8B3E18] selection:text-[#FFF9F2]">
      {/* Top subtle bar with navigation */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (step !== 'credentials') {
              handleBackToLogin();
            }
            onNavigate('/');
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#76665D] hover:text-[#8B3E18] transition-colors py-1.5 px-3 rounded-lg hover:bg-[#F3E5D5]/60 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Public Website</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#8B3E18] bg-[#F3E5D5] px-3 py-1 rounded-full border border-[#B98A63]/30">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>
            {step === 'credentials' || step === 'otp'
              ? 'Management Portal • Two-Factor Auth'
              : 'Management Portal • Password Recovery'}
          </span>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-md">
          {/* Card Wrapper with Smooth Entrance */}
          <div className="bg-white/95 rounded-2xl sm:rounded-3xl shadow-xl shadow-[#3B1F14]/5 border border-[#EADBCE] p-7 sm:p-9 backdrop-blur-sm animate-cinematic-fade-up">
            
            {/* Branding Header */}
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-[#8B3E18] text-[#FFF9F2] flex items-center justify-center mx-auto mb-4 shadow-md shadow-[#8B3E18]/20">
                {step === 'credentials' ? (
                  <svg className="w-8 h-8 fill-none stroke-current" viewBox="0 0 24 24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 10.5L12 3l9 7.5" />
                    <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                    <path d="M10 21v-6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v6" />
                  </svg>
                ) : step === 'otp' ? (
                  <KeyRound className="w-8 h-8 text-[#FFF9F2]" />
                ) : (
                  <Mail className="w-8 h-8 text-[#FFF9F2]" />
                )}
              </div>

              <h1 className="font-serif-display text-2xl sm:text-[27px] font-bold text-[#321B15] uppercase tracking-tight leading-tight">
                {step === 'credentials' && "RK Women's Hostel"}
                {step === 'otp' && "Two-Factor Verification"}
                {step === 'forgot_email' && "Reset Password"}
              </h1>

              <p className="text-xs sm:text-sm text-[#76665D] font-medium mt-1">
                {step === 'credentials' && "Poonamallee, Chennai • Management Access"}
                {step === 'otp' && `Enter the 6-digit code sent to ${email || user?.email || 'your registered email'}`}
                {step === 'forgot_email' && (resetLinkSent ? "Password reset link dispatched" : "Enter your registered email to receive a password reset link")}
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

            {/* Success Notice Banner */}
            {successNotice && !errorMessage && (
              <div 
                role="status"
                className="mb-6 p-3.5 bg-emerald-50/90 border border-emerald-200 rounded-xl flex items-start gap-3 text-emerald-800 text-sm animate-fadeIn"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium leading-snug">
                  {successNotice}
                </div>
              </div>
            )}

            {/* ================= VIEW 1: CREDENTIALS LOGIN FORM ================= */}
            {step === 'credentials' && (
              <form onSubmit={handlePasswordSubmit} className="space-y-5" noValidate>
                {/* Email Field */}
                <div>
                  <label 
                    htmlFor="management-email" 
                    className="block text-xs font-bold text-[#321B15] uppercase tracking-wider mb-2"
                  >
                    Management Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#76665D]">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      id="management-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@rkhostel.com"
                      disabled={isSubmitting}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#EADBCE] bg-[#FFF9F2]/40 text-[#321B15] text-sm font-medium placeholder:text-[#76665D]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8B3E18] focus:border-[#8B3E18] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Password Field with Show/Hide Toggle & Forgot Password Link */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label 
                      htmlFor="management-password" 
                      className="block text-xs font-bold text-[#321B15] uppercase tracking-wider"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={handleOpenForgotPassword}
                      className="text-xs font-semibold text-[#8B3E18] hover:text-[#512B1B] hover:underline transition-colors cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#76665D]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="management-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your management password"
                      disabled={isSubmitting}
                      className="w-full pl-10 pr-11 py-3 rounded-xl border border-[#EADBCE] bg-[#FFF9F2]/40 text-[#321B15] text-sm font-medium placeholder:text-[#76665D]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8B3E18] focus:border-[#8B3E18] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={0}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#76665D] hover:text-[#8B3E18] focus:outline-none transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#8B3E18] to-[#512B1B] text-[#FFF9F2] text-sm font-bold uppercase tracking-wider shadow-md hover:from-[#6E3113] hover:to-[#3B1F14] hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#F6CF91]" />
                      <span>Verifying Credentials...</span>
                    </>
                  ) : (
                    <span>Continue to Two-Factor Verification</span>
                  )}
                </button>
              </form>
            )}

            {/* ================= VIEW 2: LOGIN 2FA VERIFICATION ================= */}
            {step === 'otp' && (
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-[#321B15] uppercase tracking-wider mb-3 text-center">
                    Enter 6-Digit Verification Code
                  </label>
                  <div className="flex items-center justify-center gap-2 sm:gap-2.5" onPaste={handleOtpPaste}>
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (otpInputRefs.current[idx] = el)}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        disabled={isVerifyingOtp || expirySeconds <= 0}
                        aria-label={`Digit ${idx + 1} of verification code`}
                        className="w-11 h-13 sm:w-12 sm:h-14 text-center font-bold text-xl sm:text-2xl text-[#321B15] bg-[#FFF9F2]/70 border-2 border-[#EADBCE] rounded-xl focus:bg-white focus:border-[#8B3E18] focus:outline-none focus:ring-2 focus:ring-[#8B3E18]/30 transition-all shadow-xs disabled:opacity-60 disabled:cursor-not-allowed"
                      />
                    ))}
                  </div>
                </div>

                {/* Expiry Timer & Attempts Remaining */}
                <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-[#76665D] gap-2 py-1">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#8B3E18]" />
                    <span>
                      {expirySeconds > 0 ? (
                        <>Expires in <strong className="text-[#321B15]">{formatTime(expirySeconds)}</strong></>
                      ) : (
                        <span className="text-red-700 font-bold">Code expired</span>
                      )}
                    </span>
                  </div>

                  {attemptsRemaining < 5 && (
                    <div className="text-[11px] text-amber-800 font-semibold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      {attemptsRemaining} attempts left
                    </div>
                  )}
                </div>

                {/* Verify OTP Button */}
                <button
                  type="submit"
                  disabled={!isOtpComplete || isVerifyingOtp || expirySeconds <= 0}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#8B3E18] to-[#512B1B] text-[#FFF9F2] text-sm font-bold uppercase tracking-wider shadow-md hover:from-[#6E3113] hover:to-[#3B1F14] hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isVerifyingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#F6CF91]" />
                      <span>Verifying Code...</span>
                    </>
                  ) : (
                    <span>Verify &amp; Access Dashboard</span>
                  )}
                </button>

                {/* Resend OTP & Back to Login Controls */}
                <div className="pt-4 border-t border-[#F0E2D4] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#76665D]">Didn't receive the email?</span>
                    
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={resendCooldown > 0 || isResendingOtp}
                      className="font-bold text-[#8B3E18] hover:text-[#512B1B] transition-colors inline-flex items-center gap-1 disabled:text-[#76665D]/60 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {isResendingOtp ? (
                        <>
                          <RotateCw className="w-3 h-3 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : resendCooldown > 0 ? (
                        <span>Resend Code ({resendCooldown}s)</span>
                      ) : (
                        <>
                          <RotateCw className="w-3 h-3" />
                          <span>Resend Code</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={handleBackToLogin}
                      className="text-xs font-semibold text-[#76665D] hover:text-[#8B3E18] inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back to Login</span>
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* ================= VIEW 3: FORGOT PASSWORD (EMAIL INPUT & RESET LINK) ================= */}
            {step === 'forgot_email' && (
              <form onSubmit={handleSendResetLink} className="space-y-5" noValidate>
                <div>
                  <label 
                    htmlFor="recovery-email" 
                    className="block text-xs font-bold text-[#321B15] uppercase tracking-wider mb-2"
                  >
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#76665D]">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      id="recovery-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      placeholder="admin@rkhostel.com"
                      disabled={isSendingResetLink}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#EADBCE] bg-[#FFF9F2]/40 text-[#321B15] text-sm font-medium placeholder:text-[#76665D]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8B3E18] focus:border-[#8B3E18] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                <p className="text-xs text-[#76665D] leading-relaxed">
                  We will send a secure password reset link to this email. Clicking the link will allow you to set a new password.
                </p>

                <button
                  type="submit"
                  disabled={isSendingResetLink || !recoveryEmail.trim()}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#8B3E18] to-[#512B1B] text-[#FFF9F2] text-sm font-bold uppercase tracking-wider shadow-md hover:from-[#6E3113] hover:to-[#3B1F14] hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSendingResetLink ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#F6CF91]" />
                      <span>Sending Reset Link...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Reset Link</span>
                    </>
                  )}
                </button>

                <div className="pt-4 border-t border-[#F0E2D4] text-center">
                  <button
                    type="button"
                    onClick={handleBackToLogin}
                    className="text-xs font-semibold text-[#76665D] hover:text-[#8B3E18] inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Login</span>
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
