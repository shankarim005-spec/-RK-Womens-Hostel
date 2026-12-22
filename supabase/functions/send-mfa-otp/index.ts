/// <reference path="../deno.d.ts" />

// Supabase Edge Function: send-mfa-otp
// Dispatches 6-digit MFA verification codes using a secure server-side email service (Resend).
// Enforces atomic challenge issuance via PostgreSQL RPC issue_management_mfa_challenge.
// Email provider credentials, internal errors, and raw OTP values are NEVER exposed to client-side code.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// UUID standard regex pattern (8-4-4-4-12 hex characters)
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Decodes a JWT payload safely using standard base64url decoding (RFC 7515).
 * Replaces '-' with '+', '_' with '/', normalizes 4-byte padding, and decodes UTF-8 bytes.
 */
function decodeJwtPayload(token: string): Record<string, any> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }
    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (base64.length % 4)) % 4;
    base64 += "=".repeat(padLength);

    const binaryStr = atob(base64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    const jsonStr = new TextDecoder().decode(bytes);
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
}

/**
 * Generates a cryptographically secure 6-digit OTP (100000 - 999999)
 * Uses rejection sampling to eliminate modulo bias completely.
 * Range size: 900,000. Largest multiple below 2^32 is 4,294,800,000.
 */
function generateSecureOtp(): string {
  const range = 900000;
  const maxUnbiased = 4294800000;
  const buffer = new Uint32Array(1);

  while (true) {
    crypto.getRandomValues(buffer);
    if (buffer[0] < maxUnbiased) {
      const val = 100000 + (buffer[0] % range);
      return val.toString();
    }
  }
}

/**
 * Safely invalidates the challenge when email delivery fails.
 * Explicitly verifies the RPC result and logs a high-priority server alert if cancellation fails,
 * without exposing internal database or provider details to the browser.
 */
