-- ============================================================================
-- RK Women's Hostel - Management Two-Factor Authentication (2FA) Migration
-- File: supabase/mfa_setup.sql
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ============================================================================

-- 1. Install pgcrypto extension and verify cryptographic functions are available
-- Fail clearly if pgcrypto or required functions (digest, gen_random_bytes) are unavailable
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_proc WHERE proname = 'digest'
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_proc WHERE proname = 'gen_random_bytes'
    ) THEN
        RAISE EXCEPTION 'Required pgcrypto functions (digest, gen_random_bytes) are unavailable. Ensure the pgcrypto extension is installed in Supabase.';
    END IF;
END $$;

-- 2. Drop any legacy / duplicate OTP generation functions that bypass email delivery
DROP FUNCTION IF EXISTS public.send_management_mfa_otp();

-- 3. Table: management_mfa_codes
-- Stores short-lived, salted SHA-256 hashed OTP challenges
-- Strictly binds each challenge to user_id and current auth session_id
CREATE TABLE IF NOT EXISTS public.management_mfa_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id UUID NOT NULL, -- Strictly bound to current auth session (auth.jwt()->>'session_id')
    email TEXT NOT NULL,
    otp_hash TEXT NOT NULL, -- Salted SHA-256 hash (never plaintext)
    salt TEXT NOT NULL,
    attempts_left INTEGER NOT NULL DEFAULT 5,
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '5 minutes'),
    resend_available_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '60 seconds'),
    consumed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Table: management_mfa_sessions
-- Stores verified 2FA sessions strictly bound to user_id and current auth session_id
CREATE TABLE IF NOT EXISTS public.management_mfa_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id UUID NOT NULL, -- Strictly bound to current auth session
    session_token TEXT NOT NULL UNIQUE,
    verified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '8 hours'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Validate existing table columns, constraints, and backfill legacy records safely
DO $$
BEGIN
    -- Ensure all expected columns exist on public.management_mfa_codes
    ALTER TABLE public.management_mfa_codes ADD COLUMN IF NOT EXISTS session_id UUID;
    ALTER TABLE public.management_mfa_codes ADD COLUMN IF NOT EXISTS email TEXT;
    ALTER TABLE public.management_mfa_codes ADD COLUMN IF NOT EXISTS otp_hash TEXT;
    ALTER TABLE public.management_mfa_codes ADD COLUMN IF NOT EXISTS salt TEXT;
    ALTER TABLE public.management_mfa_codes ADD COLUMN IF NOT EXISTS attempts_left INTEGER DEFAULT 5;
    ALTER TABLE public.management_mfa_codes ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '5 minutes');
    ALTER TABLE public.management_mfa_codes ADD COLUMN IF NOT EXISTS resend_available_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '60 seconds');
    ALTER TABLE public.management_mfa_codes ADD COLUMN IF NOT EXISTS consumed_at TIMESTAMPTZ;
    ALTER TABLE public.management_mfa_codes ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

    -- Invalidate any legacy records missing session_id so NOT NULL constraint is safe to enforce
    UPDATE public.management_mfa_codes 
    SET consumed_at = COALESCE(consumed_at, now()) 
    WHERE session_id IS NULL;

    DELETE FROM public.management_mfa_codes WHERE session_id IS NULL;

    -- Enforce NOT NULL constraints on critical code challenge columns
    ALTER TABLE public.management_mfa_codes ALTER COLUMN user_id SET NOT NULL;
    ALTER TABLE public.management_mfa_codes ALTER COLUMN session_id SET NOT NULL;
    ALTER TABLE public.management_mfa_codes ALTER COLUMN email SET NOT NULL;
    ALTER TABLE public.management_mfa_codes ALTER COLUMN otp_hash SET NOT NULL;
    ALTER TABLE public.management_mfa_codes ALTER COLUMN salt SET NOT NULL;
    ALTER TABLE public.management_mfa_codes ALTER COLUMN attempts_left SET NOT NULL;
    ALTER TABLE public.management_mfa_codes ALTER COLUMN expires_at SET NOT NULL;
    ALTER TABLE public.management_mfa_codes ALTER COLUMN resend_available_at SET NOT NULL;
    ALTER TABLE public.management_mfa_codes ALTER COLUMN created_at SET NOT NULL;

    -- Ensure all expected columns exist on public.management_mfa_sessions
    ALTER TABLE public.management_mfa_sessions ADD COLUMN IF NOT EXISTS session_id UUID;
    ALTER TABLE public.management_mfa_sessions ADD COLUMN IF NOT EXISTS session_token TEXT;
    ALTER TABLE public.management_mfa_sessions ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ DEFAULT now();
    ALTER TABLE public.management_mfa_sessions ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '8 hours');
    ALTER TABLE public.management_mfa_sessions ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

    -- Invalidate legacy session records missing session_id
    DELETE FROM public.management_mfa_sessions WHERE session_id IS NULL;

    -- Enforce NOT NULL constraints on critical session columns
    ALTER TABLE public.management_mfa_sessions ALTER COLUMN user_id SET NOT NULL;
    ALTER TABLE public.management_mfa_sessions ALTER COLUMN session_id SET NOT NULL;
    ALTER TABLE public.management_mfa_sessions ALTER COLUMN session_token SET NOT NULL;
    ALTER TABLE public.management_mfa_sessions ALTER COLUMN verified_at SET NOT NULL;
    ALTER TABLE public.management_mfa_sessions ALTER COLUMN expires_at SET NOT NULL;
    ALTER TABLE public.management_mfa_sessions ALTER COLUMN created_at SET NOT NULL;
