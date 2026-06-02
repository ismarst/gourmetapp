-- =====================================================
-- SEED: Datos de prueba para desarrollo local
-- Crea: inquilino "La Parrilla Demo" + usuario admin de prueba
-- =====================================================

-- ─────────────────────────────────────────────
-- 1. Inquilino de prueba
-- ─────────────────────────────────────────────
INSERT INTO public.inquilinos (id, nombre, subdominio, color_primario, color_secundario, modulos_activos)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'La Parrilla Demo',
    'la-parrilla-demo',
    '#dc2626',
    '#f59e0b',
    '["stock", "mermas", "facturacion"]'::jsonb
);

-- ─────────────────────────────────────────────
-- 2. Usuario en auth.users (todas las columnas requeridas)
-- ─────────────────────────────────────────────
INSERT INTO auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    phone,
    phone_confirmed_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change,
    email_change_token_current,
    email_change_confirm_status,
    banned_until,
    reauthentication_token,
    reauthentication_sent_at,
    is_sso_user,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    last_sign_in_at
) VALUES (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'admin@laparrillademo.com',
    crypt('Demo1234', gen_salt('bf')),
    now(),
    NULL,        -- phone
    NULL,        -- phone_confirmed_at
    '',          -- confirmation_token
    '',          -- recovery_token
    '',          -- email_change_token_new
    '',          -- email_change
    '',          -- email_change_token_current
    0,           -- email_change_confirm_status
    NULL,        -- banned_until
    '',          -- reauthentication_token
    NULL,        -- reauthentication_sent_at
    false,       -- is_sso_user
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    '{}'::jsonb,
    now(),
    now(),
    NULL         -- last_sign_in_at
);

-- ─────────────────────────────────────────────
-- 3. Identidad en auth.identities (requerido por signInWithPassword)
-- ─────────────────────────────────────────────
INSERT INTO auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
) VALUES (
    gen_random_uuid(),
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    '{"sub": "b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22", "email": "admin@laparrillademo.com", "email_verified": true, "phone_verified": false}'::jsonb,
    'email',
    NULL,
    now(),
    now()
);

-- ─────────────────────────────────────────────
-- 4. Usuario administrativo vinculado (rol: admin)
-- ─────────────────────────────────────────────
INSERT INTO public.usuarios_administrativos (id, inquilino_id, nombre, apellido, rol)
VALUES (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Carlos',
    'Rodriguez',
    'admin'
);