async function cancelChallengeSafely(supabaseAdmin: any, challengeId: string): Promise<void> {
  try {
    const { error: cancelError } = await supabaseAdmin.rpc("cancel_management_mfa_challenge", {
      p_challenge_id: challengeId,
    });

    if (cancelError) {
      console.error(
        "[CRITICAL SECURITY ALERT] Failed to cancel MFA challenge after email delivery failure:",
        {
          challenge_id: challengeId,
          error_code: cancelError.code,
          error_message: cancelError.message,
        }
      );
    }
  } catch (cancelEx) {
    console.error(
      "[CRITICAL SECURITY ALERT] Exception thrown while cancelling MFA challenge after email delivery failure:",
      {
        challenge_id: challengeId,
        exception: cancelEx,
      }
    );
  }
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const senderEmail = Deno.env.get("TRANSACTIONAL_SENDER_EMAIL") || "enquiry.rkhostel@gmail.com";

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.");
      return new Response(JSON.stringify({ 
        error: "Server configuration error. Please contact administrator." 
      }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Initialize Supabase admin client (service_role)
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Authenticate caller JWT with Supabase Auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization header." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized: Invalid or expired session." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Enforce Management Role from trusted app_metadata ONLY (never user_metadata)
    const appRole = String(user.app_metadata?.role || "").trim().toLowerCase();
    if (appRole !== "management" && appRole !== "admin") {
      return new Response(JSON.stringify({ 
        error: "Access Denied: Account lacks management authorization privileges." 
      }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 3. Decode JWT payload using safe base64url decoding and strictly validate UUID session_id
    const payload = decodeJwtPayload(token);
    const rawSessionId = typeof payload?.session_id === "string" ? payload.session_id.trim() : null;

    if (!rawSessionId || !UUID_REGEX.test(rawSessionId)) {
      return new Response(JSON.stringify({ 
        error: "Unauthorized: Missing or invalid session identifier in authentication token." 
      }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const sessionId = rawSessionId;

    // 4. Check Email Service Configuration upfront (Fail-Closed)
    if (!resendApiKey) {
      console.error("RESEND_API_KEY secret is not configured in Supabase Edge Functions.");
      return new Response(JSON.stringify({
        error: "Transactional email provider is not configured. Please set the RESEND_API_KEY secret in Supabase Edge Functions.",
      }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 5. Cryptographically Secure OTP Generation without Modulo Bias
    const otp = generateSecureOtp();

    // 6. Salted SHA-256 Hashing for Secure Database Storage
    // Exactly matches SQL verify_management_mfa_otp: digest(otp || salt, 'sha256')
    const saltBuffer = new Uint8Array(16);
    crypto.getRandomValues(saltBuffer);
    const salt = Array.from(saltBuffer).map((b) => b.toString(16).padStart(2, "0")).join("");

    const encoder = new TextEncoder();
    const dataToHash = encoder.encode(otp + salt);
    const hashBuffer = await crypto.subtle.digest("SHA-256", dataToHash);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const otpHash = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("").toLowerCase();

    // 7. Atomic Server-Side Challenge Issuance via PostgreSQL RPC
    // Serializes per-user across all sessions via pg_advisory_xact_lock,
    // enforces 60-second cooldown across all sessions regardless of consumed_at status,
    // enforces 5/hour rate limits, invalidates prior active codes, and inserts challenge atomically.
    const { data: issueResult, error: issueError } = await supabaseAdmin.rpc(
      "issue_management_mfa_challenge",
      {
        p_user_id: user.id,
        p_session_id: sessionId,
        p_otp_hash: otpHash,
        p_salt: salt,
      }
    );

    if (issueError) {
      console.error("Database RPC error issuing MFA challenge:", issueError);
      return new Response(JSON.stringify({ 
        error: "Security verification temporarily unavailable. Please try again shortly." 
      }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!issueResult?.success) {
      if (issueResult?.error === "cooldown") {
        return new Response(JSON.stringify({
          error: issueResult.message || `Please wait ${issueResult.cooldown_remaining} seconds before requesting a new code.`,
          cooldown_remaining: issueResult.cooldown_remaining,
        }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (issueResult?.error === "hourly_limit") {
        return new Response(JSON.stringify({
          error: issueResult.message || "Hourly verification code limit exceeded. For security, please wait 1 hour before requesting another code.",
        }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const status = String(issueResult?.error || "").toLowerCase().includes("access denied") ? 403 : 400;
      return new Response(JSON.stringify({
        error: issueResult?.error || "Unable to issue verification challenge.",
      }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const challengeId = issueResult.challenge_id;

    // 8. Transactional Email Delivery via Resend
    const emailSubject = "RK Women's Hostel – Login Verification Code";
    const emailText = `Your RK Women's Hostel Management Login verification code is:

${otp}

This code expires in 5 minutes.

If you did not attempt to log in, please ignore this email.`;

    try {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: `RK Women's Hostel <${senderEmail}>`,
          to: [user.email],
          subject: emailSubject,
          text: emailText,
        }),
      });

      // 9. Secure Email Delivery Error Handling:
      // If email dispatch fails with HTTP error, cancel the challenge and check for cancellation errors
      if (!resendRes.ok) {
        const resendErrText = await resendRes.text();
        console.error("Resend API delivery error:", resendErrText);

        if (challengeId) {
          await cancelChallengeSafely(supabaseAdmin, challengeId);
        }

        return new Response(JSON.stringify({ 
          error: "Unable to dispatch verification code to your email. Please verify your email configuration or try again."
        }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } catch (deliveryEx) {
      // Handle network exceptions during fetch and cancel the challenge
      console.error("Resend fetch network error:", deliveryEx);

      if (challengeId) {
        await cancelChallengeSafely(supabaseAdmin, challengeId);
      }

      return new Response(JSON.stringify({ 
        error: "Network error communicating with email provider. Please try again."
      }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 10. Return Sanitized Confirmation (NEVER expose raw OTP, API keys, or database errors)
    return new Response(JSON.stringify({
      success: true,
      email: issueResult.email || user.email,
      expires_in_seconds: issueResult.expires_in_seconds || 300,
      cooldown_seconds: issueResult.cooldown_seconds || 60,
      message: `Verification code sent to ${user.email}`,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("send-mfa-otp internal error:", err);
    return new Response(JSON.stringify({ 
      error: "Internal server error during verification code dispatch." 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