END $$;

-- 6. Indexes for fast lookup by user, session, and cooldown / rate-limit tracking
CREATE INDEX IF NOT EXISTS idx_mfa_codes_session_lookup 
ON public.management_mfa_codes (user_id, session_id, consumed_at, expires_at);

CREATE INDEX IF NOT EXISTS idx_mfa_codes_cooldown_lookup 
ON public.management_mfa_codes (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_mfa_sessions_session_lookup 
ON public.management_mfa_sessions (user_id, session_id, expires_at);

CREATE INDEX IF NOT EXISTS idx_mfa_sessions_token 
ON public.management_mfa_sessions (session_token, expires_at);

-- 7. Enable Row Level Security (RLS) on MFA tables
ALTER TABLE public.management_mfa_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.management_mfa_sessions ENABLE ROW LEVEL SECURITY;

-- Deny all direct table access from public / anon / authenticated clients
-- (All operations must pass strictly through SECURITY DEFINER functions)
DROP POLICY IF EXISTS "Deny direct client access to mfa codes" ON public.management_mfa_codes;
CREATE POLICY "Deny direct client access to mfa codes" 
ON public.management_mfa_codes FOR ALL USING (false);

DROP POLICY IF EXISTS "Deny direct client access to mfa sessions" ON public.management_mfa_sessions;
CREATE POLICY "Deny direct client access to mfa sessions" 
ON public.management_mfa_sessions FOR ALL USING (false);

-- 8. Helper Function: Verify Management Role using trusted app_metadata
-- Immutable by users (only Supabase service_role / SQL can modify app_metadata)
CREATE OR REPLACE FUNCTION public.is_authorized_management(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_role TEXT;
BEGIN
    IF p_user_id IS NULL THEN
        RETURN FALSE;
    END IF;

    -- Strictly inspect auth.users.raw_app_meta_data (never user_metadata)
    SELECT COALESCE(raw_app_meta_data->>'role', '') INTO v_role
    FROM auth.users
    WHERE id = p_user_id;

    RETURN lower(v_role) IN ('management', 'admin');
EXCEPTION WHEN OTHERS THEN
    RETURN FALSE;
END;
$$;

-- 9. Helper Function: Strict Session MFA Authorization Check for Database RLS
-- Checks whether current authenticated JWT session has an active, unexpired MFA verification
-- Rejects immediately if session_id is missing, invalid, or mismatched
CREATE OR REPLACE FUNCTION public.is_mfa_verified_for_user()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_user_id UUID;
    v_session_id UUID;
    v_jwt_session TEXT;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RETURN FALSE;
    END IF;

    -- Extract session_id claim from authenticated JWT
    v_jwt_session := auth.jwt()->>'session_id';
    IF v_jwt_session IS NULL OR v_jwt_session = '' THEN
        RETURN FALSE; -- Strict: Reject if session_id is absent
    END IF;

    v_session_id := v_jwt_session::UUID;

    -- Verify active, unexpired MFA session strictly matching this exact session_id
    RETURN EXISTS (
        SELECT 1 
        FROM public.management_mfa_sessions
        WHERE user_id = v_user_id
          AND session_id = v_session_id
          AND expires_at > now()
    );
EXCEPTION WHEN OTHERS THEN
    RETURN FALSE;
END;
$$;

-- 10. Internal Atomic RPC Function: Issue Management MFA Challenge
-- Executed strictly by service_role from the Supabase Edge Function.
-- Performs user-level advisory locking (preventing multi-session / concurrent race conditions),
-- verifies authorization, enforces 60s cooldown across all sessions (regardless of consumed_at status),
-- enforces 5/hr limits, invalidates prior active codes, and inserts the challenge atomically.
CREATE OR REPLACE FUNCTION public.issue_management_mfa_challenge(
    p_user_id UUID,
    p_session_id UUID,
    p_otp_hash TEXT,
    p_salt TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
DECLARE
    v_email TEXT;
    v_last_request TIMESTAMPTZ;
    v_hourly_count INTEGER;
    v_cooldown_remaining INTEGER;
    v_challenge_id UUID;
BEGIN
    -- 1. Validate inputs
    IF p_user_id IS NULL OR p_session_id IS NULL OR p_otp_hash IS NULL OR p_salt IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Invalid challenge parameters.'
        );
    END IF;

    -- 2. Concurrency Protection: Serialize across all login sessions belonging to this user
    PERFORM pg_advisory_xact_lock(hashtext(p_user_id::text));

    -- 3. Strictly verify management role via app_metadata
    IF NOT public.is_authorized_management(p_user_id) THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Access Denied: Account lacks management authorization privileges.'
        );
    END IF;

    -- 4. Fetch user email
    SELECT email INTO v_email
    FROM auth.users
    WHERE id = p_user_id;

    IF v_email IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'User account not found.'
        );
    END IF;

    -- 5. Rate Limiting: 60-second cooldown across all sessions for this user regardless of consumed_at status
    -- Inspects the most recent request timestamp across all sessions
    SELECT COALESCE(resend_available_at, created_at + INTERVAL '60 seconds') INTO v_last_request
    FROM public.management_mfa_codes
    WHERE user_id = p_user_id
    ORDER BY created_at DESC
    LIMIT 1;

    IF v_last_request IS NOT NULL AND v_last_request > now() THEN
        v_cooldown_remaining := GREATEST(1, EXTRACT(EPOCH FROM (v_last_request - now()))::INTEGER);
        RETURN jsonb_build_object(
            'success', false,
            'error', 'cooldown',
            'cooldown_remaining', v_cooldown_remaining,
            'message', 'Please wait ' || v_cooldown_remaining || ' seconds before requesting a new code.'
        );
    END IF;

    -- 6. Rate Limiting: Maximum 5 OTP requests per hour across all sessions for this user
    -- Counts all requests created in the last hour (including failed delivery challenges)
    SELECT count(*) INTO v_hourly_count
    FROM public.management_mfa_codes
    WHERE user_id = p_user_id
      AND created_at > (now() - INTERVAL '1 hour');

    IF v_hourly_count >= 5 THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'hourly_limit',
            'message', 'Hourly verification code limit exceeded. For security, please wait 1 hour before requesting another code.'
        );
    END IF;

    -- 7. Invalidate any prior unconsumed codes for this user session
    UPDATE public.management_mfa_codes
    SET consumed_at = now()
    WHERE user_id = p_user_id
      AND session_id = p_session_id
      AND consumed_at IS NULL;

    -- 8. Insert new challenge strictly bound to session_id
    INSERT INTO public.management_mfa_codes (
        user_id,
        session_id,
        email,
        otp_hash,
        salt,
        attempts_left,
        expires_at,
        resend_available_at
    ) VALUES (
        p_user_id,
        p_session_id,
        v_email,
        lower(p_otp_hash),
        lower(p_salt),
        5,
        now() + INTERVAL '5 minutes',
        now() + INTERVAL '60 seconds'
    ) RETURNING id INTO v_challenge_id;

    RETURN jsonb_build_object(
        'success', true,
        'challenge_id', v_challenge_id,
        'email', v_email,
        'expires_in_seconds', 300,
        'cooldown_seconds', 60
    );
