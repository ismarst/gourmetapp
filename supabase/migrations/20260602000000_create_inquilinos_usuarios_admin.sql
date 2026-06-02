-- =====================================================
-- FASE 1: Infraestructura Base e Interfaz de Autenticación
-- Crea: tabla inquilinos (tenants), tabla usuarios_administrativos,
--        función de timestamp, GRANTs, RLS y políticas de acceso.
-- =====================================================

-- ─────────────────────────────────────────────
-- 1. TABLA: inquilinos (Locales / Tenants)
-- ─────────────────────────────────────────────
CREATE TABLE public.inquilinos (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre                TEXT NOT NULL,
    subdominio            TEXT NOT NULL UNIQUE,
    dominio_personalizado TEXT UNIQUE,
    logo_url              TEXT,
    color_primario        TEXT NOT NULL DEFAULT '#6366f1',
    color_secundario      TEXT NOT NULL DEFAULT '#8b5cf6',
    modulos_activos       JSONB NOT NULL DEFAULT '[]'::jsonb,
    activo                BOOLEAN NOT NULL DEFAULT true,
    creado_en             TIMESTAMPTZ NOT NULL DEFAULT now(),
    actualizado_en        TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.inquilinos IS
    'Locales gastronómicos (tenants) del sistema multi-tenant. '
    'Cada inquilino tiene subdominio único y configuración de marca blanca.';

-- ─────────────────────────────────────────────
-- 2. TABLA: usuarios_administrativos
-- ─────────────────────────────────────────────
CREATE TABLE public.usuarios_administrativos (
    id             UUID PRIMARY KEY,                          -- FK a auth.users(id)
    inquilino_id   UUID NOT NULL,
    nombre         TEXT NOT NULL,
    apellido       TEXT NOT NULL,
    rol            TEXT NOT NULL,
    activo         BOOLEAN NOT NULL DEFAULT true,
    creado_en      TIMESTAMPTZ NOT NULL DEFAULT now(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT fk_usuario_auth
        FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,

    CONSTRAINT fk_usuario_inquilino
        FOREIGN KEY (inquilino_id) REFERENCES public.inquilinos(id) ON DELETE CASCADE,

    CONSTRAINT chk_rol_valido
        CHECK (rol IN ('admin', 'cajero', 'cocina'))
);

COMMENT ON TABLE public.usuarios_administrativos IS
    'Usuarios administrativos vinculados a un inquilino. '
    'Roles posibles: admin (control total del local), cajero (ventas/caja), cocina (preparación).';

COMMENT ON COLUMN public.usuarios_administrativos.id IS
    'Coincide con el UUID del usuario en auth.users (Supabase Auth).';

-- Índices para performance en consultas frecuentes
CREATE INDEX idx_usuarios_admin_inquilino
    ON public.usuarios_administrativos(inquilino_id);

CREATE INDEX idx_usuarios_admin_rol
    ON public.usuarios_administrativos(rol);

CREATE INDEX idx_inquilinos_subdominio
    ON public.inquilinos(subdominio)
    WHERE activo = true;

-- ─────────────────────────────────────────────
-- 3. FUNCIÓN + TRIGGERS: actualización automática de timestamp
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.fn_actualizar_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.actualizado_en = now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_inquilinos_actualizar_timestamp
    BEFORE UPDATE ON public.inquilinos
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_actualizar_timestamp();

CREATE TRIGGER trg_usuarios_admin_actualizar_timestamp
    BEFORE UPDATE ON public.usuarios_administrativos
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_actualizar_timestamp();

-- ─────────────────────────────────────────────
-- 4. GRANTs explícitos (obligatorio post-mayo 2026)
--    Se otorgan ANTES de habilitar RLS.
-- ─────────────────────────────────────────────
GRANT SELECT, INSERT, UPDATE, DELETE
    ON public.inquilinos TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
    ON public.usuarios_administrativos TO anon, authenticated;

GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ─────────────────────────────────────────────
-- 5. HABILITAR ROW LEVEL SECURITY
-- ─────────────────────────────────────────────
ALTER TABLE public.inquilinos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios_administrativos ENABLE ROW LEVEL SECURITY;

-- ─────────────────────────────────────────────
-- 6. POLÍTICAS RLS
-- ─────────────────────────────────────────────

-- ▸ INQUILINOS: usuario autenticado solo ve SU propio inquilino
CREATE POLICY "inquilinos_select_propio"
    ON public.inquilinos
    FOR SELECT
    TO authenticated
    USING (
        id = (
            SELECT ua.inquilino_id
            FROM public.usuarios_administrativos ua
            WHERE ua.id = auth.uid()
            LIMIT 1
        )
    );

-- ▸ USUARIOS ADMIN: usuario autenticado solo ve usuarios de SU propio inquilino
CREATE POLICY "usuarios_admin_select_mismo_inquilino"
    ON public.usuarios_administrativos
    FOR SELECT
    TO authenticated
    USING (
        inquilino_id = (
            SELECT ua.inquilino_id
            FROM public.usuarios_administrativos ua
            WHERE ua.id = auth.uid()
            LIMIT 1
        )
    );

-- ▸ USUARIOS ADMIN: usuario autenticado solo puede editar SU propio perfil
CREATE POLICY "usuarios_admin_update_propio"
    ON public.usuarios_administrativos
    FOR UPDATE
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- ▸ USUARIOS ADMIN: solo un admin puede insertar nuevos usuarios en su inquilino
CREATE POLICY "usuarios_admin_insert_por_admin"
    ON public.usuarios_administrativos
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.usuarios_administrativos ua
            WHERE ua.id = auth.uid()
              AND ua.rol = 'admin'
              AND ua.inquilino_id = inquilino_id
        )
    );

-- ▸ USUARIOS ADMIN: solo un admin puede eliminar usuarios de su inquilino
CREATE POLICY "usuarios_admin_delete_por_admin"
    ON public.usuarios_administrativos
    FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.usuarios_administrativos
            WHERE id = auth.uid()
              AND rol = 'admin'
              AND inquilino_id = usuarios_administrativos.inquilino_id
        )
        AND id <> auth.uid()  -- No puede eliminarse a sí mismo
    );