END;
$$;

-- 11. Internal Function: Invalidate Challenge on Email Delivery Failure
-- Executed strictly by service_role from Edge Function if Resend API call fails.
-- Marks the challenge consumed and exhausts attempts so it cannot be verified,
-- while PRESERVING the row to maintain accurate cooldown and hourly rate-limit accounting.
CREATE OR REPLACE FUNCTION public.cancel_management_mfa_challenge(p_challenge_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
    UPDATE public.management_mfa_codes
    SET consumed_at = now(),
        attempts_left = 0
    WHERE id = p_challenge_id;
END;
$$;

-- 12. RPC Function: Verify the 6-digit OTP
-- Row-level locking (FOR UPDATE) prevents concurrency race conditions and attempt bypass
-- Strictly binds verification to caller's current session_id
CREATE OR REPLACE FUNCTION public.verify_management_mfa_otp(p_otp TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, extensions
AS $$
DECLARE
    v_user_id UUID;
    v_session_id UUID;
    v_jwt_session TEXT;
    v_code_record RECORD;
    v_computed_hash TEXT;
    v_session_token TEXT;
    v_cleaned_otp TEXT;
BEGIN
    -- 1. Ensure caller is authenticated
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Unauthorized: Please log in with your email and password first.'
        );
    END IF;

    -- 2. Verify management role via app_metadata
    IF NOT public.is_authorized_management(v_user_id) THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Access Denied: Account lacks management authorization privileges.'
        );
    END IF;

    -- 3. Enforce strict session_id from JWT
    v_jwt_session := auth.jwt()->>'session_id';
    IF v_jwt_session IS NULL OR v_jwt_session = '' THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Unauthorized: Missing session identifier in authentication token.'
        );
    END IF;

    BEGIN
        v_session_id := v_jwt_session::UUID;
    EXCEPTION WHEN OTHERS THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Unauthorized: Malformed session identifier in authentication token.'
        );
    END;

    -- Concurrency Protection: Serialize concurrent verification requests per user
    PERFORM pg_advisory_xact_lock(hashtext(v_user_id::text));

    -- 4. Clean and validate OTP format
    v_cleaned_otp := trim(p_otp);
    IF length(v_cleaned_otp) <> 6 OR v_cleaned_otp !~ '^\d{6}$' THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Please enter a valid 6-digit verification code.'
        );
    END IF;

    -- 5. Lock active challenge row strictly bound to current session_id
    SELECT * INTO v_code_record
    FROM public.management_mfa_codes
    WHERE user_id = v_user_id
      AND session_id = v_session_id
      AND consumed_at IS NULL
    ORDER BY created_at DESC
    LIMIT 1
    FOR UPDATE;

    IF v_code_record IS NULL THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'No active verification code found for this login session. Please request a new code.'
        );
    END IF;

    -- 6. Check code expiration (5 minutes)
    IF v_code_record.expires_at < now() THEN
        UPDATE public.management_mfa_codes
        SET consumed_at = now()
        WHERE id = v_code_record.id;

        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Verification code has expired. Please request a new code.'
        );
    END IF;

    -- 7. Check attempt limits (Maximum 5 attempts)
    IF v_code_record.attempts_left <= 0 THEN
        UPDATE public.management_mfa_codes
        SET consumed_at = now()
        WHERE id = v_code_record.id;

        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Maximum verification attempts exceeded (5/5). This code has been permanently invalidated. Please request a new code.'
        );
    END IF;

    -- 8. Compute salted SHA-256 hash and compare (case-insensitive lowercase)
    v_computed_hash := lower(encode(digest(v_cleaned_otp || v_code_record.salt, 'sha256'), 'hex'));

    IF v_computed_hash <> lower(v_code_record.otp_hash) THEN
        -- Atomic decrement of remaining attempts under row lock
        UPDATE public.management_mfa_codes
        SET attempts_left = attempts_left - 1,
            consumed_at = CASE WHEN attempts_left - 1 <= 0 THEN now() ELSE NULL END
        WHERE id = v_code_record.id;

        IF v_code_record.attempts_left - 1 <= 0 THEN
            RETURN jsonb_build_object(
                'success', false, 
                'error', 'Invalid verification code. Maximum attempts reached (5/5). This code has been invalidated. Please request a new code.',
                'attempts_left', 0
            );
        ELSE
            RETURN jsonb_build_object(
                'success', false, 
                'error', 'Invalid verification code. ' || (v_code_record.attempts_left - 1) || ' attempt(s) remaining.',
                'attempts_left', v_code_record.attempts_left - 1
            );
        END IF;
    END IF;

    -- 9. Valid OTP: Mark code as consumed immediately (one-time use enforced)
    UPDATE public.management_mfa_codes
    SET consumed_at = now()
    WHERE id = v_code_record.id;

    -- 10. Generate cryptographically secure session token (32 random bytes = 64 hex chars)
    v_session_token := encode(gen_random_bytes(32), 'hex');

    -- Insert active session strictly bound to user and current session ID
    INSERT INTO public.management_mfa_sessions (
        user_id,
        session_id,
        session_token,
        verified_at,
        expires_at
    ) VALUES (
        v_user_id,
        v_session_id,
        v_session_token,
        now(),
        now() + INTERVAL '8 hours'
    );

    RETURN jsonb_build_object(
        'success', true,
        'mfa_token', v_session_token,
        'expires_at', (now() + INTERVAL '8 hours')
    );
END;
$$;

-- 13. RPC Function: Validate active MFA session token
-- Strictly verifies matching session_id
CREATE OR REPLACE FUNCTION public.check_management_mfa_session(p_session_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
    v_user_id UUID;
    v_session_id UUID;
    v_jwt_session TEXT;
    v_session RECORD;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RETURN jsonb_build_object('valid', false, 'reason', 'Not authenticated');
    END IF;

    -- Extract current session ID
    v_jwt_session := auth.jwt()->>'session_id';
    IF v_jwt_session IS NULL OR v_jwt_session = '' THEN
        RETURN jsonb_build_object('valid', false, 'reason', 'Missing session ID in authentication token');
    END IF;

    BEGIN
        v_session_id := v_jwt_session::UUID;
    EXCEPTION WHEN OTHERS THEN
        RETURN jsonb_build_object('valid', false, 'reason', 'Malformed session ID in authentication token');
    END;

    -- Strictly match user_id, session_id, and session_token
    SELECT * INTO v_session
    FROM public.management_mfa_sessions
    WHERE user_id = v_user_id
      AND session_id = v_session_id
      AND session_token = p_session_token
      AND expires_at > now()
    ORDER BY created_at DESC
    LIMIT 1;

    IF v_session IS NULL THEN
        RETURN jsonb_build_object('valid', false, 'reason', 'MFA session expired, invalid, or belongs to another login session');
    END IF;

    RETURN jsonb_build_object('valid', true, 'expires_at', v_session.expires_at);
END;
$$;

-- 14. Restrict Function Permissions (Principle of Least Privilege)
-- Revoke execution from PUBLIC, anon, and authenticated for internal functions
REVOKE ALL ON FUNCTION public.is_authorized_management(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_mfa_verified_for_user() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.issue_management_mfa_challenge(UUID, UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.cancel_management_mfa_challenge(UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.verify_management_mfa_otp(TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.check_management_mfa_session(TEXT) FROM PUBLIC, anon;

-- Grant internal challenge issuance and cancellation strictly to service_role (Edge Function)
GRANT EXECUTE ON FUNCTION public.issue_management_mfa_challenge(UUID, UUID, TEXT, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.cancel_management_mfa_challenge(UUID) TO service_role;

-- Grant verification, session checks, and authorization to authenticated users
GRANT EXECUTE ON FUNCTION public.is_authorized_management(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_mfa_verified_for_user() TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_management_mfa_otp(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_management_mfa_session(TEXT) TO authenticated;

-- 15. Reconcile and Enforce Rooms Table RLS Policies
-- Inspects existing write policies (UPDATE, INSERT, DELETE, ALL) and replaces them
-- Preserves public read access (SELECT) so the website catalog continues to load
DO $$
DECLARE
    r RECORD;
BEGIN
    -- Check for Uppercase "Rooms"
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'Rooms') THEN
        ALTER TABLE public."Rooms" ENABLE ROW LEVEL SECURITY;
        
        -- Safely drop only write policies on Rooms to remove older bypass policies
        FOR r IN (
            SELECT policyname 
            FROM pg_policies 
            WHERE schemaname = 'public' 
              AND tablename = 'Rooms' 
              AND cmd IN ('UPDATE', 'INSERT', 'DELETE', 'ALL')
        ) LOOP
            EXECUTE format('DROP POLICY IF EXISTS %I ON public."Rooms"', r.policyname);
        END LOOP;

        -- 1. Read Policy: Public can view room catalog
        DROP POLICY IF EXISTS "Public can view rooms" ON public."Rooms";
        CREATE POLICY "Public can view rooms" 
        ON public."Rooms" 
        FOR SELECT 
        USING (true);

        -- 2. Write Policies: Strictly require BOTH management role AND verified MFA for current session
        CREATE POLICY "Management with verified session MFA can update rooms" 
        ON public."Rooms"
        FOR UPDATE 
        TO authenticated
        USING (
            public.is_authorized_management(auth.uid()) 
            AND public.is_mfa_verified_for_user()
        )
        WITH CHECK (
            public.is_authorized_management(auth.uid()) 
            AND public.is_mfa_verified_for_user()
        );

        CREATE POLICY "Management with verified session MFA can insert rooms" 
        ON public."Rooms"
        FOR INSERT 
        TO authenticated
        WITH CHECK (
            public.is_authorized_management(auth.uid()) 
            AND public.is_mfa_verified_for_user()
        );

        CREATE POLICY "Management with verified session MFA can delete rooms" 
        ON public."Rooms"
        FOR DELETE 
        TO authenticated
        USING (
            public.is_authorized_management(auth.uid()) 
            AND public.is_mfa_verified_for_user()
        );
    END IF;

    -- Check for Lowercase "rooms"
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'rooms') THEN
        ALTER TABLE public."rooms" ENABLE ROW LEVEL SECURITY;
        
        -- Safely drop only write policies on rooms
        FOR r IN (
            SELECT policyname 
            FROM pg_policies 
            WHERE schemaname = 'public' 
              AND tablename = 'rooms' 
              AND cmd IN ('UPDATE', 'INSERT', 'DELETE', 'ALL')
        ) LOOP
            EXECUTE format('DROP POLICY IF EXISTS %I ON public."rooms"', r.policyname);
        END LOOP;

        -- 1. Read Policy: Public can view room catalog
        DROP POLICY IF EXISTS "Public can view rooms lowercase" ON public."rooms";
        CREATE POLICY "Public can view rooms lowercase" 
        ON public."rooms" 
        FOR SELECT 
        USING (true);

        -- 2. Write Policies: Strictly require BOTH management role AND verified MFA for current session
        CREATE POLICY "Management with verified session MFA can update rooms lowercase" 
        ON public."rooms"
        FOR UPDATE 
        TO authenticated
        USING (
            public.is_authorized_management(auth.uid()) 
            AND public.is_mfa_verified_for_user()
        )
        WITH CHECK (
            public.is_authorized_management(auth.uid()) 
            AND public.is_mfa_verified_for_user()
        );

        CREATE POLICY "Management with verified session MFA can insert rooms lowercase" 
        ON public."rooms"
        FOR INSERT 
        TO authenticated
        WITH CHECK (
            public.is_authorized_management(auth.uid()) 
            AND public.is_mfa_verified_for_user()
        );

        CREATE POLICY "Management with verified session MFA can delete rooms lowercase" 
        ON public."rooms"
        FOR DELETE 
        TO authenticated
        USING (
            public.is_authorized_management(auth.uid()) 
            AND public.is_mfa_verified_for_user()
        );
    END IF;
END $$;
